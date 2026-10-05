# Requisitos derivados de entrevistas IND

Fecha de organización: 29 de septiembre de 2026. Fuente: los tres formatos de
`entrevistas/` y los once audios referenciados en
[TRAZABILIDAD.md](../entrevistas/TRAZABILIDAD.md). Esa fecha no acredita la fecha
de realización de las entrevistas.

La extracción se basa en transcripciones automáticas cotejadas. Los requisitos
con evidencia legible se integran conservando las salvedades de la fuente. Los
pasajes dudosos requieren confirmación con el audio/persona participante.
Los ejemplos del formulario no se consideran respuestas ni requisitos.

## Lista de ejecución

- [x] Extraer RF, RNF técnicos y pendientes con evidencia.
- [x] Inspeccionar formularios, permisos, modelos y datos existentes.
- [x] Revisar organización y Cover Image de la referencia Shadcn Dashboard.
- [x] Crear migración aditiva, relaciones, informes anuales y adjuntos privados.
- [x] Ampliar creación/edición de federaciones y atletas.
- [x] Validar persistencia, permisos, historial, reemplazos y rollback.
- [x] Ejecutar lint y build.
- [x] Comprobar visualmente desktop, móvil y modo oscuro.
- [x] Integrar el registro de calendario/competencias en la continuación solicitada.
- [x] Verificar creación, edición, documentos, permisos y consultas de calendario.
- [x] Permitir consulta de historial a lectores y localizar atletas inactivos.
- [ ] Implementar autorización institucional de cambios una vez confirmado su flujo (RF-C03).

## Requisitos funcionales

Los códigos A01–A11 y tiempos corresponden a la tabla de trazabilidad. Los
campos nuevos y adjuntos son opcionales: las fuentes no establecen una regla de
obligatoriedad. No se establecen documentos obligatorios, caducidades,
aprobaciones automáticas ni un catálogo institucional de estados documentales.

