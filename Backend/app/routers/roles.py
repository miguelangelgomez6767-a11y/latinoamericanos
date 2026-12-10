from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.security import require_permission
from app.db.session import get_db
from app.models.models import Permiso, Rol, Usuario
from app.schemas.schemas import PermisoOut, RolCreate, RolOut, RolUpdate

router = APIRouter(prefix="/roles", tags=["Roles y Permisos"])


def permisos_por_ids(db: Session, permiso_ids: List[int]) -> List[Permiso]:
    permisos = db.query(Permiso).filter(Permiso.id.in_(set(permiso_ids))).all()
    if len(permisos) != len(set(permiso_ids)):
        raise HTTPException(status_code=422, detail="Uno o más permisos no existen.")
    return permisos


@router.get("/permisos", response_model=List[PermisoOut])
def listar_permisos(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles.gestionar")),
):
    return db.query(Permiso).order_by(Permiso.id.asc()).all()


@router.get("", response_model=List[RolOut])
def listar_roles(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles.gestionar")),
):
    return db.query(Rol).order_by(Rol.id.asc()).all()


@router.post("", response_model=RolOut, status_code=status.HTTP_201_CREATED)
def crear_rol(
    payload: RolCreate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles.gestionar")),
):
    if db.query(Rol).filter(func.lower(Rol.nombre) == payload.nombre.strip().lower()).first():
        raise HTTPException(status_code=409, detail="Ya existe un rol con ese nombre.")

    permisos = permisos_por_ids(db, payload.permiso_ids) if payload.permiso_ids else []
    rol = Rol(
        nombre=payload.nombre.strip(),
        descripcion=payload.descripcion,
        activo=payload.activo,
        permisos=permisos,
    )
    db.add(rol)
    db.commit()
    db.refresh(rol)
    return rol


@router.put("/{rol_id}", response_model=RolOut)
def actualizar_rol(
    rol_id: int,
    payload: RolUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles.gestionar")),
):
    rol = db.query(Rol).filter(Rol.id == rol_id).first()
    if not rol:
        raise HTTPException(status_code=404, detail="Rol no encontrado.")

    data = payload.model_dump(exclude_unset=True)
    if rol.nombre.lower() in {"administrador", "empleado", "cliente"} and "nombre" in data:
        if data["nombre"].strip().lower() != rol.nombre.lower():
            raise HTTPException(
                status_code=400,
                detail="No se puede cambiar el nombre de un rol del sistema.",
            )
    if "nombre" in data and db.query(Rol).filter(
        func.lower(Rol.nombre) == data["nombre"].strip().lower(),
        Rol.id != rol_id,
    ).first():
        raise HTTPException(status_code=409, detail="Ya existe un rol con ese nombre.")
    if data.get("activo") is False and rol.usuarios:
        raise HTTPException(
            status_code=409,
            detail="No se puede desactivar un rol con usuarios asignados.",
        )
    if "permiso_ids" in data:
        perm_ids = data.pop("permiso_ids") or []
        rol.permisos = permisos_por_ids(db, perm_ids) if perm_ids else []

    for field, value in data.items():
        setattr(rol, field, value)

    db.commit()
    db.refresh(rol)
    return rol


@router.delete("/{rol_id}")
def eliminar_rol(
    rol_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles.gestionar")),
):
    rol = db.query(Rol).filter(Rol.id == rol_id).first()
    if not rol:
        raise HTTPException(status_code=404, detail="Rol no encontrado.")
    if rol.nombre.lower() in {"administrador", "empleado", "cliente"}:
        raise HTTPException(status_code=400, detail="No se pueden eliminar los roles del sistema.")
    if rol.usuarios:
        raise HTTPException(
            status_code=400,
            detail="No se puede eliminar un rol que tiene usuarios asignados.",
        )
    db.delete(rol)
    db.commit()
    return {"message": f"Rol {rol_id} eliminado correctamente."}
