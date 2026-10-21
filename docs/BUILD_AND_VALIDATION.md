# Construcción y validación del proyecto

Esta guía describe los comandos que se ejecutan después de modificar el sistema.
Se utiliza pnpm para el frontend. Los comandos PHP se ejecutan siempre dentro del
workspace de Laradock, nunca directamente desde el host.

Para consultar y mantener el mapa local del código y la documentación, ver
[Memoria del proyecto con Graphify](GRAPHIFY.md). Su actualización no reemplaza
las validaciones de esta guía.

## Entrar al entorno

Desde WSL:

```bash
cd /home/carlos/personal/projects/laradock
'/mnt/c/Program Files/Docker/Docker/resources/bin/docker-compose.exe' exec workspace bash
```

Una vez dentro del contenedor:

```bash
cd /var/www/ind-sports-hub
pwd
export PATH=/home/laradock/.nvm/versions/node/v26.5.0/bin:$PATH
```

Verificar que `pwd` corresponda a `/var/www/ind-sports-hub` antes de continuar.
La exportación de PATH habilita la instalación de Node y pnpm del workspace.

## Comandos según los cambios

| Cambio | Comandos |
|---|---|
| React, TypeScript, estilos o interfaz | `pnpm lint` y `pnpm build` |
| PHP o lógica de backend | Pint y `php artisan test` |
| Rutas o contratos usados por Wayfinder | Regenerar Wayfinder antes de lint y build |
| Bloque significativo que afecta backend e interfaz | Pint, pruebas PHP, lint y build |
| Solo documentación Markdown | Revisar el contenido y ejecutar `git diff --check` desde el repositorio |

## Frontend

Dentro de `/var/www/ind-sports-hub`:

```bash
pnpm lint
pnpm build
```

- `pnpm lint` ejecuta ESLint sobre `resources/js` con `--fix`: puede modificar
  archivos para corregir formato y problemas solucionables automáticamente.
- `pnpm build` ejecuta `tsc && vite build`: comprueba TypeScript y genera los
  assets finales y el manifiesto en `public/build`.

Revisar las correcciones de lint antes de dar por terminado el cambio.
`public/build` es salida generada y no se incluye en los commits.

Para desarrollo con actualización automática de la interfaz:

```bash
pnpm dev
```

El servidor de desarrollo no reemplaza la validación de `pnpm build`.

## Backend

Dentro de `/var/www/ind-sports-hub`:

```bash
vendor/bin/pint --dirty --format agent
php artisan test
```

Pint formatea los archivos PHP modificados. Las pruebas comprueban comportamiento,
validación y permisos; utilizan SQLite en memoria según `phpunit.xml`.

Si Pint falla por la propiedad del repositorio montado (`dubious ownership`),
usar esta configuración limitada al comando:

```bash
GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=safe.directory GIT_CONFIG_VALUE_0=/var/www/ind-sports-hub vendor/bin/pint --dirty --format agent
```

## Wayfinder

Si cambian las rutas Laravel o las firmas de controladores que utiliza el
frontend, regenerar los contratos dentro del workspace:

```bash
php artisan wayfinder:generate --with-form
pnpm lint
pnpm build
```

Los contratos TypeScript de `resources/js/routes` y `resources/js/actions`
forman parte del código versionado. No editarlos manualmente para sustituir
la generación desde Laravel.

## Secuencia completa

Para un cambio que afecta PHP, rutas e interfaz, ejecutar dentro del workspace:

```bash
vendor/bin/pint --dirty --format agent
php artisan test
php artisan wayfinder:generate --with-form
pnpm lint
pnpm build
```

Revisar el resultado de cada paso antes de continuar. Si no cambiaron rutas ni
contratos, omitir la generación de Wayfinder.

Desde el repositorio en WSL, revisar los archivos resultantes:

```bash
cd /home/carlos/personal/projects/ind-sports-hub
git diff --check
git status --short
```

