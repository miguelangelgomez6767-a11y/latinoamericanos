from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Table,
    Text,
)
from sqlalchemy.orm import relationship

from app.db.session import Base

roles_permisos = Table(
    "roles_permisos",
    Base.metadata,
    Column("rol_id", Integer, ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True),
    Column("permiso_id", Integer, ForeignKey("permisos.id", ondelete="CASCADE"), primary_key=True),
)


class Rol(Base):
    __tablename__ = "roles"
    __table_args__ = (
        CheckConstraint("length(trim(nombre)) BETWEEN 2 AND 50", name="ck_roles_nombre_length"),
    )

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), unique=True, nullable=False)
    descripcion = Column(String(200))
    activo = Column(Boolean, default=True, nullable=False)
    creado_en = Column(DateTime, default=datetime.utcnow, nullable=False)

    usuarios = relationship("Usuario", back_populates="rol")
    permisos = relationship("Permiso", secondary=roles_permisos, back_populates="roles")


class Permiso(Base):
    __tablename__ = "permisos"
    __table_args__ = (
        CheckConstraint("length(trim(codigo)) BETWEEN 2 AND 80", name="ck_permisos_codigo_length"),
        CheckConstraint("length(trim(modulo)) BETWEEN 2 AND 60", name="ck_permisos_modulo_length"),
    )

    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String(80), unique=True, nullable=False)
    modulo = Column(String(60), nullable=False)
    descripcion = Column(String(200))
    activo = Column(Boolean, default=True, nullable=False)

    roles = relationship("Rol", secondary=roles_permisos, back_populates="permisos")


class Usuario(Base):
    __tablename__ = "usuarios"
    __table_args__ = (
        CheckConstraint("length(trim(nombre)) BETWEEN 2 AND 20", name="ck_usuarios_nombre_length"),
        CheckConstraint("length(trim(apellido)) BETWEEN 2 AND 20", name="ck_usuarios_apellido_length"),
        CheckConstraint("length(trim(tipo_documento)) BETWEEN 2 AND 20", name="ck_usuarios_tipo_documento_length"),
        CheckConstraint("length(trim(numero_documento)) BETWEEN 5 AND 30", name="ck_usuarios_numero_documento_length"),
        CheckConstraint("length(trim(direccion)) BETWEEN 5 AND 200", name="ck_usuarios_direccion_length"),
        CheckConstraint("length(trim(telefono)) BETWEEN 7 AND 25", name="ck_usuarios_telefono_length"),
        CheckConstraint("length(trim(email)) BETWEEN 3 AND 150", name="ck_usuarios_email_length"),
    )

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(20), nullable=False)
    apellido = Column(String(20), nullable=False)
    tipo_documento = Column(String(20), nullable=False)
    numero_documento = Column(String(30), unique=True, nullable=False, index=True)
    direccion = Column(String(200), nullable=False)
    telefono = Column(String(25), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    rol_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    activo = Column(Boolean, default=True, nullable=False)
    creado_en = Column(DateTime, default=datetime.utcnow, nullable=False)

    rol = relationship("Rol", back_populates="usuarios")
    pedidos = relationship("Pedido", back_populates="usuario")


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    token_hash = Column(String(64), unique=True, nullable=False, index=True)
    expires_at = Column(DateTime, nullable=False)
    used_at = Column(DateTime, nullable=True)
    creado_en = Column(DateTime, default=datetime.utcnow, nullable=False)


class Plato(Base):
    __tablename__ = "platos"
    __table_args__ = (
        CheckConstraint("length(trim(nombre)) BETWEEN 2 AND 120", name="ck_platos_nombre_length"),
        CheckConstraint("length(trim(pais)) BETWEEN 2 AND 80", name="ck_platos_pais_length"),
        CheckConstraint("length(trim(categoria)) BETWEEN 2 AND 60", name="ck_platos_categoria_length"),
        CheckConstraint("precio >= 0", name="ck_platos_precio_nonnegative"),
        CheckConstraint("length(trim(descripcion)) BETWEEN 5 AND 200", name="ck_platos_descripcion_length"),
    )

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(120), nullable=False)
    pais = Column(String(80), nullable=False)
    categoria = Column(String(60), nullable=False)
    precio = Column(Numeric(10, 2), nullable=False)
    descripcion = Column(Text, nullable=False)
    imagen_url = Column(String(255))
    activo = Column(Boolean, default=True, nullable=False)
    creado_en = Column(DateTime, default=datetime.utcnow, nullable=False)


class Servicio(Base):
    __tablename__ = "servicios"
    __table_args__ = (
        CheckConstraint("length(trim(nombre)) BETWEEN 2 AND 120", name="ck_servicios_nombre_length"),
        CheckConstraint("length(trim(descripcion)) BETWEEN 5 AND 500", name="ck_servicios_descripcion_length"),
        CheckConstraint("precio_desde IS NULL OR precio_desde >= 0", name="ck_servicios_precio_nonnegative"),
    )

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(120), nullable=False)
    descripcion = Column(Text, nullable=False)
    caracteristicas = Column(Text, nullable=False)
    condiciones = Column(Text, nullable=False)
    precio_desde = Column(Numeric(12, 2))
    imagen_url = Column(String(255))
    activo = Column(Boolean, default=True, nullable=False)
    creado_en = Column(DateTime, default=datetime.utcnow, nullable=False)

    solicitudes = relationship("SolicitudServicio", back_populates="servicio")


