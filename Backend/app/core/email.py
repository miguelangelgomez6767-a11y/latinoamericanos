import smtplib
import ssl
from email.message import EmailMessage

from app.core.config import settings


def send_password_reset_email(recipient: str, reset_url: str) -> None:
    required_settings = (
        settings.SMTP_HOST,
        settings.SMTP_USERNAME,
        settings.SMTP_PASSWORD,
        settings.SMTP_FROM_EMAIL,
    )
    if not all(required_settings):
        raise RuntimeError("El servicio SMTP de recuperación no está configurado.")

    message = EmailMessage()
    message["Subject"] = "Restablece tu contraseña - Latinoamericanos"
    message["From"] = settings.SMTP_FROM_EMAIL
    message["To"] = recipient
    message.set_content(
        "Recibimos una solicitud para cambiar la contraseña de tu cuenta de "
        "Latinoamericanos.\n\n"
        f"Para elegir una nueva contraseña, abre este enlace (válido por 30 minutos):\n{reset_url}\n\n"
        "Si no solicitaste este cambio, puedes ignorar este mensaje."
    )

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15) as server:
        server.starttls(context=ssl.create_default_context())
        server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
        server.send_message(message)
