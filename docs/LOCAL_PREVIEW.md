# Compartir el entorno local de pruebas

Cloudflared está instalado para el usuario de WSL en
`/home/carlos/.local/bin/cloudflared`. Se descargó la versión 2026.10.7 del
repositorio oficial y se verificó su SHA-256 contra el digest de la publicación.

La utilidad local `/home/carlos/.local/bin/ind-sports-preview` controla el túnel.
No es un servicio de inicio automático ni una dependencia de la aplicación.

## Consultar, iniciar y detener

Desde WSL:

```bash
~/.local/bin/ind-sports-preview status
~/.local/bin/ind-sports-preview start
~/.local/bin/ind-sports-preview stop
```

Desde PowerShell se puede ejecutar el mismo comando mediante WSL:

```powershell
wsl -d Ubuntu-22.04 -- /home/carlos/.local/bin/ind-sports-preview status
```

`start` imprime el enlace público terminado en `/competitions`. Si el túnel ya
está activo, devuelve su enlace actual. Cada reinicio crea un hostname nuevo:
se debe volver a compartir el enlace. Mantener el equipo, WSL y Docker activos.
`stop` detiene cloudflared y restaura la configuración local anterior; no apaga
Docker ni elimina la cuenta de pruebas.

## Configuración de esta máquina

El túnel conecta con Nginx en `http://127.0.0.1:80`, conservando el Host público.
El vhost de Laradock acepta el dominio `.test` y el hostname exacto asignado por
Cloudflare, usando una expresión anclada para evitar cambiar el hash global de
nombres de servidor. No se abrieron puertos nuevos en el router.

La utilidad configura temporalmente APP_URL, APP_DEBUG=false, TRUSTED_PROXIES,
SESSION_DOMAIN y SESSION_SECURE_COOKIE en `.env`, valida/recarga Nginx y limpia
la caché de configuración desde el workspace de Laradock. La lista de proxies
se obtiene de los gateways de las redes del contenedor Nginx mediante Docker
Inspect al iniciar el túnel; no usa una dirección fija. Esto permite reconocer
HTTPS aunque Docker cambie la red por la que recibe las peticiones del túnel.
Si Docker cambia de red durante una sesión, detener e iniciar el túnel para
actualizar la lista.

Laravel obtiene la lista de `config/trustedproxy.php` durante cada petición;
por defecto está vacía. Solo confía en X-Forwarded-For y X-Forwarded-Proto de los
proxies configurados, sin aceptar X-Forwarded-Host. El Host real del vhost
selecciona el dominio correcto. Symfony aplica cookies Secure automáticamente
a las respuestas HTTPS; el sitio `.test` sigue admitiendo su acceso HTTP local.

Se usan los recursos compilados, no el servidor Vite. La utilidad rechaza el
inicio si existe `public/hot`; detener Vite y ejecutar `pnpm build` antes de
compartir cuando se haya trabajado con el servidor de desarrollo.

## Cuenta de pruebas y estado local

Se creó una cuenta con permisos deportivos de consulta/creación/actualización,
limitada a la federación ficticia TEST-PTS. No tiene acceso global, gestión de
usuarios, importación histórica ni gestión financiera. Las cuentas existentes
no se modificaron. La aplicación usa la misma base de datos local; esta cuenta
permite practicar sobre los datos ficticios de su federación.

Las credenciales están en el archivo privado:
`/home/carlos/.local/state/ind-sports-preview/credentials.txt`.
Compartirlas de forma privada con quienes vayan a probar. No guardarlas en Git.

El directorio de estado tiene permisos 0700 y los archivos de credenciales y
restauración tienen permisos 0600. Allí se conservan el PID, log, URL y respaldo
de los ajustes locales. No se incluyen en el repositorio.

Referencia: [Cloudflare Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/).
