CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion VARCHAR(200),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permisos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(80) UNIQUE NOT NULL,
    modulo VARCHAR(60) NOT NULL,
    descripcion VARCHAR(200),
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS roles_permisos (
    rol_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permiso_id INTEGER NOT NULL REFERENCES permisos(id) ON DELETE CASCADE,
    PRIMARY KEY (rol_id, permiso_id)
);

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(20) NOT NULL,
    apellido VARCHAR(20) NOT NULL,
    tipo_documento VARCHAR(20) NOT NULL,
    numero_documento VARCHAR(30) UNIQUE NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    telefono VARCHAR(25) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol_id INTEGER NOT NULL REFERENCES roles(id),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    token_hash VARCHAR(64) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_password_reset_tokens_usuario_id
    ON password_reset_tokens(usuario_id);
CREATE INDEX IF NOT EXISTS ix_password_reset_tokens_token_hash
    ON password_reset_tokens(token_hash);

CREATE TABLE IF NOT EXISTS platos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    pais VARCHAR(80) NOT NULL,
    categoria VARCHAR(60) NOT NULL,
    precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
    descripcion TEXT NOT NULL CHECK (char_length(btrim(descripcion)) BETWEEN 5 AND 500),
    imagen_url VARCHAR(255),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pedidos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'confirmado', 'cancelado')),
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS detalle_pedidos (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    plato_id INTEGER REFERENCES platos(id) ON DELETE SET NULL,
    nombre_plato VARCHAR(120) NOT NULL,
    precio_unitario NUMERIC(10, 2) NOT NULL CHECK (precio_unitario >= 0),
    cantidad INTEGER NOT NULL CHECK (cantidad BETWEEN 1 AND 99),
    subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0)
);

CREATE TABLE IF NOT EXISTS pedido_datos_entrega (
    pedido_id INTEGER PRIMARY KEY REFERENCES pedidos(id) ON DELETE CASCADE,
    nombre_completo VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    telefono VARCHAR(25) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    ciudad VARCHAR(80) NOT NULL,
    departamento VARCHAR(80) NOT NULL
);

CREATE TABLE IF NOT EXISTS pagos (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    referencia VARCHAR(100) UNIQUE NOT NULL,
    transaccion_id VARCHAR(100) UNIQUE,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'aprobada', 'rechazada', 'cancelada')),
    proveedor VARCHAR(30) NOT NULL DEFAULT 'wompi',
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_pagos_pedido_id ON pagos(pedido_id);
CREATE INDEX IF NOT EXISTS ix_pagos_referencia ON pagos(referencia);

