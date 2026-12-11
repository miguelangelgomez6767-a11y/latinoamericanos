# Latinoamericanos

Aplicación de comercio gastronómico desarrollada con React + Vite, FastAPI y PostgreSQL.
Permite consultar platos y servicios, administrar un carrito, crear pedidos, pagar con Wompi,
consultar el historial de compras y atender preguntas frecuentes con un asistente virtual.

## Funcionalidades

- Catálogo con búsqueda, categorías, detalles, disponibilidad y precios.
- Carrito persistente con cantidades, subtotal, total y validación de disponibilidad.
- Checkout autenticado con datos de entrega y creación segura del pedido.
- Integración con Wompi para pruebas: creación de referencia, redirección, consulta de estado
  y procesamiento de webhooks con firma.
- Historial de pedidos para clientes y gestión administrativa con filtros y reportes.
- Servicios con información, condiciones, cotización y seguimiento de solicitudes.
- Chatbot con respuestas locales, preguntas sugeridas, reinicio e indicador de procesamiento.
- Autenticación, registro, recuperación de contraseña y controles por roles/permisos.
- Panel administrativo para usuarios, roles, platos, servicios y pedidos.

## Tecnologías

- Frontend: React 19, Vite 8, React Router, Tailwind CSS 4.
- Backend: Python 3.12, FastAPI, SQLAlchemy, Pydantic y Uvicorn.
- Base de datos: PostgreSQL.
- Pagos: Wompi.
- Hosting: Render.

## Estructura

```text
Frontend/       Aplicación React
Backend/
  app/          API, modelos, rutas y configuración
  database.sql  Esquema y datos iniciales
  tests/        Pruebas del backend
docs/           Documentación técnica
render.yaml     Despliegue de frontend y backend
```

## Configuración local

### Requisitos

- Node.js compatible con Vite 8.
- Python 3.10 o superior.
- PostgreSQL.

### Base de datos

1. Crea una base de datos llamada `latinoamericanos_db`.
2. Ejecuta `Backend/database.sql`.
3. Configura `Backend/.env` a partir de `Backend/.env.example`.

No publiques archivos `.env`. Las variables de Wompi deben contener las llaves del ambiente de
pruebas únicamente durante el desarrollo.

### Backend

```powershell
cd Backend
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m app.db.bootstrap
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

La documentación estará disponible en `http://127.0.0.1:8000/docs`.

### Frontend

```powershell
cd Frontend
npm install
npm run dev
```

La aplicación estará disponible en `http://127.0.0.1:5173`. El archivo `Frontend/.env.example`
contiene la URL local del backend.

## Variables de entorno

### Backend

| Variable | Uso |
| --- | --- |
| `DATABASE_URL` | Conexión PostgreSQL |
| `SECRET_KEY` | Firma de tokens JWT |
| `ALGORITHM` | Algoritmo JWT; por defecto `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Duración de sesión |
| `FRONTEND_URL` | Origen permitido por CORS y URL de retorno |
| `WOMPI_PUBLIC_KEY` | Llave pública de prueba o producción |
| `WOMPI_INTEGRITY_SECRET` | Firma de integridad del checkout |
| `WOMPI_EVENTS_SECRET` | Validación de webhooks |
| `WOMPI_API_BASE_URL` | Opcional; permite usar un endpoint explícito |
| `SMTP_*` | Configuración de correo de recuperación |
| `PASSWORD_RESET_DEV_MODE` | Activa el enlace local de recuperación |
| `ADMIN_INITIAL_PASSWORD` | Contraseña inicial para bootstrap administrativo |

### Frontend

| Variable | Uso |
| --- | --- |
| `VITE_API_URL` | URL pública o local del backend |

## Wompi

1. Crea una cuenta de pruebas y obtiene las llaves públicas, de integridad y de eventos.
2. Configura las tres llaves en el backend; nunca las incluyas en el frontend.
3. Configura el webhook de Wompi en `/pagos/webhook`.
4. Usa `pub_test_...` para que el backend seleccione automáticamente el ambiente sandbox.
5. El resultado de pago se consulta desde el backend y se actualiza mediante el webhook.

## Verificación

```powershell
cd Backend
python -m unittest discover -s tests -v

cd ..\Frontend
npm run lint
npm run build
```

## Despliegue

- Repositorio:
  https://github.com/miguelangelgomez6767-a11y/latinoamericanos
- Aplicación:
  https://latinoamericanos-web.onrender.com
- API:
  https://latinoamericanos-api.onrender.com
- Swagger:
  https://latinoamericanos-api.onrender.com/docs

`render.yaml` crea el frontend y el backend. Configura las variables sensibles desde el panel de
Render; el archivo no contiene valores reales. El build del backend ejecuta el bootstrap para
crear o actualizar las tablas y cargar datos iniciales.

## Evidencias del tercer avance

- Frontend y backend separados y publicados.
- API REST documentada con Swagger.
- Flujo completo de catálogo, producto, carrito, checkout, pedido y pago.
- Estados de pago pendientes, aprobados, rechazados y cancelados.
- Gestión de pedidos con filtros, búsqueda, actualización y reporte de ventas.
- Chatbot disponible en todas las páginas.
- Modelo entidad-relación actualizado en `docs/modelo-entidad-relacion.md`.
- Variables de entorno documentadas sin secretos.
- Pruebas automatizadas del backend y validaciones de lint/build del frontend.
