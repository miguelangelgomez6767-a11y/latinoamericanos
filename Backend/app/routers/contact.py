from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.models import MensajeContacto
from app.schemas.schemas import ContactMessageCreate, ContactMessageResponse

router = APIRouter(prefix="/contacto", tags=["Contacto"])


@router.post("", response_model=ContactMessageResponse, status_code=status.HTTP_201_CREATED)
def crear_mensaje_contacto(
    payload: ContactMessageCreate,
    db: Session = Depends(get_db),
):
    mensaje = MensajeContacto(
        nombre=payload.nombre.strip(),
        email=str(payload.email).lower(),
        telefono=payload.telefono.strip() if payload.telefono else None,
        asunto=payload.asunto.strip(),
        mensaje=payload.mensaje.strip(),
    )
    db.add(mensaje)
    db.commit()
    db.refresh(mensaje)
    return {
        "id": mensaje.id,
        "message": "Tu mensaje se guardó correctamente. Gracias por contactarnos.",
        "creado_en": mensaje.creado_en,
    }
