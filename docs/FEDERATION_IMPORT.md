# Carga privada de federaciones 2026

Ejecutar PHP exclusivamente en `/var/www/ind-sports-hub` dentro del workspace
Laradock. Los documentos de `entrevistas/` y los datos de `storage/app/private/`
son privados e ignorados por Git. No copiar estos documentos a fixtures públicas.

```bash
php artisan migrate
php artisan db:seed --class=EventPermissionSeeder
php artisan federations:import-2026 --dry-run
php artisan db:seed --class=Federations2026Seeder
php artisan federations:import-2026
```

El JSON predeterminado es `storage/app/private/federations-2026/dataset.json`.
Para validar otro conjunto: `federations:import-2026 --path=/ruta/privada.json
--dry-run`. La simulación no persiste datos. El comando devuelve cantidades por
etapa e incidencias; conflictos pendientes producen código de salida 1. Una
excepción revierte toda la escritura. El seeder no se ejecuta con el demo.

El documento incluye `source`, `year: 2026`, `issues` y etapas `federations`,
`categories`, `modalities`, `athletes`, `seasons`, `teams`, `memberships`,
`competitions`, `performances`, `expenses`. Cada fila contiene `key` estable,
`data` y `provenance` (archivo, hoja/fila o sección). Las relaciones usan claves
referenciadas, no nombres. El importador rechaza campos y vínculos ajenos.

Una fila ya importada con la misma huella se omite, aun si fue editada manualmente.
Una fuente modificada o un destino eliminado requieren conciliación explícita.
No borrar la procedencia para forzar una actualización. Los atletas que coinciden
por identidad o nombre quedan pendientes; nunca se fusionan automáticamente.

La normalización local está en el directorio privado junto a `incidencias.json`,
`preview.json`, `import-report.txt` y `reimport.json`. Conserva los operadores de
peso, fechas contradictorias y edades declaradas. PDF de pesas es la fuente de
expedientes; sus calendarios se concilian con Word como 2026. Las dos actividades
de Rivas comparten 23–24 mayo. La fecha «18-jul» bajo junio permanece desconocida.

Carga ejecutada: 183 registros, cero conflictos de inserción. Segunda ejecución:
0 creados, 183 omitidos, 0 pendientes. Las 27 incidencias documentales no son
conflictos de inserción. Copa Kime: nueve gastos ejecutados NIO 92.300. No hay
resultados estructurados importados sin prueba inequívoca; once declaraciones
quedan disponibles para posterior conciliación desde el evento.

