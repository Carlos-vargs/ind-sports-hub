# Sistema Deportivo IND

## Instalación local

Requisitos: PHP 8.4.1 o superior con soporte para PostgreSQL (`pdo_pgsql`), Composer 2, Node.js (versión en `.nvmrc`), pnpm y PostgreSQL.

Desde el directorio del proyecto, ejecuta los comandos de PHP y Composer dentro del workspace si utilizas Laradock.

```bash
cp .env.example .env
composer install
pnpm install --frozen-lockfile
```

Crea una base de datos vacía en PostgreSQL. En `.env`, ajusta `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` y `DB_PASSWORD` según tu entorno. Configura `APP_URL=http://localhost:8000` para usar el servidor local de Artisan.

```bash
php artisan key:generate
php artisan migrate
php artisan storage:link
pnpm build
php artisan serve --host=0.0.0.0
```

Abre [http://localhost:8000](http://localhost:8000). Si usas Laradock, necesitas exponer el puerto 8000 del workspace o acceder por el dominio configurado en su servidor web.

Para probar la aplicación con datos de demostración en un entorno local, ejecuta `php artisan db:seed` e inicia sesión con `demo@ind-sports-hub.test` y la contraseña `demo-password`.
