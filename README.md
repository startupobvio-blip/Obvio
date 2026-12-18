# Obvio!

App web instalable (PWA), en español e inglés, para que **propietarios e inquilinos en Colombia lleven el control de los pagos de arriendo**. El propietario registra sus inmuebles y confirma pagos; el inquilino reporta cada pago con su comprobante y recibe recordatorios. La plataforma se financia con un cobro de **US$1 al mes por inmueble**, convertido a pesos con la TRM oficial.

## Qué incluye

**Propietario**
- Inmuebles (casa, apartamento, bodega, oficina o finca) con valor de arriendo, día de pago, fotos y fechas de contrato.
- Estado de cada inmueble: al día, pendiente o en mora.
- Confirmación de pagos reportados por el inquilino, con comprobante.
- Invitación del inquilino con código; cierre de ocupación al terminar el contrato.

**Inquilino**
- Se une al inmueble con un código de invitación.
- Reporta el pago (Bre-B o consignación) y sube el comprobante.
- Recordatorios de pago y de fin de contrato; descarga de recibos en PDF.

**Cuentas Empresariales (equipos)**
- Inmobiliarias y administradores con colaboradores, roles, invitaciones, suspensión y registro de actividad.
- Datos de empresa (NIT).

**Cobro del servicio**
- Precio en dólares convertido con la TRM oficial (datos.gov.co), cotización con vigencia, días de gracia.
- Pago por Bre-B o transferencia; el administrador confirma y adjunta la factura, o concede meses de cortesía.

**Administración**
- Panel con propietarios, cobros y estados, control de la TRM y eliminación de cuentas.

## Tecnología

| Capa | Tecnología |
|---|---|
| Frontend | HTML + JavaScript plano, sin framework ni paso de compilación |
| PWA | `manifest.json`, `sw.js` (caché y notificaciones push) |
| Librerías | `supabase-js`, `jsPDF` y `JSZip`, alojadas en `app/vendor/` |
| Backend | Supabase: Postgres con RLS, Auth, Storage y Realtime |
| Lógica de negocio | Funciones SQL `security definer` y tareas `pg_cron` |
| Funciones de servidor | Supabase Edge Functions (Deno) |
| Notificaciones | Web Push (VAPID) y avisos dentro de la app |

## Estructura del repositorio

```
app/                      Frontend (se publica como sitio estático)
  index.html
  app.js                  Toda la lógica de la interfaz
  tema.js
  sw.js                   Service worker
  manifest.json
  politica.html           Política de tratamiento de datos
  icon-*.png, icon.svg
  vendor/                 Librerías externas (ver vendor/LEEME.txt)
db/
  obvio_base_de_datos_completa.sql   Esquema completo (etapas 1 a 16)
  primeros_pasos_cuenta_nueva.sql    Configuración inicial de un proyecto nuevo
  migrations/                        Cambios posteriores, numerados
    001_lote1_seguridad.sql
  notificar.ts            Edge Function: push, avisos y recordatorios
  trm.ts                  Edge Function: descarga la TRM
  cuentas.ts              Edge Function: eliminación de cuentas
docs/
  auditoria.md            Hallazgos y plan de cambios
```

## Puesta en marcha (proyecto nuevo)

### 1. Supabase
1. Crea un proyecto en Supabase.
2. En **SQL Editor** ejecuta, en este orden:
   1. `db/obvio_base_de_datos_completa.sql`
   2. `db/migrations/001_lote1_seguridad.sql` (y las migraciones siguientes, en orden numérico)
3. Antes de ejecutar el esquema, reemplaza los marcadores `TU_REF_PROYECTO` y `TU_WEBHOOK_SECRET` por los valores de tu proyecto.

### 2. Funciones de servidor
Despliega `notificar`, `trm` y `cuentas` como Edge Functions.

- `notificar` y `trm` se invocan desde la base de datos y se protegen con el encabezado `x-webhook-secret`; despliégalas con la verificación de JWT desactivada.
- `cuentas` la llama el usuario autenticado; déjala con verificación de JWT.

Secretos requeridos:

| Secreto | Uso |
|---|---|
| `WEBHOOK_SECRET` | Autentica las llamadas de la base de datos (mismo valor que `TU_WEBHOOK_SECRET`) |
| `VAPID_PUBLIC`, `VAPID_PRIVATE`, `VAPID_SUBJECT` | Notificaciones push |
| `SOCRATA_APP_TOKEN` | Consulta a datos.gov.co (TRM) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Los provee Supabase |

`VAPID_PUBLIC` también debe coincidir con la clave pública que usa `app/app.js`.

### 3. Tareas programadas (`pg_cron`, horas en UTC)
El esquema las crea automáticamente:

- Recordatorios de pago y de contrato: 13:00 (8:00 a. m. Colombia)
- Mantenimiento y vencimientos: 13:10
- Aviso de cobros: 13:20
- Descarga de la TRM: 12:00 y 23:30

### 4. Frontend
En `app/app.js` configura la URL del proyecto y la clave **publicable** de Supabase. Publica la carpeta `app/` en cualquier hosting estático (por ejemplo GitHub Pages) y **sube la versión de caché en `sw.js`** en cada despliegue.

### 5. Primer administrador
1. Regístrate en la app con el correo del administrador.
2. Ejecuta `db/primeros_pasos_cuenta_nueva.sql` (promueve al administrador y configura la llave Bre-B y el WhatsApp).

## Seguridad

- **RLS** activo en todas las tablas; el cobro y los cambios sensibles pasan solo por funciones `security definer`.
- **Política de seguridad de contenido (CSP)** estricta y librerías externas alojadas localmente.
- Buckets privados con URLs firmadas y límites de tamaño y tipo de archivo.
- Solo la clave **publicable** de Supabase va en el navegador. La `service_role`, `WEBHOOK_SECRET` y `VAPID_PRIVATE` **nunca** se suben al repositorio.
- Las contraseñas y claves reales no deben aparecer en commits; usa los secretos de Supabase.

## Flujo de trabajo

- Los cambios de base de datos van como **migraciones numeradas e idempotentes** en `db/migrations/`. No se edita el esquema base para cambios nuevos.
- Un commit por lote de cambios, con mensajes del estilo `Lote 1: seguridad en base de datos`.
- Antes de ejecutar una migración en producción: respaldo y prueba en un proyecto de pruebas.
- Plan de trabajo actual en `docs/auditoria.md`.

## Pendientes conocidos
- Recuperación de contraseña en la interfaz.
- Paginación de consultas (límite de 1000 filas en Supabase).
- Reaceptación de la política de datos cuando cambie de versión.
- Completar los marcadores `[CORREO DE CONTACTO]` y `[CIUDAD, COLOMBIA]` en `politica.html` y revisarla con un abogado.
- Actualizar `supabase-js` y `jsPDF`.

## Licencia

todos los derechos reservados.