class SolicitudServicio(Base):
    __tablename__ = "solicitudes_servicio"
    __table_args__ = (
        CheckConstraint(
            "estado IN ('recibida', 'en_revision', 'cotizada', 'confirmada', 'cancelada')",
            name="ck_solicitudes_servicio_estado_valid",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    servicio_id = Column(Integer, ForeignKey("servicios.id", ondelete="RESTRICT"), nullable=False, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="RESTRICT"), nullable=False, index=True)
    nombre_contacto = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False)
    telefono = Column(String(25), nullable=False)
    fecha_evento = Column(DateTime)
    numero_personas = Column(Integer)
    mensaje = Column(Text, nullable=False)
    estado = Column(String(20), default="recibida", nullable=False)
    creado_en = Column(DateTime, default=datetime.utcnow, nullable=False)

    servicio = relationship("Servicio", back_populates="solicitudes")
    usuario = relationship("Usuario")


class Pedido(Base):
    __tablename__ = "pedidos"
    __table_args__ = (
        CheckConstraint("total >= 0", name="ck_pedidos_total_nonnegative"),
        CheckConstraint(
            "estado IN ('pendiente', 'confirmado', 'cancelado')",
            name="ck_pedidos_estado_valid",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="RESTRICT"), nullable=False, index=True)
    total = Column(Numeric(12, 2), nullable=False)
    estado = Column(String(20), default="pendiente", nullable=False)
    creado_en = Column(DateTime, default=datetime.utcnow, nullable=False)

    usuario = relationship("Usuario", back_populates="pedidos")
    detalles = relationship("DetallePedido", back_populates="pedido", cascade="all, delete-orphan")
    datos_entrega = relationship("PedidoDatosEntrega", back_populates="pedido", uselist=False, cascade="all, delete-orphan")
    pagos = relationship("Pago", back_populates="pedido", cascade="all, delete-orphan", order_by="Pago.creado_en")

    @property
    def estado_pago(self):
        return max(self.pagos, key=lambda pago: pago.creado_en).estado if self.pagos else None


class PedidoDatosEntrega(Base):
    __tablename__ = "pedido_datos_entrega"

    pedido_id = Column(Integer, ForeignKey("pedidos.id", ondelete="CASCADE"), primary_key=True)
    nombre_completo = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False)
    telefono = Column(String(25), nullable=False)
    direccion = Column(String(200), nullable=False)
    ciudad = Column(String(80), nullable=False)
    departamento = Column(String(80), nullable=False)

    pedido = relationship("Pedido", back_populates="datos_entrega")


class Pago(Base):
    __tablename__ = "pagos"
    __table_args__ = (
        CheckConstraint(
            "estado IN ('pendiente', 'aprobada', 'rechazada', 'cancelada')",
            name="ck_pagos_estado_valid",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id", ondelete="CASCADE"), nullable=False, index=True)
    referencia = Column(String(100), unique=True, nullable=False, index=True)
    transaccion_id = Column(String(100), unique=True, nullable=True)
    estado = Column(String(20), default="pendiente", nullable=False)
    proveedor = Column(String(30), default="wompi", nullable=False)
    creado_en = Column(DateTime, default=datetime.utcnow, nullable=False)
    actualizado_en = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    pedido = relationship("Pedido", back_populates="pagos")


class DetallePedido(Base):
    __tablename__ = "detalle_pedidos"
    __table_args__ = (
        CheckConstraint("cantidad BETWEEN 1 AND 99", name="ck_detalle_pedidos_cantidad"),
        CheckConstraint("precio_unitario >= 0", name="ck_detalle_pedidos_precio_nonnegative"),
        CheckConstraint("subtotal >= 0", name="ck_detalle_pedidos_subtotal_nonnegative"),
    )

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id", ondelete="CASCADE"), nullable=False, index=True)
    plato_id = Column(Integer, ForeignKey("platos.id", ondelete="SET NULL"), nullable=True)
    nombre_plato = Column(String(120), nullable=False)
    precio_unitario = Column(Numeric(10, 2), nullable=False)
    cantidad = Column(Integer, nullable=False)
    subtotal = Column(Numeric(12, 2), nullable=False)

    pedido = relationship("Pedido", back_populates="detalles")
    plato = relationship("Plato")


class MensajeContacto(Base):
    __tablename__ = "mensajes_contacto"
    __table_args__ = (
        CheckConstraint("length(trim(nombre)) BETWEEN 2 AND 100", name="ck_mensajes_nombre_length"),
        CheckConstraint("length(trim(email)) BETWEEN 3 AND 150", name="ck_mensajes_email_length"),
        CheckConstraint("telefono IS NULL OR length(trim(telefono)) BETWEEN 7 AND 25", name="ck_mensajes_telefono_length"),
        CheckConstraint("length(trim(asunto)) BETWEEN 2 AND 150", name="ck_mensajes_asunto_length"),
        CheckConstraint("length(trim(mensaje)) BETWEEN 10 AND 200", name="ck_mensajes_mensaje_length"),
    )

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    email = Column(String(150), nullable=False)
    telefono = Column(String(25))
    asunto = Column(String(150), nullable=False)
    mensaje = Column(Text, nullable=False)
    atendido = Column(Boolean, default=False, nullable=False)
    creado_en = Column(DateTime, default=datetime.utcnow, nullable=False)
