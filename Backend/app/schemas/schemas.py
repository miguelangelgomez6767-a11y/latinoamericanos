from datetime import datetime
from decimal import Decimal
from typing import List, Optional
from unicodedata import normalize
from pydantic import BaseModel, ConfigDict, EmailStr, Field, ValidationInfo, field_validator


class InputModel(BaseModel):
    @field_validator("*", mode="before")
    @classmethod
    def strip_text_fields(cls, value, info: ValidationInfo):
        if isinstance(value, str) and info.field_name not in {"password", "confirm_password"}:
            return value.strip()
        return value


def _validate_person_name(value: str) -> str:
    value = normalize("NFC", value)
    separators = {" ", "-", "'", "\u2019"}
    previous_was_separator = True
    for character in value:
        if character in separators:
            if previous_was_separator:
                raise ValueError("Use solo letras, espacios, guiones o apóstrofos.")
            previous_was_separator = True
        elif character.isalpha():
            previous_was_separator = False
        else:
            raise ValueError("Use solo letras, espacios, guiones o apóstrofos.")
    if previous_was_separator:
        raise ValueError("Use solo letras, espacios, guiones o apóstrofos.")
    return value


class PersonNameInputModel(InputModel):
    @field_validator("nombre", "apellido", check_fields=False)
    @classmethod
    def validate_person_names(cls, value):
        if value is None:
            return value
        return _validate_person_name(value)


class PermisoOut(BaseModel):
    id: int
    codigo: str
    modulo: str
    descripcion: Optional[str] = None
    activo: bool

    model_config = ConfigDict(from_attributes=True)


class RolBase(InputModel):
    nombre: str = Field(..., min_length=2, max_length=50)
    descripcion: Optional[str] = Field(default=None, max_length=200)
    activo: bool = True


class RolCreate(RolBase):
    permiso_ids: List[int] = Field(default_factory=list)


class RolUpdate(InputModel):
    nombre: Optional[str] = Field(default=None, min_length=2, max_length=50)
    descripcion: Optional[str] = Field(default=None, max_length=200)
    activo: Optional[bool] = None
    permiso_ids: Optional[List[int]] = None


class RolOut(RolBase):
    id: int
    permisos: List[PermisoOut] = []

    model_config = ConfigDict(from_attributes=True)


class LoginRequest(InputModel):
    email: EmailStr = Field(..., max_length=150)
    password: str = Field(..., min_length=1, max_length=128)
    recordarme: bool = False


class RecoverPasswordRequest(InputModel):
    email: EmailStr = Field(..., max_length=150)


class ResetPasswordRequest(InputModel):
    token: str = Field(..., min_length=32, max_length=128)
    password: str = Field(..., min_length=10, max_length=128)
    confirm_password: str = Field(..., min_length=10, max_length=128)


class ContactMessageCreate(PersonNameInputModel):
    nombre: str = Field(..., min_length=2, max_length=100)
    email: EmailStr = Field(..., max_length=150)
    telefono: Optional[str] = Field(default=None, min_length=7, max_length=25)
    asunto: str = Field(..., min_length=2, max_length=150)
    mensaje: str = Field(..., min_length=10, max_length=200)


class ContactMessageResponse(BaseModel):
    id: int
    message: str
    creado_en: datetime


class RegisterClientRequest(PersonNameInputModel):
    nombre: str = Field(..., min_length=2, max_length=20)
    apellido: str = Field(..., min_length=2, max_length=20)
    tipo_documento: str = Field(..., min_length=2, max_length=20)
    numero_documento: str = Field(..., min_length=5, max_length=30)
    direccion: str = Field(..., min_length=5, max_length=200)
    telefono: str = Field(..., min_length=7, max_length=25)
    email: EmailStr = Field(..., max_length=150)
    password: str = Field(..., min_length=10, max_length=128)
    confirm_password: str = Field(..., min_length=10, max_length=128)
    acepta_tratamiento_datos: bool


class UsuarioCreateAdmin(PersonNameInputModel):
    nombre: str = Field(..., min_length=2, max_length=20)
    apellido: str = Field(..., min_length=2, max_length=20)
    tipo_documento: str = Field(..., min_length=2, max_length=20)
    numero_documento: str = Field(..., min_length=5, max_length=30)
    direccion: str = Field(..., min_length=5, max_length=200)
    telefono: str = Field(..., min_length=7, max_length=25)
    email: EmailStr = Field(..., max_length=150)
    password: str = Field(..., min_length=10, max_length=128)
    rol_id: int
    activo: bool = True


class UsuarioUpdateAdmin(PersonNameInputModel):
    nombre: Optional[str] = Field(default=None, min_length=2, max_length=20)
    apellido: Optional[str] = Field(default=None, min_length=2, max_length=20)
    direccion: Optional[str] = Field(default=None, min_length=5, max_length=200)
    telefono: Optional[str] = Field(default=None, min_length=7, max_length=25)
    rol_id: Optional[int] = None
    activo: Optional[bool] = None


class UsuarioOut(BaseModel):
    id: int
    nombre: str = Field(..., max_length=20)
    apellido: str = Field(..., max_length=20)
    tipo_documento: str
    numero_documento: str
    direccion: str
    telefono: str
    email: EmailStr = Field(..., max_length=150)
    rol_id: int
    rol_nombre: Optional[str] = None
    permisos: List[str] = []
    activo: bool
    creado_en: datetime

    model_config = ConfigDict(from_attributes=True)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: UsuarioOut


