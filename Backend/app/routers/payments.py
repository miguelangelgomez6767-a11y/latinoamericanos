import hashlib
import hmac
import json
import secrets
from datetime import datetime
from decimal import Decimal
from typing import Any, Dict
from urllib.parse import urlencode
from urllib.error import HTTPError, URLError
from urllib.request import Request as HttpRequest
from urllib.request import urlopen

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.core.security import get_current_user
from app.db.session import get_db
from app.models.models import Pago, Pedido, Usuario

router = APIRouter(prefix="/pagos", tags=["Pagos"])


def _payment_state(value: str) -> str:
    return {
        "APPROVED": "aprobada",
        "DECLINED": "rechazada",
        "VOIDED": "cancelada",
        "ERROR": "rechazada",
        "PENDING": "pendiente",
    }.get(value.upper(), "pendiente")


def _sync_wompi_payment(payment: Pago, db: Session) -> None:
    if payment.estado != "pendiente" or not settings.WOMPI_PUBLIC_KEY:
        return

    url = (
        f"{settings.wompi_api_url}/transactions"
        f"?{urlencode({'reference': payment.referencia})}"
    )
    request = HttpRequest(
        url,
        headers={
            "Authorization": f"Bearer {settings.WOMPI_PUBLIC_KEY}",
            "Accept": "application/json",
        },
    )
    try:
        with urlopen(request, timeout=10) as response:
            payload = json.load(response)
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="No fue posible consultar el estado de la transacción en Wompi.",
        ) from error

    transactions = payload.get("data") if isinstance(payload, dict) else None
    if not isinstance(transactions, list) or not transactions:
        return

    transaction = transactions[0]
    if not isinstance(transaction, dict) or not transaction.get("status"):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Wompi respondió sin un estado válido para la transacción.",
        )

    payment.transaccion_id = str(transaction.get("id") or payment.transaccion_id or "")
    payment.estado = _payment_state(str(transaction["status"]))
    payment.actualizado_en = datetime.utcnow()
    if payment.estado == "aprobada":
        payment.pedido.estado = "confirmado"
    db.commit()


@router.post("/pedido/{pedido_id}/iniciar")
def iniciar_pago(
    pedido_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    pedido = (
        db.query(Pedido)
        .options(selectinload(Pedido.pagos))
        .filter(Pedido.id == pedido_id)
        .first()
    )
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido no encontrado.")
    if pedido.usuario_id != current_user.id:
        raise HTTPException(status_code=403, detail="No puedes pagar este pedido.")
    if pedido.estado != "pendiente":
        raise HTTPException(status_code=409, detail="El pedido ya no está pendiente.")

    payment = next((item for item in pedido.pagos if item.estado == "pendiente"), None)
    if payment is None:
        payment = Pago(
            pedido_id=pedido.id,
            referencia=f"LAT-{pedido.id}-{secrets.token_hex(6)}",
            estado="pendiente",
        )
        db.add(payment)
        db.commit()
        db.refresh(payment)

    checkout_url = None
    if settings.WOMPI_PUBLIC_KEY and settings.WOMPI_INTEGRITY_SECRET:
        amount_in_cents = int(Decimal(pedido.total) * 100)
        amount = str(amount_in_cents)
        signature = hashlib.sha256(
            f"{payment.referencia}{amount}COP{settings.WOMPI_INTEGRITY_SECRET}".encode()
        ).hexdigest()
        query = urlencode(
            {
                "public-key": settings.WOMPI_PUBLIC_KEY,
                "currency": "COP",
                "amount-in-cents": amount,
                "reference": payment.referencia,
                "signature:integrity": signature,
                "redirect-url": f"{settings.frontend_origin}/pago/resultado",
            }
        )
        checkout_url = f"https://checkout.wompi.co/p/?{query}"

    return {
        "referencia": payment.referencia,
        "estado": payment.estado,
        "checkout_url": checkout_url,
        "mensaje": (
            "Continúa en Wompi para pagar."
            if checkout_url
            else "Pedido guardado. Configura las llaves de prueba de Wompi para habilitar el pago."
        ),
    }


@router.get("/{referencia}")
def consultar_pago(
    referencia: str,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    payment = (
        db.query(Pago)
        .options(selectinload(Pago.pedido))
        .filter(Pago.referencia == referencia)
        .first()
    )
    if not payment:
        raise HTTPException(status_code=404, detail="Transacción no encontrada.")
    if (
        payment.pedido.usuario_id != current_user.id
        and current_user.rol.nombre.lower() not in {"administrador", "empleado"}
    ):
        raise HTTPException(status_code=403, detail="No puedes consultar esta transacción.")
    _sync_wompi_payment(payment, db)
    return {
        "referencia": payment.referencia,
        "transaccion_id": payment.transaccion_id,
        "estado": payment.estado,
        "pedido_id": payment.pedido_id,
        "total": payment.pedido.total,
    }


def _value_at_path(data: Dict[str, Any], path: str) -> Any:
    current: Any = data
    for part in path.split("."):
        if not isinstance(current, dict) or part not in current:
            raise HTTPException(status_code=400, detail="Firma de evento incompleta.")
        current = current[part]
    return current


@router.post("/webhook", status_code=status.HTTP_200_OK)
async def recibir_webhook(request: Request, db: Session = Depends(get_db)):
    if not settings.WOMPI_EVENTS_SECRET:
        raise HTTPException(status_code=503, detail="Webhook Wompi no configurado.")
    payload = await request.json()
    signature_info = payload.get("signature") or {}
    transaction = (payload.get("data") or {}).get("transaction") or {}
    timestamp = signature_info.get("timestamp")
    checksum = signature_info.get("checksum")
    properties = signature_info.get("properties") or []
    if not timestamp or not checksum or not properties:
        raise HTTPException(status_code=400, detail="Firma de evento inválida.")

    signed_values = "".join(str(_value_at_path(payload, path)) for path in properties)
    expected = hashlib.sha256(
        f"{signed_values}{timestamp}{settings.WOMPI_EVENTS_SECRET}".encode()
    ).hexdigest()
    if not hmac.compare_digest(expected, str(checksum)):
        raise HTTPException(status_code=400, detail="Firma de evento inválida.")

    reference = transaction.get("reference")
    payment = db.query(Pago).filter(Pago.referencia == reference).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Pago asociado no encontrado.")
    payment.transaccion_id = transaction.get("id")
    payment.estado = _payment_state(str(transaction.get("status", "PENDING")))
    payment.actualizado_en = datetime.utcnow()
    if payment.estado == "aprobada":
        payment.pedido.estado = "confirmado"
    db.commit()
    return {"received": True}
