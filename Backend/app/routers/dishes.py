from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_optional_current_user, require_permission
from app.db.session import get_db
from app.models.models import Plato, Usuario
from app.schemas.schemas import PlatoCreate, PlatoOut, PlatoUpdate

router = APIRouter(prefix="/platos", tags=["Platos / Catalogo"])


@router.get("", response_model=List[PlatoOut])
def listar_platos(
    solo_activos: bool = Query(default=True),
    pais: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: Optional[Usuario] = Depends(get_optional_current_user),
):
    query = db.query(Plato)
    can_view_inactive = bool(
        current_user
        and (
            current_user.rol.nombre.lower() == "administrador"
            or any(
                permiso.codigo == "platos.actualizar" and permiso.activo
                for permiso in current_user.rol.permisos
            )
        )
    )
    if solo_activos or not can_view_inactive:
        query = query.filter(Plato.activo.is_(True))
    if pais:
        query = query.filter(Plato.pais.ilike(f"%{pais.strip()}%"))
    return query.order_by(Plato.id.asc()).all()


@router.get("/{plato_id}", response_model=PlatoOut)
def detalle_plato(plato_id: int, db: Session = Depends(get_db)):
    plato = (
        db.query(Plato)
        .filter(Plato.id == plato_id, Plato.activo.is_(True))
        .first()
    )
    if not plato:
        raise HTTPException(status_code=404, detail="Plato no encontrado o no disponible.")
    return plato


@router.post("", response_model=PlatoOut, status_code=status.HTTP_201_CREATED)
def crear_plato(
    payload: PlatoCreate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("platos.crear")),
):
    plato = Plato(**payload.model_dump())
    db.add(plato)
    db.commit()
    db.refresh(plato)
    return plato


@router.put("/{plato_id}", response_model=PlatoOut)
def actualizar_plato(
    plato_id: int,
    payload: PlatoUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("platos.actualizar")),
):
    plato = db.query(Plato).filter(Plato.id == plato_id).first()
    if not plato:
        raise HTTPException(status_code=404, detail="Plato no encontrado.")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(plato, field, value)

    db.commit()
    db.refresh(plato)
    return plato


@router.delete("/{plato_id}")
def eliminar_plato(
    plato_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("platos.eliminar")),
):
    plato = db.query(Plato).filter(Plato.id == plato_id).first()
    if not plato:
        raise HTTPException(status_code=404, detail="Plato no encontrado.")
    db.delete(plato)
    db.commit()
    return {"message": f"Plato {plato_id} eliminado correctamente."}
