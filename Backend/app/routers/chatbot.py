import re
from typing import Optional
from unicodedata import normalize

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.security import get_optional_current_user
from app.db.session import get_db
from app.models.models import Pedido, Plato, Usuario

router = APIRouter(prefix="/chatbot", tags=["Asistente virtual"])


class ChatbotQuestion(BaseModel):
    pregunta: str = Field(..., min_length=1, max_length=500)


def _normalize(value: str) -> str:
    decomposed = normalize("NFD", value.lower())
    return re.sub(r"[\u0300-\u036f]", "", decomposed)


@router.post("/preguntar")
def responder(
    payload: ChatbotQuestion,
    db: Session = Depends(get_db),
    current_user: Optional[Usuario] = Depends(get_optional_current_user),
):
    question = _normalize(payload.pregunta)
    if any(word in question for word in ("pedido", "compra", "estado")):
        if current_user and current_user.rol.nombre.lower() == "cliente":
            orders = (
                db.query(Pedido)
                .filter(Pedido.usuario_id == current_user.id)
                .order_by(Pedido.creado_en.desc())
                .limit(3)
                .all()
            )
            if not orders:
                answer = "Aún no tienes pedidos. Puedes elegir platos en Catálogo y finalizar tu compra."
            else:
                summary = ", ".join(
                    f"#{order.id}: {order.estado}" for order in orders
                )
                answer = f"Estos son tus pedidos recientes: {summary}."
        else:
            answer = "Para consultar tus pedidos, inicia sesión con tu cuenta Cliente y vuelve a preguntarme."
    elif any(word in question for word in ("producto", "plato", "menu", "catalogo", "precio", "disponible")):
        dishes = (
            db.query(Plato)
            .filter(Plato.activo.is_(True))
            .order_by(Plato.id.asc())
            .limit(8)
            .all()
        )
        if dishes:
            answer = "Nuestro catálogo disponible: " + "; ".join(
                f"{dish.nombre} ({dish.precio} COP)" for dish in dishes
            ) + ". Puedes ver sus detalles en Catálogo."
        else:
            answer = "Estamos actualizando el catálogo. Vuelve pronto para conocer los platos disponibles."
    elif any(word in question for word in ("servicio", "evento", "catering", "reserva")):
        answer = "Ofrecemos catering latinoamericano y experiencias gastronómicas para eventos. Visita Servicios para solicitar una cotización."
    elif any(word in question for word in ("pago", "wompi", "tarjeta", "metodo")):
        answer = "Al finalizar la compra puedes pagar de forma segura con Wompi en ambiente de pruebas, cuando esté configurado."
    elif any(word in question for word in ("horario", "abierto", "atencion", "contacto", "telefono", "ubicacion", "direccion")):
        answer = "Nuestro equipo atiende de lunes a sábado, de 9:00 a. m. a 7:00 p. m. Escríbenos desde la página Contacto para confirmar disponibilidad y ubicación."
    elif any(word in question for word in ("comprar", "carrito", "como pido", "como compro")):
        answer = "Agrega los platos al carrito, revisa las cantidades y selecciona Finalizar compra. Necesitas iniciar sesión como Cliente para guardar el pedido."
    elif any(word in question for word in ("empresa", "quienes", "latinoamericanos")):
        answer = "Somos Latinoamericanos, un espacio para compartir los sabores y la cocina tradicional de nuestra región."
    else:
        answer = "No logré comprender tu consulta. Pregúntame por productos, servicios, horarios, pagos o pedidos; también puedes escribirnos desde Contacto."
    return {"respuesta": answer}
