from typing import Optional

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    FRONTEND_URL: str = "http://localhost:5173"
    WOMPI_PUBLIC_KEY: Optional[str] = None
    WOMPI_INTEGRITY_SECRET: Optional[str] = None
    WOMPI_EVENTS_SECRET: Optional[str] = None
    WOMPI_API_BASE_URL: Optional[str] = None
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USERNAME: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    SMTP_FROM_EMAIL: Optional[str] = None
    PASSWORD_RESET_DEV_MODE: bool = False
    ADMIN_INITIAL_PASSWORD: Optional[str] = None

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8-sig",
        extra="ignore",
    )

    @property
    def frontend_origin(self) -> str:
        url = self.FRONTEND_URL.strip().rstrip("/")
        if url.startswith(("http://", "https://")):
            return url
        host = url if "." in url else f"{url}.onrender.com"
        return f"https://{host}"

    @property
    def wompi_api_url(self) -> str:
        if self.WOMPI_API_BASE_URL:
            return self.WOMPI_API_BASE_URL.rstrip("/")
        if (self.WOMPI_PUBLIC_KEY or "").startswith("pub_test_"):
            return "https://sandbox.wompi.co/v1"
        return "https://production.wompi.co/v1"


settings = Settings()