No ejecutar migraciones ni seeders como parte automática del build. Ejecutarlos
solo cuando el cambio requiera actualizar el esquema o cargar datos autorizados.

## Fallo conocido de pruebas

En la revisión del 8 de octubre de 2026, la suite terminó con 192 pruebas correctas
y un fallo previamente documentado en `Tests\Feature\Auth\AuthenticationTest`,
caso `users can logout`: espera redirección a `/`, pero la aplicación devuelve
`/login`. El cierre de sesión sí se comprueba. Informar este fallo si se reproduce;
no describir la suite completa como correcta mientras exista.

## Demostración de financiación de pesas

Dentro del workspace, con la importación y el evento de demostración existentes:

```bash
cd /var/www/ind-sports-hub
php artisan migrate
php artisan db:seed --class=WeightliftingDemoBudgetSeeder
```

Este seeder solo admite local/testing, resuelve el evento por procedencia y usa
un administrador existente. Si faltan referencias se detiene. Se puede repetir
sin duplicar cargos ni sobrescribir correcciones manuales. No se ejecuta desde
`DatabaseSeeder`. La asignación es simulada: NIO 50.000 originales, NIO 48.000
consumidos y NIO 2.000 disponibles. No modifica cuentas bancarias ni crea usuarios.

Para validar el flujo financiero y su integración:

```bash
php artisan test --filter='EventExpenseFundingTest|WeightliftingDemoEventSeederTest|FederationCalendarExportTest|EventParticipationTest'
```

## Calendarios: pruebas de interacción

La fixture `tests/Browser/calendars.html` usa los componentes reales con datos
ficticios, sin ruta Laravel ni acceso a registros. Solo se sirve mediante Vite.
Desde el workspace, en `/var/www/ind-sports-hub`, iniciar:

```bash
export PATH=/home/laradock/.nvm/versions/node/v26.5.0/bin:$PATH
node tests/Browser/calendars-server.mjs
```

Usa el puerto 3001 publicado por Laradock y reutiliza la configuración Vite del
proyecto. En otra terminal con `playwright-core` ya disponible, ejecutar:

```bash
node tests/Browser/calendars.cjs
```

Variables opcionales: `IND_TEST_BASE_URL` (URL completa de la fixture),
`CHROMIUM_EXECUTABLE_PATH` (Chrome instalado) e `IND_SCREENSHOT_DIR` (capturas;
predeterminado: carpeta temporal del sistema). No se instalan dependencias para
esta prueba. Detener el servidor al terminar para volver a servir el build.

Cubre las cinco configuraciones, mes/año sin recortes ni solapamiento, fechas
individuales, rangos y restricciones combinadas, extremos vacíos, errores,
foco y teclado en modal, filtros anuales, claro/oscuro, móvil/escritorio y
conservación de fechas en zonas horarias opuestas.

La fixture de calendarios proporciona explícitamente los perfiles que Laravel
calcula para el 18 de octubre de 2026. Las pruebas comprueban 2016–2026 para
años históricos, 1946–hoy para nacimiento y 2016–2028 para planificación,
incluidos días adyacentes no seleccionables y valores legados que se muestran
sin ampliar los selectores. `DateLimitsTest` valida las mismas ventanas en el
servidor y su cambio automático al congelar el reloj en el año siguiente.

## Período del listado de competencias

Con el servidor de fixtures de calendarios en ejecución, comprobar la página
Inertia real con datos ficticios mediante:

```bash
node tests/Browser/competition-calendar.cjs
```

Usa `playwright-core` y Chrome ya disponibles. `IND_TEST_ORIGIN` permite cambiar
`http://localhost:3001`; `CHROMIUM_EXECUTABLE_PATH` selecciona Chrome y
`IND_SCREENSHOT_DIR` cambia la carpeta temporal de capturas. La página de prueba
es `tests/Browser/competition-calendar.html` y no requiere sesión ni acceso a
registros. El test intercepta las respuestas Inertia para verificar rangos,
consulta, enlaces de exportación, conservación de anexos, paginación y errores.

