# Estados de página y disponibilidad

## Uso

La disponibilidad se controla técnicamente; no existe un panel administrativo.
Todas las funcionalidades permanecen `available` por defecto. Las comprobaciones
son de Laravel: ocultar un botón no constituye el bloqueo.

En Laradock, entrar primero al proyecto:

```bash
cd /home/carlos/personal/projects/laradock
'/mnt/c/Program Files/Docker/Docker/resources/bin/docker-compose.exe' exec workspace bash
cd /var/www/ind-sports-hub
```

Los siguientes comandos PHP se ejecutan únicamente dentro de ese contenedor.

### Mantenimiento global

```bash
php artisan down --render=errors.503 --retry=60
php artisan up
```

La vista `resources/views/errors/503.blade.php` funciona también con `artisan down`
sin `--render`. No consulta sesiones ni base de datos ni carga Vite: utiliza CSS
incluido y recursos públicos locales. Respeta el tema guardado o la preferencia
del sistema. No tiene un enlace de inicio hacia el mismo sistema bloqueado.

Para visitas Inertia, una respuesta global normal fuerza una navegación GET;
si Laravel ya sirve el HTML previamente renderizado, `MaintenanceRedirect`
reconoce exclusivamente su marcador `ind-maintenance` y recarga la página actual.
Nunca vuelve a enviar el POST fallido. El renderizado previo de Laravel ocurre
antes de iniciar la aplicación; en ese modo las respuestas siguen el contrato
nativo de Laravel y no pueden personalizarse desde el manejador de excepciones.

No hay exclusión automática por rol. `artisan up` permite recuperar el sistema
sin necesitar entrar a una pantalla administrativa.

### Mantenimiento parcial y deshabilitación

Configurar estas variables en el entorno de despliegue (no versionar `.env`):

| Variable | Predeterminado | Efecto |
| --- | --- | --- |
| `CALENDAR_STATE` | `available` | Calendario y todas las rutas `competitions.*`, incluidas escrituras y documentos, y las exportaciones del calendario |
| `CALENDAR_MESSAGE` | Sin mensaje personalizado | Descripción del estado del módulo |
| `CALENDAR_EXPORTS_STATE` | `available` | Solo exportaciones Excel/PDF del calendario y su bloque en el listado |
| `CALENDAR_EXPORTS_MESSAGE` | Sin mensaje personalizado | Descripción del estado de exportaciones |

Estados admitidos: `available`, `maintenance` (503) y `disabled` (403).
Una configuración desconocida es un error de configuración; no habilita el acceso
silenciosamente. Un módulo bloqueado prevalece sobre sus exportaciones.

Ejemplo: `CALENDAR_STATE=available` y `CALENDAR_EXPORTS_STATE=maintenance`
mantienen el calendario operativo y sustituyen sus controles de descarga por un
estado informativo. Acceder directamente a las descargas también devuelve 503.
El bloqueo es global para esa funcionalidad, no por federación.

Después de modificar el entorno, actualizar la caché de configuración según el
procedimiento del despliegue:

```bash
php artisan config:cache
```

En desarrollo sin caché puede utilizarse `php artisan config:clear`. Para recuperar
una funcionalidad, restablecer `available` y actualizar esa caché. No se cambian
registros de negocio ni se requieren migraciones.

### Permisos y errores

Las rutas conservan autenticación, alcance federativo y permisos específicos.
La autorización de acción se comprueba antes de disponibilidad, incluidos
permisos distintos para gastos, documentos y conciliación. Los anexos financieros
del calendario exigen su permiso incluso durante mantenimiento.

`StatusResponse` personaliza 404 y 403 para HTML/Inertia, sin exponer detalles de
excepciones. Conserva JSON para solicitudes JSON/API. Los cambios de disponibilidad
reemplazan también recargas parciales de Inertia. La navegación autenticada se
conserva; visitantes sin sesión reciben una presentación independiente.

### Sin conexión

