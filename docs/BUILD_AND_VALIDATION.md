# Construcción y validación del proyecto

Esta guía describe los comandos que se ejecutan después de modificar el sistema.
Se utiliza pnpm para el frontend. Los comandos PHP se ejecutan siempre dentro del
workspace de Laradock, nunca directamente desde el host.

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
