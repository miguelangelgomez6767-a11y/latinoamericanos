from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import hash_password, require_permission, validate_password_policy
from app.db.session import get_db
from app.models.models import Rol, Usuario
from app.schemas.schemas import (
    UsuarioCreateAdmin,
    UsuarioOut,
    UsuarioUpdateAdmin,
)
from app.routers.auth import usuario_out

router = APIRouter(prefix="/usuarios", tags=["Usuarios"])


@router.get("", response_model=List[UsuarioOut])
def listar_usuarios(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("usuarios.leer")),
):
    return [usuario_out(user) for user in db.query(Usuario).order_by(Usuario.id.asc()).all()]


@router.post("", response_model=UsuarioOut, status_code=status.HTTP_201_CREATED)
def crear_usuario(
    payload: UsuarioCreateAdmin,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("usuarios.crear")),
):
    validate_password_policy(payload.password)
    email = payload.email.lower()
    if db.query(Usuario).filter(Usuario.email == email).first():
        raise HTTPException(status_code=409, detail="Ya existe un usuario con ese correo.")
    if db.query(Usuario).filter(Usuario.numero_documento == payload.numero_documento).first():
        raise HTTPException(status_code=409, detail="Ya existe un usuario con ese documento.")
    role = db.query(Rol).filter(Rol.id == payload.rol_id).first()
    if not role or not role.activo:
        raise HTTPException(status_code=404, detail="Rol no encontrado.")

    user = Usuario(
        nombre=payload.nombre.strip(),
        apellido=payload.apellido.strip(),
        tipo_documento=payload.tipo_documento.strip(),
        numero_documento=payload.numero_documento.strip(),
        direccion=payload.direccion.strip(),
        telefono=payload.telefono.strip(),
        email=email,
        password_hash=hash_password(payload.password),
        rol_id=payload.rol_id,
        activo=payload.activo,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return usuario_out(user)


@router.put("/{usuario_id}", response_model=UsuarioOut)
def actualizar_usuario(
    usuario_id: int,
    payload: UsuarioUpdateAdmin,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("usuarios.actualizar")),
):
    user = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    data = payload.model_dump(exclude_unset=True)
    if "rol_id" in data:
        role = db.query(Rol).filter(Rol.id == data["rol_id"]).first()
        if not role or not role.activo:
            raise HTTPException(status_code=404, detail="Rol no encontrado o inactivo.")

    for field, value in data.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)
    return usuario_out(user)


@router.delete("/{usuario_id}")
def eliminar_usuario(
    usuario_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("usuarios.eliminar")),
):
    user = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")
    if user.pedidos:
        raise HTTPException(
            status_code=409,
            detail="No se puede eliminar un usuario que tiene pedidos registrados.",
        )
    db.delete(user)
    db.commit()
    return {"message": f"Usuario {usuario_id} eliminado correctamente."}
