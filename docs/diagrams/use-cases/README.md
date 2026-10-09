# Láminas UML de casos de uso en Mermaid

Hay 19 fuentes `.mmd` y 38 imágenes: un resumen y tres láminas por cada uno de los seis perfiles. Los SVG/PNG son recursos documentales intencionales, no artefactos del build de la aplicación. La matriz está en [Casos de uso y accesos](../../CASOS_DE_USO_Y_ACCESOS.md).

## Fuentes y renderizado

- `.mmd`: actores con `icon: "ind:actor-uml"`, un óvalo por UC y asociaciones `---`. No hay flechas ni enlaces invisibles de composición.
- `actor-icon.json`: paquete Iconify local `ind`; figura humana UML con círculo y líneas. El visor debe registrarlo antes de renderizar Mermaid.
- `manifest.json`: versión fija de Mermaid, orden, títulos, orientación y notas de cada lámina.
- `render.cjs`: renderiza Mermaid, normaliza las elipses y textos como SVG puro, coloca los actores fuera del sistema y distribuye los casos sin superposición. Las asociaciones de la imagen se reconstruyen exclusivamente desde las asociaciones explícitas de la fuente; no hay relaciones añadidas.
- `.svg`: página A4 vectorial autocontenida; texto Arial y figura integrada, sin fuentes, scripts, imágenes o iconos externos. No necesita soporte Mermaid para abrirla.
- `.png`: rasterización de la misma página a 300 ppp, alrededor de 2480 × 3508 píxeles en vertical y dimensiones inversas en horizontal. Se incluye resolución física de 300 ppp en el bloque PNG `pHYs` para conservar el tamaño al insertarlo en documentos.

Mermaid es la fuente semántica editable. La composición de las exportaciones se ajusta para impresión: el resumen dispone tres actores a cada lado y nueve casos al centro; cada lámina por perfil ordena sus casos en una columna. El renderizado directo en otros visores puede distribuir las figuras de otra manera. La notación interna de estadio de Mermaid se exporta como una elipse real; las condiciones quedan en las notas, no en flechas de inclusión/extensión.

## Regeneración

Requiere Node.js, Playwright y Chromium disponibles en un entorno de herramientas. No requiere PHP, acceso a la base de datos ni dependencias nuevas de la aplicación. La descarga inicial del módulo Mermaid fijado en el manifiesto necesita conexión; las imágenes resultantes se comprueban sin conexión.

Desde la raíz del proyecto, con Playwright instalado en el entorno de herramientas:

```bash
node docs/diagrams/use-cases/render.cjs \
  --playwright-module /ruta/al/entorno/node_modules/playwright
```

El parámetro `--playwright-module` es opcional si Node resuelve `playwright` normalmente. Se puede seleccionar un navegador ya instalado mediante `--browser-channel msedge`; de lo contrario se utiliza Chromium de Playwright. En Windows, utilizar rutas de Windows o la ruta UNC de WSL accesible desde ese Node. No agregar dependencias al `package.json` de la aplicación para ejecutar este generador.

El script sobrescribe las 19 parejas SVG/PNG. Comprueba actores fuera del sistema, ausencia de flechas, contenido SVG portable y tamaño de texto mínimo de 9 pt al imprimir en A4. Rasteriza los SVG con la red deshabilitada. Los títulos y notas provienen del manifiesto; los casos y asociaciones provienen de cada `.mmd`.

## Mantenimiento y revisión

1. Contrastar los cambios de acceso con `RoleCatalog`, rutas y autorizaciones backend.
2. Actualizar la matriz UC y las fuentes afectadas; conservar códigos y no atribuir permisos nuevos.
3. Actualizar notas del manifiesto si cambian condiciones.
4. Regenerar imágenes y revisar textos, márgenes, conexiones y que cada caso aparezca una sola vez por perfil.
5. Comprobar que las asociaciones de cada lámina coincidan con la matriz y que las imágenes se abran sin conexión.

La primera validación de siete diagramas fue sustituida por estas 19 láminas el 9 de octubre de 2026. No se modifican permisos, datos o usuarios al regenerarlas.
