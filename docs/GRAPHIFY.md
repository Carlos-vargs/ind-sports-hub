# Memoria del proyecto con Graphify

Graphify genera un mapa consultable del código, sus relaciones y la documentación
analizada. Ayuda a orientarse entre sesiones; no guarda toda la conversación ni
reemplaza el código, las pruebas o las decisiones en `docs/`.

Esta guía corresponde al ejecutable instalado en WSL, comprobado el 20 de octubre
de 2026. Consultar `graphify --help` si cambia la versión. Referencias locales:
`/mnt/c/Users/USUARIO/.codex/skills/graphify/SKILL.md` y sus `references/`.
Repositorio oficial: <https://github.com/Graphify-Labs/graphify>.

## 1. Preparar la terminal

Ejecutar en WSL desde la raíz del proyecto:

```bash
cd /home/carlos/personal/projects/ind-sports-hub
export PATH="/home/carlos/.local/share/graphify/venv/bin:$PATH"
pwd
command -v graphify
graphify --help
```

`pwd` debe mostrar `/home/carlos/personal/projects/ind-sports-hub` y el ejecutable
debe resolverse al entorno local de Graphify. Si no existe, detenerse y revisar
la instalación; esta guía no autoriza instalar ni actualizar herramientas.

Estos comandos usan Python/Graphify en el host. Los comandos PHP, Composer,
Artisan y las pruebas Laravel siguen ejecutándose exclusivamente en Laradock,
según [la guía de validación](BUILD_AND_VALIDATION.md).

## 2. Elegir el flujo y conocer el consumo

| Operación | Dónde se ejecuta | Uso de modelos |
|---|---|---|
| `/graphify .` o `/graphify . --update` | Chat con el agente | Puede consumir tokens del agente al interpretar documentos e imágenes y nombrar áreas |
| `graphify update .` | Terminal | Actualiza el código mediante extracción local; no interpreta de nuevo el contenido semántico |
| `graphify cluster-only . --no-label` | Terminal | Reagrupa el grafo y genera informe sin solicitar nombres a un modelo |
| `graphify export html` | Terminal | Exportación local del mapa existente |
| `graphify query`, `path`, `explain`, `god-nodes` | Terminal | Recorridos locales del grafo |
| `graphify extract . --code-only --no-cluster` | Terminal | Extrae código sin modelo; omite documentos e imágenes |
| `graphify extract .` o `graphify label .` | Terminal | Pueden llamar a un proveedor de IA y consumir su cuota o crédito |

Ejecutar las operaciones locales directamente en la terminal evita usar Codex
para ejecutarlas y narrar su resultado. Enviarlas al chat sí requiere tokens del
agente. El prefijo `/graphify` es una instrucción del chat; el ejecutable de la
terminal se llama `graphify`, sin `/`.

`--no-label` corresponde a `cluster-only`; no agregar esa opción a otros
subcomandos suponiendo que desactiva toda la IA. Evitar `label` y la extracción
semántica cuando el objetivo sea trabajar sin llamadas a modelos.

## 3. Revisar qué se va a analizar

- [ ] Confirmar raíz y rama con `pwd`, `git branch --show-current` y `git status --short`.
- [ ] Recordar que se analizan los archivos actuales, incluidos cambios sin commit.
- [ ] Revisar `.gitignore` y, si existe, `.graphifyignore` antes de extraer.
- [ ] Excluir `.env`, credenciales, tokens, dependencias, builds, logs, cachés y datos reales.
- [ ] Mantener excluida `entrevistas/`, como ya establece este proyecto.
- [ ] No usar `--no-gitignore` para saltarse estas exclusiones.
- [ ] Si existe un mapa valioso, hacer una copia fuera del repositorio antes de una reconstrucción.

El análisis inicial detectó 571 archivos admitidos: 470 de código, 59 documentos
y 42 imágenes; `.npmrc` fue omitido como potencialmente sensible. Es una referencia
histórica, no el tamaño esperado de futuras ejecuciones. Revisar siempre las
advertencias: las exclusiones automáticas no sustituyen la revisión del contenido.

## 4. Actualizar después de cambiar código

Desde la raíz, con el PATH del paso 1:

```bash
graphify update .
graphify cluster-only . --no-label
graphify export html
```

Ejecutar cada comando solo si el anterior terminó correctamente. `update`
actualiza el código; `cluster-only` trabaja sobre los datos ya extraídos y permite
regenerar el informe sin nombres nuevos de IA. Puede reutilizar nombres guardados.
La última exportación asegura que el HTML refleje el grafo final.

Hacerlo al terminar un bloque de trabajo, después de integrar una rama o antes
de consultar relaciones afectadas por cambios recientes. El mapa no se actualiza
por el simple hecho de crear un commit o abrir otra conversación.

Para observar cambios durante una sesión, opcionalmente:

```bash
graphify watch .
```

Detener con `Ctrl+C`. El watcher actualiza cambios de código localmente y señala
cuando hay documentos o imágenes que necesitan extracción semántica. No instalar
hooks ni modificar la configuración global para seguir esta guía.

## 5. Actualizar documentación, imágenes y decisiones

Mantener primero los archivos fuente: `ARCHITECTURE.md`, `DECISIONS.md`,
`IMPLEMENTATION_PLAN.md` y `PROGRESS.md`, además de cualquier documento afectado.
Después, comprobar los avisos de actualización:

```bash
graphify check-update .
```

El aviso `graphify-out/needs_update` puede señalar contenido semántico pendiente;
su ausencia no certifica que todo esté al día, especialmente si no se usó el
watcher. Comparar también los archivos modificados con la última extracción.

`update`, `cluster-only` y `export html` no reinterpretan los requisitos, imágenes
o razones de una decisión. Para actualizar esa parte, cuando haya cuota disponible,
pedir en el chat:

```text
/graphify . --update
```

La actualización incremental reutiliza lo que no cambió, pero puede consumir
tokens. La alternativa de terminal `graphify extract .` necesita un backend
semántico utilizable y puede generar cargos en ese proveedor; no ejecutarla como
si fuera una operación gratuita. No se requiere configurar claves nuevas para
usar la skill mediante el propio agente.

Si se pospone la parte semántica por límite de cuota, conservar el mapa existente
y tratar los documentos e imágenes afectados como pendientes. No borrar el aviso
manualmente ni describir toda la memoria como actualizada.

## 6. Crear un mapa cuando no existe

Para empezar únicamente con código y sin llamadas a modelos:

```bash
graphify extract . --code-only --no-cluster
graphify cluster-only . --no-label
graphify export html
```

La primera orden genera datos de extracción sin agrupar; las siguientes crean
las comunidades, el informe y la visualización. Este flujo no equivale a analizar
todo el significado de la documentación y los diagramas. Para el análisis completo
usar `/graphify .` en el chat cuando haya cuota.

No borrar un mapa completo para sustituirlo por uno de código. Si una escritura
es rechazada porque reduciría el grafo, revisar archivos eliminados, exclusiones
y errores antes de continuar. No añadir `--force` por rutina: permite sobrescribir
la protección y podría descartar información válida.

## 7. Consultar y comprobar la memoria

```bash
graphify god-nodes --top 10
graphify query "Athlete" --budget 1000
graphify explain "Athlete"
graphify path "Athlete" "Federation" --undirected
graphify diagnose multigraph --undirected
```

Usar nombres que existan en el grafo. Si un nombre es ambiguo, elegir el nodo
entre los candidatos que muestra la herramienta. `--budget` limita el contexto
devuelto por la consulta; no es una tarifa ni una garantía de consumo del agente.

Las respuestas locales muestran información extraída y conexiones; verificar
los archivos y líneas citados antes de cambiar el sistema. Una conexión inferida
no es una dependencia confirmada ni un requisito aprobado.

- [ ] Revisar `GRAPH_REPORT.md`: áreas, nodos centrales y advertencias.
- [ ] Abrir `graph.html` en el navegador y buscar un componente modificado conocido.
- [ ] Confirmar que aparecen sus referencias actuales y no archivos eliminados.
- [ ] Revisar el diagnóstico sin confundir problemas del grafo con fallos de la aplicación.
- [ ] Comprobar la revisión Git indicada en el informe y los cambios locales posteriores.
- [ ] Revisar por separado el estado de código y el estado semántico de documentos.

El commit indicado en el informe es una pista de procedencia: no certifica que
el árbol estuviera limpio ni que todos los documentos se hayan reinterpretado.
La agrupación por sí sola tampoco renueva la extracción.

El diagnóstico inicial informó 15 relaciones con extremos sin resolver,
17 autorreferencias y 610 relaciones agrupadas por compartir extremos en el grafo
no dirigido. La extracción estructural informó 33 archivos de código sin símbolos.
Son límites de aquella ejecución y deben contrastarse con el diagnóstico actual.
Los contadores de tokens en cero de una ejecución local no demuestran que el
análisis semántico previo no haya consumido tokens. `graphify benchmark` ofrece
estimaciones, no una medición de ahorro de la cuenta de Codex.

## 8. Archivos que se conservan y política Git

| Ruta desde la raíz | Uso |
|---|---|
| `graphify-out/graph.json` | Grafo persistente que leen las consultas |
| `graphify-out/GRAPH_REPORT.md` | Informe legible |
| `graphify-out/graph.html` | Visualización navegable |
| `graphify-out/.graphify_labels.json` | Nombres guardados, si fueron generados |
| `graphify-out/manifest.json` y `cache/` | Estado incremental y caché, según la ejecución |
| `graphify-out/diagnostics.json` | Diagnóstico guardado del análisis inicial; no se renueva automáticamente |

Conservar la carpeta completa localmente para reutilizar cachés y evitar trabajo
repetido. Los prompts, fragmentos y archivos temporales de una ejecución no son
la memoria final. No editar `graph.json`, manifiestos o cachés manualmente para
hacer desaparecer advertencias.

`/graphify-out/` está excluido de Git: contiene artefactos regenerables, cachés y
rutas locales. No usar `git add -f` para incluirlos. La guía y las decisiones
humanas sí se versionan en `docs/`. En otro equipo o clon hay que generar el mapa
o restaurar una copia local revisada; el directorio ignorado no viaja con Git.

Antes de confirmar cambios:

```bash
git status --short
git diff --check
git check-ignore graphify-out/graph.json
```

Ejecutar las validaciones de la aplicación según el cambio y
[BUILD_AND_VALIDATION.md](BUILD_AND_VALIDATION.md). Crear commits firmados solo
cuando se soliciten y no hacer push sin autorización. Tras completar los commits,
actualizar el mapa si se necesita asociarlo a la nueva revisión Git.
