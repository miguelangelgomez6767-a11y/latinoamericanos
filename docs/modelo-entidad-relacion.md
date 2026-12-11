# Modelo entidad-relación

El modelo relacional se encuentra implementado en [Backend/database.sql](../Backend/database.sql)
y en los modelos SQLAlchemy de [Backend/app/models/models.py](../Backend/app/models/models.py).

```mermaid
erDiagram
    ROLES ||--o{ USUARIOS : "asigna"
    ROLES }o--o{ PERMISOS : "contiene"
    USUARIOS ||--o{ PEDIDOS : "realiza"
    USUARIOS ||--o{ SOLICITUDES_SERVICIO : "solicita"
    USUARIOS ||--o{ PASSWORD_RESET_TOKENS : "recupera"
    PLATOS ||--o{ DETALLE_PEDIDOS : "se_incluye"
    PEDIDOS ||--o{ DETALLE_PEDIDOS : "contiene"
    PEDIDOS ||--o| PEDIDO_DATOS_ENTREGA : "tiene"
    PEDIDOS ||--o{ PAGOS : "tiene"
    SERVICIOS ||--o{ SOLICITUDES_SERVICIO : "recibe"

    ROLES {
        int id PK
        string nombre
        boolean activo
    }
    PERMISOS {
        int id PK
        string codigo
        string modulo
        boolean activo
    }
    USUARIOS {
        int id PK
        int rol_id FK
        string nombre
        string email
        string password_hash
        boolean activo
    }
    PLATOS {
        int id PK
        string nombre
        string categoria
        decimal precio
        boolean activo
    }
    SERVICIOS {
        int id PK
        string nombre
        text descripcion
        decimal precio_desde
        boolean activo
    }
    SOLICITUDES_SERVICIO {
        int id PK
        int servicio_id FK
        int usuario_id FK
        string estado
        datetime creado_en
    }
    PEDIDOS {
        int id PK
        int usuario_id FK
        decimal total
        string estado
        datetime creado_en
    }
    DETALLE_PEDIDOS {
        int id PK
        int pedido_id FK
        int plato_id FK
        int cantidad
        decimal subtotal
    }
    PEDIDO_DATOS_ENTREGA {
        int pedido_id PK
        string nombre_completo
        string direccion
        string ciudad
        string departamento
    }
    PAGOS {
        int id PK
        int pedido_id FK
        string referencia
        string transaccion_id
        string estado
        string proveedor
    }
    PASSWORD_RESET_TOKENS {
        int id PK
        int usuario_id FK
        string token_hash
        datetime expires_at
    }
    MENSAJES_CONTACTO {
        int id PK
        string nombre
        string email
        string asunto
        boolean atendido
    }
```

## Reglas principales

- Un usuario pertenece a un único rol; un rol puede tener múltiples permisos.
- Un pedido pertenece a un usuario y contiene uno o más detalles de platos.
- Cada pedido puede tener datos de entrega y uno o más intentos de pago.
- Una solicitud de servicio pertenece a un usuario y a un servicio.
- Los registros de platos y servicios se desactivan, evitando borrar historial comercial.
