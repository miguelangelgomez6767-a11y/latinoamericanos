import hashlib
import ipaddress
import secrets
import smtplib
from datetime import datetime, timedelta
from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.email import send_password_reset_email
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    validate_password_policy,
    verify_password,
)
from app.db.session import get_db
from app.models.models import PasswordResetToken, Rol, Usuario
from app.schemas.schemas import (
    AuthResponse,
    LoginRequest,
    RecoverPasswordRequest,
    RegisterClientRequest,
    ResetPasswordRequest,
    UsuarioOut,
)

router = APIRouter(prefix="/auth", tags=["Autenticacion"])


def usuario_out(user: Usuario) -> UsuarioOut:
    return UsuarioOut(
        id=user.id,
        nombre=user.nombre,
        apellido=user.apellido,
        tipo_documento=user.tipo_documento,
        numero_documento=user.numero_documento,
        direccion=user.direccion,
        telefono=user.telefono,
        email=user.email,
        rol_id=user.rol_id,
        rol_nombre=user.rol.nombre if user.rol else None,
        permisos=sorted(
            permiso.codigo
            for permiso in (user.rol.permisos if user.rol else [])
            if permiso.activo
        ),
        activo=user.activo,
        creado_en=user.creado_en,
    )


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(Usuario).filter(Usuario.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales incorrectas.",
        )
    if not user.activo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario inactivo.",
        )
    if not user.rol or not user.rol.activo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="El rol del usuario está inactivo.",
        )

    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "usuario": usuario_out(user)}


@router.get("/me", response_model=UsuarioOut)
def me(current_user: Usuario = Depends(get_current_user)):
    return usuario_out(current_user)


@router.post("/register", response_model=UsuarioOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterClientRequest, db: Session = Depends(get_db)):
    if payload.password != payload.confirm_password:
        raise HTTPException(status_code=422, detail="Las contrasenas no coinciden.")
    if not payload.acepta_tratamiento_datos:
        raise HTTPException(
            status_code=422,
            detail="Debes aceptar el tratamiento de datos.",
        )

    validate_password_policy(payload.password)
    email = payload.email.lower()
    if db.query(Usuario).filter(Usuario.email == email).first():
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese correo.")
    if db.query(Usuario).filter(Usuario.numero_documento == payload.numero_documento).first():
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese documento.")

    role = db.query(Rol).filter(Rol.nombre.ilike("Cliente")).first()
    if not role:
        raise HTTPException(status_code=500, detail="El rol Cliente no esta configurado.")

    user = Usuario(
        nombre=payload.nombre.strip(),
        apellido=payload.apellido.strip(),
        tipo_documento=payload.tipo_documento.strip(),
        numero_documento=payload.numero_documento.strip(),
        direccion=payload.direccion.strip(),
        telefono=payload.telefono.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        rol_id=role.id,
        activo=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return usuario_out(user)


@router.post("/recover-password")
def recover_password(
    payload: RecoverPasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    development_mode = settings.PASSWORD_RESET_DEV_MODE
    if development_mode:
        client_host = request.client.host if request.client else ""
        try:
            is_local_request = ipaddress.ip_address(client_host).is_loopback
        except ValueError:
            is_local_request = False
        if not is_local_request:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="El modo local de recuperación solo está disponible desde este equipo.",
            )

    required_mail_settings = (
        settings.SMTP_HOST,
        settings.SMTP_USERNAME,
        settings.SMTP_PASSWORD,
        settings.SMTP_FROM_EMAIL,
    )
    if not development_mode and not all(required_mail_settings):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="La recuperación por correo no está configurada. Contacta al administrador.",
        )

    user = (
        db.query(Usuario)
        .filter(Usuario.email == payload.email.lower(), Usuario.activo.is_(True))
        .first()
    )
    if user:
        raw_token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
        db.query(PasswordResetToken).filter(
            PasswordResetToken.usuario_id == user.id,
            PasswordResetToken.used_at.is_(None),
        ).delete(synchronize_session=False)
        reset_token = PasswordResetToken(
            usuario_id=user.id,
            token_hash=token_hash,
            expires_at=datetime.utcnow() + timedelta(minutes=30),
        )
        db.add(reset_token)
        db.commit()
        reset_url = (
            f"{settings.FRONTEND_URL.rstrip('/')}/restablecer-contrasena"
            f"?token={quote(raw_token, safe='')}"
        )
        if development_mode:
            return {
                "message": "Modo local: no se envió un correo. Usa el enlace de prueba para cambiar la contraseña.",
                "development_reset_url": reset_url,
            }
        try:
            send_password_reset_email(user.email, reset_url)
        except (smtplib.SMTPException, OSError, RuntimeError) as error:
            db.delete(reset_token)
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="No fue posible enviar el correo de recuperación. Intenta más tarde.",
            ) from error

    return {
        "message": "Si el correo existe, recibirás instrucciones para recuperar tu cuenta."
    }


@router.post("/reset-password")
def reset_password(
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
):
    if payload.password != payload.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Las contraseñas no coinciden.",
        )
    validate_password_policy(payload.password)

    token_hash = hashlib.sha256(payload.token.encode("utf-8")).hexdigest()
    reset_token = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.token_hash == token_hash)
        .with_for_update()
        .first()
    )
    now = datetime.utcnow()
    if (
        not reset_token
        or reset_token.used_at is not None
        or reset_token.expires_at <= now
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de recuperación no es válido o ya venció. Solicita uno nuevo.",
        )

    user = db.query(Usuario).filter(Usuario.id == reset_token.usuario_id).first()
    if not user or not user.activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de recuperación no es válido o ya venció. Solicita uno nuevo.",
        )

    user.password_hash = hash_password(payload.password)
    db.query(PasswordResetToken).filter(
        PasswordResetToken.usuario_id == user.id,
        PasswordResetToken.used_at.is_(None),
    ).update({PasswordResetToken.used_at: now}, synchronize_session=False)
    db.commit()
    return {"message": "Tu contraseña fue actualizada. Ya puedes iniciar sesión."}
