# Latinoamericanos

Aplicación de restaurante con catálogo React/Vite y API FastAPI/PostgreSQL. Incluye registro e inicio de sesión, gestión de platos y pedidos, checkout, integración opcional de pagos Wompi, servicios cotizables y un asistente de preguntas frecuentes.

El dominio incluye usuarios y roles con permisos, catálogo de platos, servicios gastronómicos,
solicitudes de cotización, pedidos, detalles de entrega, pagos y mensajes de contacto. Las
solicitudes de servicio quedan asociadas al usuario autenticado y el historial permite consultar
su estado de atención.

La estructura de datos y sus relaciones están documentadas en
[docs/modelo-entidad-relacion.md](docs/modelo-entidad-relacion.md).

## Despliegue en Render

- Aplicación web: https://latinoamericanos-web.onrender.com
- API: https://latinoamericanos-api.onrender.com
- Documentación Swagger: https://latinoamericanos-api.onrender.com/docs
- Repositorio: https://github.com/miguelangelgomez6767-a11y/latinoamericanos

El despliegue usa el archivo `render.yaml` para crear el sitio estático y el servicio
FastAPI. El backend ejecuta `app.db.bootstrap` durante el primer despliegue para crear
las tablas, aplicar los valores por defecto y cargar los datos iniciales. La conexión
PostgreSQL se configura mediante `DATABASE_URL`; no se incluyen credenciales en el
repositorio.

Para habilitar el panel administrativo en un entorno nuevo, configura
`ADMIN_INITIAL_PASSWORD` con una contraseña segura. El bootstrap actualiza la cuenta
`admin@latinoamericanos.com` sin guardar esa contraseña en el repositorio. Cambia la
contraseña después del primer acceso.

## Requisitos

- Node.js compatible con Vite 8
- Python 3.10 o superior
- PostgreSQL

## Configuración local

1. Crea una base de datos PostgreSQL llamada `latinoamericanos_db` y ejecuta `Backend/database.sql`.
2. Desde `Backend`, copia `.env.example` como `.env` y configura `DATABASE_URL` y un `SECRET_KEY aleatorio y privado`.
3. En PowerShell:

   ```powershell
   cd Backend
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

4. En otra terminal, desde `Frontend`:

   ```powershell
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

La aplicación local queda en `http://localhost:5173` y la documentación de la API en `http://127.0.0.1:8000/docs`. Si utilizas otros puertos o dominios, configura `VITE_API_URL` y `FRONTEND_URL` para que coincidan.

## Pagos de prueba con Wompi

Los pedidos se pueden crear sin credenciales de pago. Para habilitar la redirección de prueba, agrega al `.env` del backend las credenciales Sandbox obtenidas de tu cuenta Wompi:

```dotenv
WOMPI_PUBLIC_KEY=pub_test_REEMPLAZAR
WOMPI_INTEGRITY_SECRET=test_integrity_REEMPLAZAR
WOMPI_EVENTS_SECRET=test_events_REEMPLAZAR
FRONTEND_URL=http://localhost:5173
```

Configura en Wompi el webhook público `https://TU_API/pagos/webhook`; el resultado del checkout regresa a `/pago/resultado`. Nunca publiques llaves privadas ni uses credenciales de producción en pruebas. La aprobación del pedido ocurre al recibir y verificar el evento firmado de Wompi.

## Recuperación de contraseña por correo

El backend envía enlaces de restablecimiento de un solo uso, con vencimiento a los 30 minutos. Para activarlo, configura un servidor SMTP en `Backend/.env` (por ejemplo, una cuenta de correo con contraseña de aplicación):

```dotenv
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=tu-correo@gmail.com
SMTP_PASSWORD=tu_contrasena_de_aplicacion
SMTP_FROM_EMAIL=tu-correo@gmail.com
FRONTEND_URL=http://localhost:5173
```

Reinicia el backend tras guardar la configuración. No compartas ni publiques la contraseña SMTP. Sin estas variables, el formulario informa que el servicio de correo aún no está configurado.

Para probar el flujo local sin enviar correos, define `PASSWORD_RESET_DEV_MODE=true` en `Backend/.env` y reinicia el backend. Al solicitar la recuperación desde `127.0.0.1` o `localhost`, el formulario mostrará el enlace de prueba. Este modo está limitado a solicitudes locales y no debe habilitarse en producción; vuelve a `false` para usar SMTP.

## Comprobaciones

```powershell
cd Frontend
npm run lint
npm run build
```

El backend expone Swagger para validar las rutas y requiere que PostgreSQL esté disponible al iniciar.

## Publicar el código en GitHub

Crea un repositorio vacío en tu cuenta de GitHub. Desde la carpeta raíz del proyecto, ejecuta:

```powershell
git init
git add .
git commit -m "Completa tercer avance de comercio electrónico"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

Reemplaza la URL por la de tu repositorio. El `.gitignore` excluye archivos `.env`, dependencias, compilaciones y archivos ZIP; confirma antes de publicar que no hayas añadido credenciales.

## Despliegue

Despliega `Frontend` como sitio estático, definiendo `VITE_API_URL` con la URL HTTPS de la API antes de construirlo. Despliega `Backend` como servicio ASGI con `uvicorn app.main:app --host 0.0.0.0 --port $PORT`; configura las variables del backend, un PostgreSQL administrado, `FRONTEND_URL` y CORS para los dominios reales. Añade el webhook de Wompi solo cuando la API sea accesible públicamente. No incluyas archivos `.env` en Git.

El archivo `render.yaml` prepara el Frontend estático y el Backend como servicios separados en Render. Al crear el Blueprint, proporciona `DATABASE_URL` y la URL pública final del Frontend como `FRONTEND_URL`. Antes de registrar usuarios, ejecuta una vez `Backend/database.sql` sobre esa base de datos desde la consola SQL del proveedor. Configura las llaves Sandbox de Wompi y las variables SMTP desde el panel de Render si vas a habilitar esos servicios; no las agregues al repositorio. Revisa el plan y los límites vigentes de la plataforma antes de confirmar la creación de recursos.

Las cuentas de GitHub, hosting, dominio y Wompi son del propietario del proyecto. El archivo de despliegue deja la infraestructura preparada, pero publicar y verificar una URL pública requiere acceso a esas cuentas y sus credenciales.