| ID | Requisito y evidencia | Integración / criterio de aceptación |
|---|---|---|
| RF-F01 | Registrar selecciones nacionales, categorías, atletas reportados, eventos nacionales/internacionales, asociaciones registradas y capacitaciones. A05 00:08–00:29. | `FederationReport` por año, contadores enteros no negativos opcionales y categorías textuales. Los atletas reportados se distinguen de los atletas efectivamente registrados en el sistema. Vacío no equivale a cero. Las cantidades de asociaciones/capacitaciones son una representación técnica provisional; sus listados detallados requieren confirmación. |
| RF-F02 | Registrar medallas, logros deportivos y rankings nacionales/internacionales. A05 00:29–00:40. | Informe anual con textos descriptivos, sin imponer una unidad o escala de ranking no indicada. Recuperable al editar el informe. |
| RF-F03 | Registrar presupuesto informado, condición olímpica, eventos internacionales y atletas de alto rendimiento con logros. A01 00:05–00:19. | `is_olympic` admite sí/no/sin registrar. Presupuesto como texto informado incluyendo su unidad, sin asumir moneda, ejercicio fiscal ni circuito contable. Cantidades incluidas en informe anual. |
| RF-F04 | Conservar documentación de personería jurídica, convalidación, registro deportivo, registros contables y parte administrativa. A02 00:05–00:21. | Cinco tipos de adjunto en creación/edición. Carga y reemplazo opcionales; descarga autenticada. No se inventa un listado de documentos administrativos específicos. |
| RF-F05 | Verificar existencia en registros deportivo y de personería jurídica. A03 00:00–00:22. | Evidencia conservada mediante adjuntos. Nombre oficial del registro, responsable y procedimiento de validación quedan pendientes; no se simula verificación oficial por subir un archivo. |
| RF-A01 | Registrar deportes practicados, logros, origen escolar, academia, departamento, edad, cédula y disponibilidad de pasaporte. A04 00:04–00:34. | Se mantienen disciplina/categoría existentes y se agregan edad registrada, departamento, cédula, academia y dos booleanos con valor desconocido. Logros se registran por año. No se inventa fecha de nacimiento ni obligación de adjuntar pasaporte. |
| RF-A02 | Registrar rankings nacional/internacional y estado activo/inactivo. A10 00:00–00:10. | Se conserva el estado actual; rankings opcionales en `AthletePerformance`. No se impone posición numérica porque las entrevistas no definen la escala. |
| RF-A03 | Registrar cédula y aval federativo; registro realizado por federación o atleta con aval. A06 00:05–00:14. | Dos tipos de adjunto y cédula textual, sin crear un portal de autorregistro ni reglas de aprobación institucional no definidas. |
| RF-A04 | Conservar información histórica de rendimiento. A09 00:02–00:07. | Se preservan los rankings y logros explícitamente mencionados por año, sin inventar marcas o pruebas físicas. Puede consultar años anteriores desde la ficha individual con `athletes.view` y editarlos con `athletes.update`. |
| RF-A05 | Actualizar información de rendimiento año con año. A09 00:06–00:11. | Crear un registro para un nuevo año no sustituye los de otros años. No se agrega renovación automática ni se bloquean cambios dentro del año. |
| RF-C01 | Planificar anualmente y gestionar competencias mensualmente según calendarios/ciclos federativos. A11 00:00–00:08. | `Competition` con federación, nombre y fecha; agenda anual/mensual paginada en servidor. No se inventan ciclos federativos ni renovaciones automáticas. |
| RF-C02 | Actualizar año con año y por mandatos de federación internacional. A11 00:13–00:26. | Edición de fecha y notas del motivo/mandato informado. No se imponen otras causas oficiales de cambio ni se simula autorización institucional. |
| RF-C03 | Planificación y codirección participan; codirección autoriza cambios; intervienen otras áreas y DAF. A11 00:30–00:49. | Pendiente: solicitante, cuenta/rol aprobador y comportamiento de fechas mientras se autoriza. `competitions.update` es capacidad técnica de registro, no aprobación por codirección. Se solicitó aclaración al usuario. |
| RF-C04 | Registrar competencias nacionales, abiertos, clasificatorios y oficiales. A11 00:52–01:00. | Selección múltiple de nacional/abierto/clasificatorio/oficial porque pueden coincidir. «Propias» no se convierte en tipo definido; alcance internacional pendiente. |
| RF-C05 | Registrar resultados, público asistente, montos ejecutados y pago de árbitros. A11 01:08–01:16. | Resultados, monto ejecutado y pago de árbitros como textos informados; asistencia como entero opcional (cero distinto de desconocido). Unidades/moneda se conservan en el texto, sin contabilidad ni resultados estructurados inventados. La pregunta 7 duplicada no añade requisitos. |
| RF-C06 | Conservar fotografías y documentación de pagos gestionada por área administrativa/financiera. A11 01:21–01:38. | Adjuntos privados opcionales: fotografía JPG/PNG/WEBP y documentación de pagos PDF/JPG/PNG/WEBP; guardado/reemplazo transaccional y descarga protegida. Una versión actual por tipo; no se simulan solvencias ni transacciones financieras. |
| RF-C07 | Calendario en sistema para ver efectividad y cumplimiento, incluido administrativo. A11 01:38–01:52. | Consulta de la ejecución informada y su documentación. Indicadores/fórmulas de efectividad no definidos, no se inventan. Consultar por año, mes y federación es una decisión de UX, no una respuesta de entrevista; no se implementan notificaciones exigidas ficticiamente. |

## Requisitos no funcionales y decisiones técnicas

Las entrevistas no proporcionan SLA, tiempos de respuesta, concurrencia,
disponibilidad, retención ni límites de archivo. Los siguientes RNF provienen
**de la especificación del proyecto, de la instrucción del usuario y de
criterios técnicos de implementación**, no se atribuyen a las personas
entrevistadas.