`OfflineGuard` escucha `offline`/`online`, impide nuevas visitas Inertia cuando el
navegador está desconectado y muestra un diálogo modal accesible. La página queda
montada: conserva campos y archivos seleccionados en memoria. Reintentar consulta
`GET /connection-check`, sin caché, sesión ni consultas de negocio, con espera
máxima de cinco segundos. La recuperación restaura el foco y no reenvía cambios.

Cualquier respuesta HTTP demuestra conectividad, incluido un 503: mantenimiento
o errores del servidor no equivalen a ausencia de internet. No hay cola de
escrituras, service worker ni persistencia de formularios al recargar o cerrar la
pestaña. La detección depende de los eventos de conectividad del navegador; no es
un monitor continuo de disponibilidad del servidor.

## Reutilización

`StatusState` admite `variant`, `title`, `description`, `actions` y `presentation`
(`page` o `block`). Variantes: `not-found`, `maintenance`, `disabled`, `forbidden`
y `offline`. Usa textos españoles y tokens del tema. Mantenimiento reutiliza el
[SVG de Shadcn Dashboard](https://demos.shadcndashboard.dev/images/backgrounds/maintenance.svg)
con una copia local a 200 px en páginas y 144 px en bloques. Bloqueo utiliza su
[SVG compacto](https://demos.shadcndashboard.dev/images/backgrounds/404.svg)
a 160 × 58 px. Desconexión utiliza `WifiOff` de Lucide a 16 px dentro de un
recuadro de 32 px. La ilustración original de la página 404 se conserva. `Availability` es el contrato TypeScript para estados del backend.

Para agregar una funcionalidad:

1. Definir su identificador en `config/availability.php` con estado y mensaje.
2. Agregar `EnsureFeatureAvailable::class.':identificador'` a sus rutas, después
   de autenticación y autorización. Incluir escrituras y descargas, no solo GET.
3. Para una jerarquía, pasar primero el padre: `:modulo,bloque`.
4. Compartir `FeatureAvailability::state('identificador')` solo en las páginas que
   lo necesitan y sustituir el bloque con `StatusState` cuando no esté disponible.
5. Mantener los destinos de las acciones fuera del ámbito bloqueado y agregar
   pruebas de autorización, URL directa, escrituras y recuperación.

El calendario comparte únicamente `exportAvailability` en su índice. Sus reglas
de rutas al final de `routes/web.php` deben mantenerse alineadas con los permisos
de cada acción cuando se amplíe el módulo.

## Previsualización y pruebas

Solo con `APP_ENV=local`:

- `/dev/status/not-found`
- `/dev/status/maintenance`
- `/dev/status/disabled`
- `/dev/status/forbidden`
- `/dev/status/offline`

Agregar `?presentation=block` para comprobar la variante integrada. Las vistas no
modifican la configuración ni simulan cambios de conectividad. Los assets de
Wayfinder se generan con `php artisan wayfinder:generate --with-form`; no desplegar
una caché de rutas generada con el entorno `local` en producción.

Validación backend en Laradock:

```bash
php artisan test tests/Feature/StatusPagesTest.php
php artisan test
vendor/bin/pint --dirty --format agent
export PATH=/home/laradock/.nvm/versions/node/v26.5.0/bin:$PATH
pnpm lint
pnpm build
```

`tests/Browser/status-pages.cjs` es una comprobación de navegador sin modificar
registros: usa una sesión nueva, escribe valores ficticios sin enviarlos, verifica
las vistas, 404, bloque, móvil, tema oscuro, desconexión, foco, reconexión, ausencia
de POST y tratamiento de mantenimiento pre-renderizado. Requiere `playwright-core`
y Chromium disponibles en el entorno de pruebas; no son dependencias del producto.
Ejecutar con `NODE_PATH` apuntando al directorio de módulos del runner y
`CHROMIUM_EXECUTABLE_PATH` al binario. `IND_TEST_BASE_URL` permite cambiar la URL
local y `IND_SCREENSHOT_DIR` el directorio externo de capturas.
