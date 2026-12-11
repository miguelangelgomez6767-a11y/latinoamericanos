from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_permission
from app.db.session import get_db
from app.models.models import Servicio, SolicitudServicio, Usuario
from app.schemas.schemas import (
    ServicioCreate,
    ServicioOut,
    ServicioUpdate,
    SolicitudServicioCreate,
    SolicitudServicioAdminOut,
    SolicitudServicioOut,
    SolicitudServicioEstadoUpdate,
)

router = APIRouter(prefix="/servicios", tags=["Servicios"])


def require_customer(current_user: Usuario = Depends(get_current_user)) -> Usuario:
    if not current_user.rol or current_user.rol.nombre.lower() != "cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los clientes pueden solicitar servicios.",
        )
    return current_user


def serialize_solicitud(solicitud: SolicitudServicio) -> dict:
    return {
        "id": solicitud.id,
        "servicio_id": solicitud.servicio_id,
        "servicio_nombre": solicitud.servicio.nombre,
        "nombre_contacto": solicitud.nombre_contacto,
        "email": solicitud.email,
        "telefono": solicitud.telefono,
        "fecha_evento": solicitud.fecha_evento,
        "numero_personas": solicitud.numero_personas,
        "mensaje": solicitud.mensaje,
        "estado": solicitud.estado,
        "creado_en": solicitud.creado_en,
    }


def require_service_manager(
    current_user: Usuario = Depends(require_permission("servicios.gestionar")),
) -> Usuario:
    return current_user


@router.get("", response_model=List[ServicioOut])
def listar_servicios(
    incluir_inactivos: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    query = db.query(Servicio)
    if not incluir_inactivos:
        query = query.filter(Servicio.activo.is_(True))
    return query.order_by(Servicio.id.asc()).all()


@router.get("/mis-solicitudes", response_model=List[SolicitudServicioOut])
def listar_mis_solicitudes(
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_customer),
):
    solicitudes = (
        db.query(SolicitudServicio)
        .filter(SolicitudServicio.usuario_id == current_user.id)
        .order_by(SolicitudServicio.creado_en.desc())
        .all()
    )
    return [serialize_solicitud(solicitud) for solicitud in solicitudes]


@router.get("/admin/solicitudes", response_model=List[SolicitudServicioAdminOut])
def listar_solicitudes_admin(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_service_manager),
):
    solicitudes = (
        db.query(SolicitudServicio)
        .order_by(SolicitudServicio.creado_en.desc())
        .all()
    )
    return [
        {
            **serialize_solicitud(solicitud),
            "cliente_nombre": (
                f"{solicitud.usuario.nombre} {solicitud.usuario.apellido}"
            ),
            "cliente_email": solicitud.usuario.email,
        }
        for solicitud in solicitudes
    ]


@router.patch("/admin/solicitudes/{solicitud_id}/estado", response_model=SolicitudServicioOut)
def actualizar_estado_solicitud(
    solicitud_id: int,
    payload: SolicitudServicioEstadoUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_service_manager),
):
    solicitud = (
        db.query(SolicitudServicio)
        .filter(SolicitudServicio.id == solicitud_id)
        .first()
    )
    if not solicitud:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada.")
    solicitud.estado = payload.estado
    db.commit()
    db.refresh(solicitud)
    return serialize_solicitud(solicitud)


@router.get("/{servicio_id}", response_model=ServicioOut)
def detalle_servicio(servicio_id: int, db: Session = Depends(get_db)):
    servicio = (
        db.query(Servicio)
        .filter(Servicio.id == servicio_id, Servicio.activo.is_(True))
        .first()
    )
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado.")
    return servicio


@router.post("", response_model=ServicioOut, status_code=status.HTTP_201_CREATED)
def crear_servicio(
    payload: ServicioCreate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("servicios.gestionar")),
):
    servicio = Servicio(**payload.model_dump())
    db.add(servicio)
    db.commit()
    db.refresh(servicio)
    return servicio


@router.put("/{servicio_id}", response_model=ServicioOut)
def actualizar_servicio(
    servicio_id: int,
    payload: ServicioUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("servicios.gestionar")),
):
    servicio = db.query(Servicio).filter(Servicio.id == servicio_id).first()
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(servicio, field, value)
    db.commit()
    db.refresh(servicio)
    return servicio


@router.delete("/{servicio_id}")
def desactivar_servicio(
    servicio_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("servicios.gestionar")),
):
    servicio = db.query(Servicio).filter(Servicio.id == servicio_id).first()
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado.")
    servicio.activo = False
    db.commit()
    return {"message": f"Servicio {servicio_id} desactivado correctamente."}


@router.post("/{servicio_id}/solicitudes", response_model=SolicitudServicioOut, status_code=status.HTTP_201_CREATED)
def crear_solicitud_servicio(
    servicio_id: int,
    payload: SolicitudServicioCreate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_customer),
):
    servicio = (
        db.query(Servicio)
        .filter(Servicio.id == servicio_id, Servicio.activo.is_(True))
        .first()
    )
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado o no disponible.")
    event_date = payload.fecha_evento
    if event_date and event_date.tzinfo is None:
        event_date = event_date.replace(tzinfo=timezone.utc)
    if event_date and event_date < datetime.now(timezone.utc):
        raise HTTPException(status_code=422, detail="La fecha del evento debe ser futura.")

    solicitud = SolicitudServicio(
        servicio_id=servicio.id,
        usuario_id=current_user.id,
        **payload.model_dump(),
    )
    db.add(solicitud)
    db.commit()
    db.refresh(solicitud)
    return serialize_solicitud(solicitud)