CREATE TABLE IF NOT EXISTS mensajes_contacto (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    telefono VARCHAR(25),
    asunto VARCHAR(150) NOT NULL,
    mensaje TEXT NOT NULL,
    atendido BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS servicios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL CHECK (char_length(btrim(nombre)) BETWEEN 2 AND 120),
    descripcion TEXT NOT NULL,
    caracteristicas TEXT NOT NULL,
    condiciones TEXT NOT NULL,
    precio_desde NUMERIC(12, 2) CHECK (precio_desde IS NULL OR precio_desde >= 0),
    imagen_url VARCHAR(255),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS solicitudes_servicio (
    id SERIAL PRIMARY KEY,
    servicio_id INTEGER NOT NULL REFERENCES servicios(id) ON DELETE RESTRICT,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    nombre_contacto VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    telefono VARCHAR(25) NOT NULL,
    fecha_evento TIMESTAMP,
    numero_personas INTEGER CHECK (numero_personas IS NULL OR numero_personas BETWEEN 1 AND 1000),
    mensaje TEXT NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'recibida'
        CHECK (estado IN ('recibida', 'en_revision', 'cotizada', 'confirmada', 'cancelada')),
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_solicitudes_servicio_servicio_id
    ON solicitudes_servicio(servicio_id);
CREATE INDEX IF NOT EXISTS ix_solicitudes_servicio_usuario_id
    ON solicitudes_servicio(usuario_id);

ALTER TABLE roles ALTER COLUMN creado_en SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE usuarios ALTER COLUMN creado_en SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE password_reset_tokens ALTER COLUMN creado_en SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE platos ALTER COLUMN creado_en SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE pedidos ALTER COLUMN creado_en SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE pagos ALTER COLUMN creado_en SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE pagos ALTER COLUMN actualizado_en SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE mensajes_contacto ALTER COLUMN creado_en SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE servicios ALTER COLUMN creado_en SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE solicitudes_servicio ALTER COLUMN creado_en SET DEFAULT CURRENT_TIMESTAMP;

INSERT INTO roles (nombre, descripcion, activo) VALUES
('Administrador', 'Acceso total a usuarios, roles, permisos y catalogos', TRUE),
('Empleado', 'Gestion de platos y consulta operativa', TRUE),
('Cliente', 'Acceso a catalogo y perfil de cliente', TRUE)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO permisos (codigo, modulo, descripcion, activo) VALUES
('usuarios.leer', 'usuarios', 'Ver listado de usuarios', TRUE),
('usuarios.crear', 'usuarios', 'Crear usuarios', TRUE),
('usuarios.actualizar', 'usuarios', 'Actualizar usuarios y estados', TRUE),
('usuarios.eliminar', 'usuarios', 'Eliminar usuarios', TRUE),
('roles.gestionar', 'roles', 'Administrar roles y permisos', TRUE),
('platos.leer', 'platos', 'Consultar platos', TRUE),
('platos.crear', 'platos', 'Crear platos', TRUE),
('platos.actualizar', 'platos', 'Editar platos y estados', TRUE),
('platos.eliminar', 'platos', 'Eliminar platos', TRUE),
('servicios.gestionar', 'servicios', 'Administrar servicios gastronómicos', TRUE)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permisos p
WHERE r.nombre = 'Administrador'
ON CONFLICT (rol_id, permiso_id) DO NOTHING;

INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permisos p
WHERE r.nombre = 'Empleado'
  AND p.codigo IN ('platos.leer', 'platos.crear', 'platos.actualizar', 'usuarios.leer', 'servicios.gestionar')
ON CONFLICT (rol_id, permiso_id) DO NOTHING;

INSERT INTO roles_permisos (rol_id, permiso_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permisos p
WHERE r.nombre = 'Cliente' AND p.codigo = 'platos.leer'
ON CONFLICT (rol_id, permiso_id) DO NOTHING;

INSERT INTO usuarios (
    nombre, apellido, tipo_documento, numero_documento,
    direccion, telefono, email, password_hash, rol_id, activo
) VALUES (
    'Carlos', 'Mendoza', 'CC', '1000000001',
    'Calle 10 # 43-20', '3001234567', 'admin@latinoamericanos.com',
    '$2b$12$CKfLyJdLgixKYx2eCpLNtu9K0/MNmxk45O/80UEYWompnQQ8JDqgS',
    (SELECT id FROM roles WHERE nombre = 'Administrador'), TRUE
)
ON CONFLICT DO NOTHING;

INSERT INTO platos (nombre, pais, categoria, precio, descripcion, imagen_url, activo)
SELECT seed.nombre, seed.pais, seed.categoria, seed.precio, seed.descripcion, seed.imagen_url, seed.activo
FROM (VALUES
    ('Arepas Rellenas', 'Colombia', 'Entrada', 14000.00, 'Arepas de maiz asadas rellenas con queso y carne desmechada.', 'arepas.jpg', TRUE),
    ('Asado tradicional', 'Argentina', 'Plato fuerte', 42000.00, 'Cortes de res a la parrilla acompañados de chimichurri artesanal.', 'asado.jpg', TRUE),
    ('Bandeja Paisa', 'Colombia', 'Plato fuerte', 36000.00, 'Plato tipico con frijoles, arroz, chicharron, chorizo, huevo, aguacate y arepa.', 'bandeja-paisa.jpg', TRUE),
    ('Feijoada', 'Brasil', 'Plato fuerte', 34000.00, 'Estofado tradicional de frijoles negros con carnes y arroz.', 'feijoada.jpg', TRUE),
    ('Ceviche Clasico', 'Peru', 'Entrada', 29000.00, 'Pescado fresco marinado en limon con cebolla morada, aji y batata.', 'ceviche.jpg', TRUE),
    ('Tacos al Pastor', 'Mexico', 'Plato fuerte', 24000.00, 'Tortillas de maiz con carne adobada, pina, cilantro y cebolla.', 'tacos.jpg', TRUE)
) AS seed(nombre, pais, categoria, precio, descripcion, imagen_url, activo)
WHERE NOT EXISTS (
    SELECT 1 FROM platos existing
    WHERE existing.nombre = seed.nombre AND existing.pais = seed.pais
);

INSERT INTO servicios (nombre, descripcion, caracteristicas, condiciones, precio_desde, imagen_url, activo)
SELECT seed.nombre, seed.descripcion, seed.caracteristicas, seed.condiciones, seed.precio_desde, seed.imagen_url, seed.activo
FROM (VALUES
    (
        'Catering latinoamericano',
        'Menús de distintas regiones preparados para reuniones familiares, celebraciones y eventos empresariales.',
        E'Menú ajustable al número de invitados\nOpciones de platos tradicionales\nCotización según fecha y cobertura',
        'La solicitud se confirma con anticipación. El precio depende del menú, el número de personas y el lugar del evento.',
        500000.00,
        'combo1.jpg',
        TRUE
    ),
    (
        'Experiencia gastronómica',
        'Una experiencia para descubrir sabores, ingredientes e historias de la cocina latinoamericana.',
        E'Selección de platos regionales\nIdeal para grupos pequeños\nAtención coordinada previamente',
        'Requiere reserva y confirmación de disponibilidad. La propuesta y su valor se acuerdan con el equipo.',
        180000.00,
        'restaurante.jpg',
        TRUE
    ),
    (
        'Taller de cocina',
        'Actividad participativa para conocer preparaciones tradicionales y compartir técnicas de cocina.',
        E'Talleres para grupos\nRecetas e ingredientes incluidos según cotización\nDuración coordinada con el cliente',
        'Se agenda con anticipación. La disponibilidad, el lugar y el valor se confirman después de enviar la solicitud.',
        150000.00,
        'chef.jpg',
        TRUE
    )
) AS seed(nombre, descripcion, caracteristicas, condiciones, precio_desde, imagen_url, activo)
WHERE NOT EXISTS (
    SELECT 1 FROM servicios existing WHERE existing.nombre = seed.nombre
);

UPDATE servicios SET
    descripcion = 'Menús de distintas regiones preparados para reuniones familiares, celebraciones y eventos empresariales.',
    caracteristicas = E'Menú ajustable al número de invitados\nOpciones de platos tradicionales\nCotización según fecha y cobertura',
    condiciones = 'La solicitud se confirma con anticipación. El precio depende del menú, el número de personas y el lugar del evento.',
    precio_desde = 500000.00,
    imagen_url = 'combo1.jpg',
    activo = TRUE
WHERE nombre = 'Catering latinoamericano';

UPDATE servicios SET
    descripcion = 'Una experiencia para descubrir sabores, ingredientes e historias de la cocina latinoamericana.',
    caracteristicas = E'Selección de platos regionales\nIdeal para grupos pequeños\nAtención coordinada previamente',
    condiciones = 'Requiere reserva y confirmación de disponibilidad. La propuesta y su valor se acuerdan con el equipo.',
    precio_desde = 180000.00,
    imagen_url = 'restaurante.jpg',
    activo = TRUE
WHERE nombre = 'Experiencia gastronómica';

UPDATE servicios SET
    descripcion = 'Actividad participativa para conocer preparaciones tradicionales y compartir técnicas de cocina.',
    caracteristicas = E'Talleres para grupos\nRecetas e ingredientes incluidos según cotización\nDuración coordinada con el cliente',
    condiciones = 'Se agenda con anticipación. La disponibilidad, el lugar y el valor se confirman después de enviar la solicitud.',
    precio_desde = 150000.00,
    imagen_url = 'chef.jpg',
    activo = TRUE
WHERE nombre = 'Taller de cocina';

DO $$
DECLARE
    rule RECORD;
BEGIN
    FOR rule IN
        SELECT * FROM (VALUES
            ('roles', 'ck_roles_nombre_length', 'char_length(btrim(nombre)) BETWEEN 2 AND 50'),
            ('permisos', 'ck_permisos_codigo_length', 'char_length(btrim(codigo)) BETWEEN 2 AND 80'),
            ('permisos', 'ck_permisos_modulo_length', 'char_length(btrim(modulo)) BETWEEN 2 AND 60'),
            ('usuarios', 'ck_usuarios_nombre_length', 'char_length(btrim(nombre)) BETWEEN 2 AND 20'),
            ('usuarios', 'ck_usuarios_apellido_length', 'char_length(btrim(apellido)) BETWEEN 2 AND 20'),
            ('usuarios', 'ck_usuarios_nombre_characters', $rule$btrim(nombre) ~ '^[[:alpha:]]+([ ''’-][[:alpha:]]+)*$'$rule$),
            ('usuarios', 'ck_usuarios_apellido_characters', $rule$btrim(apellido) ~ '^[[:alpha:]]+([ ''’-][[:alpha:]]+)*$'$rule$),
            ('usuarios', 'ck_usuarios_tipo_documento_length', 'char_length(btrim(tipo_documento)) BETWEEN 2 AND 20'),
            ('usuarios', 'ck_usuarios_numero_documento_length', 'char_length(btrim(numero_documento)) BETWEEN 5 AND 30'),
            ('usuarios', 'ck_usuarios_direccion_length', 'char_length(btrim(direccion)) BETWEEN 5 AND 200'),
            ('usuarios', 'ck_usuarios_telefono_length', 'char_length(btrim(telefono)) BETWEEN 7 AND 25'),
            ('usuarios', 'ck_usuarios_email_length', 'char_length(btrim(email)) BETWEEN 3 AND 150'),
            ('platos', 'ck_platos_nombre_length', 'char_length(btrim(nombre)) BETWEEN 2 AND 120'),
            ('platos', 'ck_platos_pais_length', 'char_length(btrim(pais)) BETWEEN 2 AND 80'),
            ('platos', 'ck_platos_categoria_length', 'char_length(btrim(categoria)) BETWEEN 2 AND 60'),
            ('platos', 'ck_platos_precio_nonnegative', 'precio >= 0'),
            ('platos', 'ck_platos_descripcion_length', 'char_length(btrim(descripcion)) BETWEEN 5 AND 200'),
            ('mensajes_contacto', 'ck_mensajes_nombre_length', 'char_length(btrim(nombre)) BETWEEN 2 AND 100'),
            ('mensajes_contacto', 'ck_mensajes_nombre_characters', $rule$btrim(nombre) ~ '^[[:alpha:]]+([ ''’-][[:alpha:]]+)*$'$rule$),
            ('mensajes_contacto', 'ck_mensajes_email_length', 'char_length(btrim(email)) BETWEEN 3 AND 150'),
            ('mensajes_contacto', 'ck_mensajes_telefono_length', 'telefono IS NULL OR char_length(btrim(telefono)) BETWEEN 7 AND 25'),
            ('mensajes_contacto', 'ck_mensajes_asunto_length', 'char_length(btrim(asunto)) BETWEEN 2 AND 150'),
            ('mensajes_contacto', 'ck_mensajes_mensaje_length', 'char_length(btrim(mensaje)) BETWEEN 10 AND 200')
        ) AS checks(table_name, constraint_name, expression)
    LOOP
        IF NOT EXISTS (
            SELECT 1
            FROM pg_constraint
            WHERE conname = rule.constraint_name
              AND conrelid = rule.table_name::regclass
        ) THEN
            EXECUTE format(
                'ALTER TABLE %I ADD CONSTRAINT %I CHECK (%s) NOT VALID',
                rule.table_name,
                rule.constraint_name,
                rule.expression
            );
        END IF;
    END LOOP;
END $$;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_usuarios_nombre_length'
          AND conrelid = 'usuarios'::regclass
          AND pg_get_constraintdef(oid) NOT LIKE '%<= 20)%'
    ) THEN
        ALTER TABLE usuarios DROP CONSTRAINT ck_usuarios_nombre_length;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_usuarios_nombre_length'
          AND conrelid = 'usuarios'::regclass
    ) THEN
        ALTER TABLE usuarios
            ADD CONSTRAINT ck_usuarios_nombre_length
            CHECK (char_length(btrim(nombre)) BETWEEN 2 AND 20) NOT VALID;
    END IF;

    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_usuarios_apellido_length'
          AND conrelid = 'usuarios'::regclass
          AND pg_get_constraintdef(oid) NOT LIKE '%<= 20)%'
    ) THEN
        ALTER TABLE usuarios DROP CONSTRAINT ck_usuarios_apellido_length;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_usuarios_apellido_length'
          AND conrelid = 'usuarios'::regclass
    ) THEN
        ALTER TABLE usuarios
            ADD CONSTRAINT ck_usuarios_apellido_length
            CHECK (char_length(btrim(apellido)) BETWEEN 2 AND 20) NOT VALID;
    END IF;

    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_mensajes_nombre_length'
          AND conrelid = 'mensajes_contacto'::regclass
          AND pg_get_constraintdef(oid) NOT LIKE '%<= 100)%'
    ) THEN
        ALTER TABLE mensajes_contacto DROP CONSTRAINT ck_mensajes_nombre_length;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_mensajes_nombre_length'
          AND conrelid = 'mensajes_contacto'::regclass
    ) THEN
        ALTER TABLE mensajes_contacto
            ADD CONSTRAINT ck_mensajes_nombre_length
            CHECK (char_length(btrim(nombre)) BETWEEN 2 AND 100) NOT VALID;
    END IF;

    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_platos_descripcion_length'
          AND conrelid = 'platos'::regclass
          AND pg_get_constraintdef(oid) NOT LIKE '%<= 200)%'
    ) THEN
        ALTER TABLE platos DROP CONSTRAINT ck_platos_descripcion_length;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_platos_descripcion_length'
          AND conrelid = 'platos'::regclass
    ) THEN
        ALTER TABLE platos
            ADD CONSTRAINT ck_platos_descripcion_length
            CHECK (char_length(btrim(descripcion)) BETWEEN 5 AND 200) NOT VALID;
    END IF;

    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_mensajes_mensaje_length'
          AND conrelid = 'mensajes_contacto'::regclass
          AND pg_get_constraintdef(oid) NOT LIKE '%<= 200)%'
    ) THEN
        ALTER TABLE mensajes_contacto DROP CONSTRAINT ck_mensajes_mensaje_length;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'ck_mensajes_mensaje_length'
          AND conrelid = 'mensajes_contacto'::regclass
    ) THEN
        ALTER TABLE mensajes_contacto
            ADD CONSTRAINT ck_mensajes_mensaje_length
            CHECK (char_length(btrim(mensaje)) BETWEEN 10 AND 200) NOT VALID;
    END IF;
END $$;
