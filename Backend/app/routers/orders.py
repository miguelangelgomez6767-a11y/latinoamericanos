from datetime import date, datetime, time
from decimal import Decimal
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import String, case, cast, func, or_
from sqlalchemy.orm import Session, selectinload

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.models import (
    DetallePedido,
    Pedido,
    PedidoDatosEntrega,
    Plato,
    Usuario,
)
from app.schemas.schemas import (
    CheckoutCreate,
    PedidoCreate,
    PedidoAdminOut,
    PedidoEstadoUpdate,
    PedidoOut,
)

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])


def require_customer(current_user: Usuario = Depends(get_current_user)) -> Usuario:
    if not current_user.rol or current_user.rol.nombre.lower() != "cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los clientes pueden realizar pedidos.",
        )
    return current_user


def require_staff(current_user: Usuario = Depends(get_current_user)) -> Usuario:
    if not current_user.rol or current_user.rol.nombre.lower() not in {
        "administrador",
        "empleado",
    }:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar pedidos administrativos.",
        )
    return current_user


def create_order(db: Session, current_user: Usuario, payload: PedidoCreate) -> Pedido:
    dish_ids = [item.plato_id for item in payload.items]
    dishes = (
        db.query(Plato)
        .filter(Plato.id.in_(dish_ids), Plato.activo.is_(True))
        .all()
    )
    dishes_by_id = {dish.id: dish for dish in dishes}
    if len(dishes_by_id) != len(dish_ids):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Uno o más platos ya no están disponibles.",
        )
    if any(Decimal(str(dish.precio)) <= 0 for dish in dishes_by_id.values()):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Uno o más platos todavía no tienen un precio configurado.",
        )

    total = Decimal("0.00")
    detalles = []
    for item in payload.items:
        dish = dishes_by_id[item.plato_id]
        unit_price = Decimal(str(dish.precio))
        subtotal = unit_price * item.cantidad
        total += subtotal
        detalles.append(
            DetallePedido(
                plato_id=dish.id,
                nombre_plato=dish.nombre,
                precio_unitario=unit_price,
                cantidad=item.cantidad,
                subtotal=subtotal,
            )
        )

    pedido = Pedido(
        usuario_id=current_user.id,
        total=total,
        estado="pendiente",
        detalles=detalles,
    )
    db.add(pedido)
    return pedido


@router.post("", response_model=PedidoOut, status_code=status.HTTP_201_CREATED)
def crear_pedido(
    payload: PedidoCreate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_customer),
):
    pedido = create_order(db, current_user, payload)
    db.commit()
    db.refresh(pedido)
    return pedido


@router.post("/checkout", response_model=PedidoOut, status_code=status.HTTP_201_CREATED)
def checkout(
    payload: CheckoutCreate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_customer),
):
    pedido = create_order(db, current_user, payload)
    pedido.datos_entrega = PedidoDatosEntrega(
        nombre_completo=payload.nombre_completo,
        email=str(payload.email),
        telefono=payload.telefono,
        direccion=payload.direccion,
        ciudad=payload.ciudad,
        departamento=payload.departamento,
    )
    db.commit()
    db.refresh(pedido)
    return pedido


@router.get("", response_model=List[PedidoOut])
def listar_pedidos(
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_customer),
):
    return (
        db.query(Pedido)
        .options(selectinload(Pedido.detalles), selectinload(Pedido.pagos))
        .filter(Pedido.usuario_id == current_user.id)
        .order_by(Pedido.creado_en.desc(), Pedido.id.desc())
        .all()
    )


@router.get("/admin/reportes/ventas")
def reporte_ventas(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_staff),
):
    count, total = db.query(
        func.count(Pedido.id),
        func.coalesce(
            func.sum(case((Pedido.estado == "confirmado", Pedido.total), else_=0)),
            0,
        ),
    ).first()
    return {"pedidos": count, "ventas_totales": total}


@router.get("/admin/listado", response_model=List[PedidoAdminOut])
def listar_todos_los_pedidos(
    buscar: Optional[str] = Query(default=None, max_length=150),
    estado: Optional[str] = Query(default=None, max_length=20),
    desde: Optional[date] = None,
    hasta: Optional[date] = None,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_staff),
):
    query = db.query(Pedido).options(
        selectinload(Pedido.detalles),
        selectinload(Pedido.pagos),
        selectinload(Pedido.usuario),
    )
    if estado:
        query = query.filter(Pedido.estado == estado)
    if desde:
        query = query.filter(Pedido.creado_en >= datetime.combine(desde, time.min))
    if hasta:
        query = query.filter(Pedido.creado_en <= datetime.combine(hasta, time.max))
    if buscar:
        search = f"%{buscar.strip()}%"
        query = query.join(Usuario).filter(
            or_(
                cast(Pedido.id, String).ilike(search),
                Usuario.nombre.ilike(search),
                Usuario.apellido.ilike(search),
                Usuario.email.ilike(search),
            )
        )
    pedidos = query.order_by(Pedido.creado_en.desc(), Pedido.id.desc()).all()
    return [
        {
            "id": pedido.id,
            "usuario_id": pedido.usuario_id,
            "cliente_nombre": f"{pedido.usuario.nombre} {pedido.usuario.apellido}",
            "cliente_email": pedido.usuario.email,
            "total": pedido.total,
            "estado": pedido.estado,
            "estado_pago": pedido.estado_pago,
            "creado_en": pedido.creado_en,
            "detalles": pedido.detalles,
        }
        for pedido in pedidos
    ]


@router.get("/{pedido_id}", response_model=PedidoOut)
def detalle_pedido(
    pedido_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    pedido = (
        db.query(Pedido)
        .options(selectinload(Pedido.detalles), selectinload(Pedido.pagos))
        .filter(Pedido.id == pedido_id)
        .first()
    )
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido no encontrado.")
    if pedido.usuario_id != current_user.id and current_user.rol.nombre.lower() not in {
        "administrador",
        "empleado",
    }:
        raise HTTPException(status_code=403, detail="No puedes consultar este pedido.")
    return pedido


@router.patch("/{pedido_id}/estado", response_model=PedidoOut)
def actualizar_estado_pedido(
    pedido_id: int,
    payload: PedidoEstadoUpdate,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_staff),
):
    pedido = (
        db.query(Pedido)
        .options(selectinload(Pedido.detalles))
        .filter(Pedido.id == pedido_id)
        .first()
    )
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido no encontrado.")
    pedido.estado = payload.estado
    db.commit()
    db.refresh(pedido)
    return pedido