class PlatoBase(InputModel):
    nombre: str = Field(..., min_length=2, max_length=120)
    pais: str = Field(..., min_length=2, max_length=80)
    categoria: str = Field(..., min_length=2, max_length=60)
    precio: float = Field(..., ge=0)
    descripcion: str = Field(..., min_length=5, max_length=200)
    imagen_url: Optional[str] = Field(default=None, max_length=255)
    activo: bool = True


class PlatoCreate(PlatoBase):
    pass


class PlatoUpdate(InputModel):
    nombre: Optional[str] = Field(default=None, min_length=2, max_length=120)
    pais: Optional[str] = Field(default=None, min_length=2, max_length=80)
    categoria: Optional[str] = Field(default=None, min_length=2, max_length=60)
    precio: Optional[float] = Field(default=None, ge=0)
    descripcion: Optional[str] = Field(default=None, min_length=5, max_length=200)
    imagen_url: Optional[str] = Field(default=None, max_length=255)
    activo: Optional[bool] = None


class PlatoOut(PlatoBase):
    id: int
    creado_en: datetime

    model_config = ConfigDict(from_attributes=True)


class ServicioBase(InputModel):
    nombre: str = Field(..., min_length=2, max_length=120)
    descripcion: str = Field(..., min_length=5, max_length=500)
    caracteristicas: str = Field(..., min_length=5, max_length=1000)
    condiciones: str = Field(..., min_length=5, max_length=1000)
    precio_desde: Optional[Decimal] = Field(default=None, ge=0)
    imagen_url: Optional[str] = Field(default=None, max_length=255)
    activo: bool = True


class ServicioCreate(ServicioBase):
    pass


class ServicioUpdate(InputModel):
    nombre: Optional[str] = Field(default=None, min_length=2, max_length=120)
    descripcion: Optional[str] = Field(default=None, min_length=5, max_length=500)
    caracteristicas: Optional[str] = Field(default=None, min_length=5, max_length=1000)
    condiciones: Optional[str] = Field(default=None, min_length=5, max_length=1000)
    precio_desde: Optional[Decimal] = Field(default=None, ge=0)
    imagen_url: Optional[str] = Field(default=None, max_length=255)
    activo: Optional[bool] = None


class ServicioOut(ServicioBase):
    id: int
    creado_en: datetime

    model_config = ConfigDict(from_attributes=True)


class SolicitudServicioCreate(PersonNameInputModel):
    nombre_contacto: str = Field(..., min_length=2, max_length=100)
    email: EmailStr = Field(..., max_length=150)
    telefono: str = Field(..., min_length=7, max_length=25)
    fecha_evento: Optional[datetime] = None
    numero_personas: Optional[int] = Field(default=None, ge=1, le=1000)
    mensaje: str = Field(..., min_length=10, max_length=1000)


class SolicitudServicioOut(BaseModel):
    id: int
    servicio_id: int
    servicio_nombre: str
    nombre_contacto: str
    email: EmailStr
    telefono: str
    fecha_evento: Optional[datetime]
    numero_personas: Optional[int]
    mensaje: str
    estado: str
    creado_en: datetime

    model_config = ConfigDict(from_attributes=True)


class SolicitudServicioAdminOut(SolicitudServicioOut):
    cliente_nombre: str
    cliente_email: EmailStr


class SolicitudServicioEstadoUpdate(InputModel):
    estado: str = Field(
        ...,
        pattern="^(recibida|en_revision|cotizada|confirmada|cancelada)$",
    )


class PedidoItemCreate(BaseModel):
    plato_id: int = Field(..., gt=0)
    cantidad: int = Field(..., ge=1, le=99)


class PedidoCreate(BaseModel):
    items: List[PedidoItemCreate] = Field(..., min_length=1, max_length=50)

    @field_validator("items")
    @classmethod
    def unique_dishes(cls, items: List[PedidoItemCreate]) -> List[PedidoItemCreate]:
        dish_ids = [item.plato_id for item in items]
        if len(dish_ids) != len(set(dish_ids)):
            raise ValueError("No repitas platos en el mismo pedido.")
        return items


class CheckoutCreate(PedidoCreate):
    nombre_completo: str = Field(..., min_length=3, max_length=100)
    email: EmailStr
    telefono: str = Field(..., min_length=7, max_length=25)
    direccion: str = Field(..., min_length=5, max_length=200)
    ciudad: str = Field(..., min_length=2, max_length=80)
    departamento: str = Field(..., min_length=2, max_length=80)


class PedidoDetalleOut(BaseModel):
    id: int
    plato_id: Optional[int]
    nombre_plato: str
    precio_unitario: Decimal
    cantidad: int
    subtotal: Decimal

    model_config = ConfigDict(from_attributes=True)


class PedidoOut(BaseModel):
    id: int
    usuario_id: int
    total: Decimal
    estado: str
    estado_pago: Optional[str] = None
    creado_en: datetime
    detalles: List[PedidoDetalleOut]

    model_config = ConfigDict(from_attributes=True)


class PedidoAdminOut(PedidoOut):
    cliente_nombre: str
    cliente_email: EmailStr


class PedidoEstadoUpdate(InputModel):
    estado: str = Field(..., pattern="^(pendiente|confirmado|cancelado)$")