| ID | Origen | Requisito / comprobación |
|---|---|---|
| RNF-01 | Usuario y reglas de extracción | Cada campo tiene fuente; términos dudosos se excluyen de requisitos confirmados. No se usan valores ficticios como datos de producción. |
| RNF-02 | SKILL.md §6, §10, §14 | Laravel/Inertia/React/TypeScript/Wayfinder, validación y permisos en backend. Acciones no autorizadas reciben 403; cruces de propietarios 404. |
| RNF-03 | SKILL.md §14; decisión técnica | Adjuntos privados en disco local, sin URL pública ni ruta física en props. Descarga controlada por permiso de edición del módulo (incluido competencias), coincidencia exacta del propietario y sesión; `nosniff`, `private, no-store`, descarga como attachment. No se cambia el alcance global de permisos existente ni se inventa rol institucional. |
| RNF-04 | SKILL.md §14; decisión técnica | PDF/JPG/PNG/WEBP (fotografías de competencias solo imágenes), MIME y extensión verificados por Laravel; límite técnico 10 MB por archivo. Frontend muestra error inmediato; backend vuelve a verificar. Estos formatos/límites no son reglas institucionales obtenidas de la entrevista. |
| RNF-05 | SKILL.md §15; decisión técnica | Año, timestamps y usuario responsable en informes/adjuntos. Actualización de datos e índices de archivos en una transacción; falla descarta nuevos archivos y no modifica el registro. No se presenta como auditoría completa de cada modificación. |
| RNF-06 | Usuario: formulario blog/create | Organización en tarjetas, columnas 8/4 en desktop y una columna en móvil; uploader basado en Cover Image: borde discontinuo, texto centrado, nube desplazable y ficha de nombre/tamaño/tipo. Soporta clic, arrastre, teclado, reducción de movimiento, errores y progreso. |
| RNF-07 | SKILL.md §17, §20 | Light/dark, controles etiquetados, estados desconocidos explícitos, botones deshabilitados al enviar y errores junto al campo. No se introducen cargas artificiales ni skeletons manuales. |
| RNF-08 | AGENTS.md y SKILL.md §22 | PostgreSQL local y SQLite de pruebas, migración aditiva, Pest dentro de Laradock, Pint, pnpm lint y build. Cambios previos del árbol preservados; commits firmados solo por solicitud explícita y push únicamente si se solicita. |

## Decisiones de modelado reversibles

- `Federation` conserva su información general y agrega únicamente condición
  olímpica. Los datos variables se agrupan en `FederationReport` con año de
  referencia, sin afirmar que todos los indicadores tienen un ciclo oficial
  anual. Esta es una decisión técnica para identificar el período y no mezclar
  cantidades de diferentes años; no es un nuevo requerimiento institucional.
- `Athlete` conserva nombres, federación, disciplina, categoría y estado; añade
  los datos de identificación/procedencia explícitos. La edad es declarada,
  acompañada del timestamp del registro, y no se calcula a partir de una fecha
  de nacimiento desconocida. Actualmente hay una disciplina por atleta; la
  cardinalidad de múltiples disciplinas no fue definida y queda pendiente.
- `AthletePerformance` conserva registros individuales de rankings/logros con
  año informado; permite varios registros del mismo año por la solicitud del
  usuario del 30 de septiembre de 2026. No se agrega una
  estructura de marcas, resultados específicos, pruebas o mediciones no
  definidas en las respuestas.
- `SportsDocument` conserva una versión actual por propietario/tipo, con nombre
  original, MIME, tamaño y responsable; reemplazo elimina el archivo previo
  después de persistir el nuevo. No ofrece eliminación definitiva de
  expedientes ni se declara historial de versiones documentales.
- Se reutilizan permisos de actualización para documentos de identificación y
  legales: el permiso de consulta general no habilita sus descargas. La
  granularidad institucional de responsables documentales queda pendiente.
- Los nuevos campos son `nullable`, sin rellenar booleanos desconocidos con
  falso ni cantidades desconocidas con cero. Registrar un ranking/logro o un
  contador requiere indicar el año para asociar su período.
- Las reglas de longitud (100/255/5000 caracteres), rango técnico de año
  (1900–2100), edad (0–130) y enteros no negativos son validación técnica,
  ajustable; no se atribuyen a la entrevista.

## Pendientes de confirmación

1. «Federal»: denominación/significado.
2. «Ejecución mensual» y «solvencia»: qué dato, unidad, documentos y responsable.
3. Nombre oficial de registros, validación/vigencia de documentos y responsables.
4. Documento médico exacto, controles de salud/antidopaje, obligatoriedad,
   periodicidad dos/cuatro años y alcance autorizado: **no implementados**.
5. Escalas/unidades de ranking; múltiples deportes por atleta y reglas de
   actualización de edad declarada.
6. Alcance internacional del calendario, tipo «propias», funciones concretas,
   métricas de efectividad, monedas/montos y aprobación por codirección.
7. Formatos, límites, obligatoriedad y conservación documental institucional:
   se aplicaron decisiones técnicas provisionales explícitas.