Las pruebas PHP de `CompetitionCalendarRangeTest` comprueban el comportamiento
real del servidor y la igualdad del período y filas en listado, Excel y PDF.


## Revisión para commits firmados — 2026-10-18

Se ejecutó nuevamente dentro de `/var/www/ind-sports-hub` en Laradock:

- `php artisan test`: 301 pruebas correctas, 1 falla preexistente, 3652 aserciones.
- `vendor/bin/pint --test --format agent` con la lista explícita del PHP modificado
  y nuevo: correcto, sin reformatear otros archivos.
- `pnpm exec eslint resources/js --ext .js,.jsx,.ts,.tsx --ignore-path .gitignore`:
  correcto, sin `--fix`.
- `pnpm build` (`tsc && vite build`): correcto.
- `git diff --check`: correcto en el host.

La falla conocida continúa en `tests/Feature/Auth/AuthenticationTest.php:49`: el
logout espera `/` y recibe `/login`. El controlador y esa prueba permanecen
sin cambios. La división de commits modifica únicamente el índice Git, sin
modificar el código validado. No se ejecutaron migraciones ni seeders en esta
revisión.


## Formulario de atletas y traslados — 2026-10-19

En el workspace Laradock y dentro de `/var/www/ind-sports-hub`:

- `php artisan test`: 322 correctas, 1 falla preexistente, 3813 aserciones.
- `php artisan test tests/Feature/AthleteTransferTest.php`: 6 correctas,
  54 aserciones, tras ajustar las etiquetas de validación del modal.
- `vendor/bin/pint --format agent` limitado a los archivos PHP del cambio: correcto.
- ESLint de `resources/js` sin `--fix`: correcto.
- `pnpm build` (`tsc && vite build`): correcto.
- Migración de identificación y transferencias aplicada localmente mediante su
  `--path`, sin ejecutar otras migraciones pendientes ni seeders.

La falla de logout espera `/` y recibe `/login`, sin cambios en autenticación.

Prueba de interacción reproducible: levantar `tests/Browser/calendars-server.mjs`
y ejecutar `tests/Browser/athlete-form.cjs` con el Chrome y Playwright disponibles
en el entorno. `IND_TEST_ORIGIN` permite configurar el servidor (por defecto
`http://localhost:3001`), `CHROMIUM_EXECUTABLE_PATH` selecciona Chrome y
`IND_SCREENSHOT_DIR` cambia la ubicación de capturas, fuera del repositorio.
La fixture reutiliza las páginas Create/Edit con datos ficticios; intercepta
el POST de traslado y no modifica la base de datos. Se comprobaron dos tamaños,
temas claro/oscuro, dos zonas horarias, edad, documentos, borrador y teclado.

## Revisión para commits firmados — 2026-10-20

Se repitieron las comprobaciones sobre el árbol completo antes de organizar los
commits de esquema, backend, interfaz y documentación:

- `vendor/bin/pint --dirty --format agent`: correcto en Laradock, con
  `safe.directory` limitado al comando por el montaje del repositorio.
- `php artisan test`: 322 correctas, 1 falla preexistente, 3813 aserciones.
- `pnpm lint` y `pnpm build`: correctos dentro del workspace.
- `tests/Browser/athlete-form.cjs`: correcto con Chrome y Playwright ya disponibles,
  en escritorio claro/Guatemala y móvil oscuro/Auckland. Las capturas quedan en
  la carpeta temporal; la fixture no modifica registros de la aplicación.
- `git diff --check`: correcto desde WSL.

La falla conocida sigue en `AuthenticationTest.php:49`: espera `/` al cerrar sesión
y recibe `/login`. No se modificó autenticación ni se ejecutaron migraciones o
seeders sobre la base de la aplicación durante esta revisión. El servidor de
fixtures se detuvo después de las pruebas.