8. Autorización de cambios por codirección (RF-C03): no implementada mientras
   se confirma quién solicita/aprueba y qué sucede con el calendario publicado.
   El módulo actual registra planificación y ejecución con permisos técnicos.

## Referencia visual

- [Formulario solicitado](https://demos.shadcndashboard.dev/apps/blog/create).
- [Organización del formulario](https://github.com/shadcndashboard/shadcndashboard/blob/main/src/views/apps/blog/create/index.tsx).
- [Tarjeta Cover Image](https://github.com/shadcndashboard/shadcndashboard/blob/main/src/components/apps/blog/blogadd/medias.tsx).
- [Estilo de carga](https://github.com/shadcndashboard/shadcndashboard/blob/main/src/components/animated-components/file-uploadmotion.tsx).

Se adaptan los estilos con componentes existentes y transiciones CSS, sin
importar React Router, framer-motion ni react-dropzone. El contenido real de
adjuntos se guarda mediante Laravel, con rutas Inertia y Wayfinder.

## Integración de calendario/competencias

La continuación de implementación incorpora la tercera entrevista. `Competition`
se relaciona con `Federation` y reutiliza `SportsDocument`. Nombre, federación y
fecha son el mínimo técnico requerido para identificar y ubicar el registro;
no se presentan como una política institucional de campos obligatorios. Los
tipos pueden coincidir; ejecución desconocida permanece vacía. No se equipara
`FederationActivity` (actividad genérica existente) con una competencia: no se
transforman datos anteriores ni se modifican sus métricas.

Los permisos técnicos globales `competitions.view/create/update` siguen el
catálogo administrable existente; no son nuevos roles del IND ni se declara
que una asignación federativa sea un permiso de acceso. Los adjuntos requieren
actualización del módulo. Hay registro de última modificación y responsable,
sin afirmar un historial completo de revisiones ni aprobación institucional.

Validación: 40 pruebas de módulos deportivos y roles, 402 aserciones; lint,
build y Pint. Suite completa: 77 aprobadas, un fallo previo de redirección de
logout. Navegador verificó creación con fotografía, edición con documento de
pagos, consulta mensual tras reprogramación, escritorio/móvil/modo oscuro.
Los registros ficticios temporales y sus adjuntos fueron eliminados.

## Auditoría de consulta de atletas

El registro anual ya se guardaba, pero su consulta exigía acceso a edición.
La ficha individual ahora permite leer información deportiva y el historial
con `athletes.view`. La cédula textual y los adjuntos permanecen restringidos
a `athletes.update`; no se envían a lectores en props. El directorio paginado
permite localizar atletas inactivos que no aparecen en las tarjetas de activos
de la federación. Búsqueda/filtros son decisiones de navegación técnica; no se
atribuyen a las respuestas.

Evidencia: `AthleteProfileTest` cubre permisos, datos omitidos, historial,
isolamiento del propietario y directorio paginado. Se comprobó además la
navegación en navegador con dos registros anuales ficticios temporales.
La suite relevante actual pasa 45 pruebas (515 aserciones); suite completa
82 aprobadas y un fallo previo de logout. La integración no se declara cerrada
para la aprobación oficial de calendario ni la verificación institucional de
registros: sus procedimientos requieren confirmación (RF-C03/RF-F05).

## Ajuste solicitado por el usuario — 30 de septiembre de 2026

La creación de atletas no muestra rendimiento ni historial anual. En edición,
el historial aparece antes del formulario y un modal registra o modifica un
logro/ranking de forma independiente. Guardar actualiza el historial en esa
pantalla; un nuevo registro no reemplaza los anteriores del mismo año. Este
ajuste procede de la solicitud del usuario, no de una respuesta de entrevista.
El año se informa explícitamente y se exige al menos un logro o ranking; los
datos desconocidos siguen siendo nulos. No se añadieron registros reales.


## Corrección solicitada por el usuario — 2026-10-04

RF-C05: los campos editables monto ejecutado y pago de árbitros ahora admiten únicamente importes decimales no negativos de hasta dos decimales. Esta solicitud sustituye la entrada textual anterior; los textos históricos se conservan sin convertir ni inventar moneda. Asignaciones admiten cuentas configuradas NIO/USD y toman la moneda de la cuenta. Los acumulados anuales no mezclan monedas.
