# Colores de estados de interfaz

Los elementos que representan estados deben usar una correspondencia semántica
constante: amarillo para pendientes, rojo para problemas o cierres negativos y
verde para confirmaciones. Esta regla guía todas las interfaces nuevas. Su
aplicación actual comprende Gastos, solicitudes y asignaciones presupuestarias,
incluidos listados, detalles e historial, y el listado y detalle de actividades.

## Paleta pastel compartida

Usar el componente local `Badge` con las variantes `warning`, `danger` y
`success`. Los nombres siguientes son los tokens exactos de Tailwind usados
por el componente; no duplicar colores particulares en cada pantalla.
La variante `info` se reserva para información, sin expresar estados.

| Variante | Significado | Fondo claro | Borde claro/oscuro | Texto claro | Fondo oscuro | Texto oscuro |
|---|---|---|---|---|---|---|
| `warning` | Pendiente de acción | `amber-100` | `amber-300` | `amber-900` | `amber-200` | `amber-950` |
| `danger` | Problema o cierre negativo | `red-100` | `red-300` | `red-900` | `red-200` | `red-950` |
| `success` | Confirmado | `emerald-100` | `emerald-300` | `emerald-900` | `emerald-200` | `emerald-950` |
| `info` | Información, sin estado | `blue-100` | `blue-300` | `blue-900` | `blue-200` | `blue-950` |

Los fondos son pastel visibles y sólidos, con texto oscuro contrastante en
ambos temas. No bajar la opacidad de toda la etiqueta ni usar gris para un
estado pendiente, rojo para pendientes o verde para información sin confirmar.

## Correspondencia financiera

| Elemento | Estado | Variante |
|---|---|---|
| Solicitud | Pendiente de revisión IND | `warning` |
| Solicitud | Aprobada | `success` |
| Solicitud | Rechazada | `danger` |
| Asignación | Pendiente de aceptación | `warning` |
| Asignación | Aceptada | `success` |
| Asignación | Cancelada | `danger` |
| Gasto ejecutado | Pendiente sin asignación | `warning` — «Pendiente de asignación» |
| Gasto ejecutado | Pendiente con asignación, sin saldo suficiente al guardar | `danger` — «Presupuesto insuficiente» |
| Gasto ejecutado | Vinculado | `success` |
| Gasto | Anulado | `danger` |
| Borrador | Cambios sin guardar | `warning` |

La clasificación compartida reside en `resources/js/lib/financial-status.ts`.
Un gasto presupuestado es una naturaleza, no una aprobación: conserva una
etiqueta neutral `outline`. Monedas, referencias y avisos de demostración
también son informativos y no usan los tres colores de estado.

## Datos guardados y resúmenes

El estado financiero corresponde al último registro guardado. Editar importe,
moneda o asignación, o proponer una anulación, no cambia ese estado antes de
confirmar el guardado. Mostrar «Cambios sin guardar» por separado; descartar
el borrador restaura la fila original. Una fila nueva solo tiene el indicador
de borrador, sin un estado financiero confirmado.

«Presupuesto insuficiente» describe el resultado guardado de la conciliación,
no una simulación con el saldo actual ni una comparación con el total previsto.
Si luego aumenta el saldo, el gasto sigue pendiente hasta su conciliación.

Agrupar las tarjetas por propósito: Presupuestado, Ejecutado total, Ejecutado
vinculado y Ejecutado pendiente. NIO y USD se muestran separados dentro de
cada tarjeta, nunca sumados. Usar los totales del evento, no los de la página
visible ni los borradores. Presupuestado representa gastos previstos y no el
saldo aprobado; pendiente representa ejecución sin cobertura confirmada.

## Accesibilidad y nuevas interfaces

- Toda etiqueta debe incluir texto comprensible, además del color.
- Mantener contraste mínimo WCAG AA de 4.5:1 para texto pequeño y verificar
  los temas claro y oscuro. No depender de un icono o del color solamente.
- Una etiqueta informativa no debe convertirse en botón ni contener botones
  anidados. Conservar el foco visible cuando Badge se use como enlace.
- En historiales, aplicar el color a cada estado de origen y destino.
- Para un nuevo estado, clasificar primero su significado y reutilizar una
  variante; no asignar otro color por módulo. Si es únicamente una categoría,
  naturaleza o dato descriptivo, usar un estilo neutral.

Ejemplo: `<Badge variant="warning">Pendiente de revisión IND</Badge>`.

## Estados de actividades

| Estado | Variante | Color |
|---|---|---|
| Pendiente (`pending`) | `warning` | Amarillo |
| Planificado (`planned`) | `warning` | Amarillo |
| Realizado (`completed`) | `success` | Verde |
| Suspendido (`suspended`) | `danger` | Rojo |
| Cancelado (`cancelled`) | `danger` | Rojo |

La clasificación compartida `activityStatusTone` reside junto a los tipos de
Competitions. Se aplica en las tarjetas del calendario, en «Por confirmar» y
en el encabezado del detalle. Planificado se mantiene amarillo porque aún
está por realizarse. La falta de fecha no reemplaza el estado de la actividad.
Fecha tentativa y clase de actividad (competencia, reunión, etc.) conservan
estilo neutral. Los tipos de competencia (Nacional, Internacional, etc.) usan
la variante gris `secondary` descrita más abajo.

## Colores de formato en descargas

Las acciones de descarga usan rojo pastel para PDF (icono FileText) y verde
pastel para Excel (icono FileSpreadsheet), con el formato escrito en el botón.
Aquí el color identifica el formato del archivo: no indica error, aprobación
ni el estado del contenido. Usar los fondos y textos contrastantes de la paleta
roja y verde existente, con estados hover y foco visibles en ambos temas.
Las etiquetas de estado conservan su correspondencia semántica habitual.

## Tarjetas del calendario

El resumen usa un panel neutro con cuatro métricas separadas por divisores:
Total de actividades, Realizadas, Pendientes y planificadas, Suspendidas y
canceladas. Siempre incluye los ceros. Títulos y números usan los colores
neutros del tema; no hay fondos por estado ni bordes laterales de color.
Los iconos del encabezado están dentro de recuadros de 28 × 28 px,
con esquinas redondeadas y fondo pastel: azul para el total, verde para
realizadas, amarillo para pendientes/planificadas y rojo para suspendidas/canceladas.
Usar los fondos `blue-100`, `emerald-100`, `amber-100` y `red-100`, con texto
`900` del mismo color en claro; fondos `200` y texto `950` en oscuro.
El encabezado no impone una altura mínima: padding vertical de 8 px,
alineación centrada y títulos multilínea. Las filas compartidas de la cuadrícula
alinean divisores y números entre tarjetas vecinas sin imponer alturas fijas.
El bloque numérico tiene 12 px arriba.
La presentación sigue la referencia de Logistics, sin gráficos.

La variación compara los mismos extremos del período un año atrás, con idéntica
búsqueda, estado, federación y permisos. Verde (`emerald-700`, oscuro `emerald-400`)
indica aumento; rojo (`red-700`, oscuro `red-400`) indica disminución. Son
indicadores de dirección numérica, no de aprobación ni de mejora: por ejemplo,
un aumento de cancelaciones sigue siendo un aumento. Flechas, signo y texto
accesible acompañan al color; los valores iguales usan texto neutro.

Porcentaje: `(actual - anterior) / anterior`, con un decimal como máximo.
Si la base anterior es cero, o ambos conteos son iguales, se muestra `0%` en
gris con una flecha horizontal `ArrowRight`. Con base cero es una convención
visual, no un porcentaje calculado; los conteos reales permanecen visibles.
Con base válida y variación se conservan flechas diagonales y colores de aumento
o disminución. Cada métrica
muestra también el conteo anterior y sus fechas (o el año si es completo).
El 29 de febrero se ajusta al 28 cuando el año anterior no es bisiesto.

Los números incluyen todas las páginas y las actividades por confirmar según
las reglas del período. El filtro de estado también afecta el resumen y su
comparación; los grupos de otros estados muestran cero. La paginación y los filtros sin consultar no cambian
los resultados ni la comparación. Las etiquetas de estado conservan su paleta.

## Tipos de competencia en las actividades

Las tarjetas del calendario y de «Por confirmar» muestran cada tipo registrado
(Nacional, Internacional, Abierto, etc.) con `Badge variant="secondary"` gris.
Los tokens `bg-secondary` y `text-secondary-foreground` se adaptan a ambos temas.
Estas etiquetas no compiten con el estado de la actividad. Sin tipos se muestra
«Tipo sin registrar» como texto neutro. El estado conserva su variante amarilla,
verde o roja, alineado arriba a la derecha junto a la fecha y federación.
Nombre y tipos ocupan las siguientes filas, con separación vertical de 8 px.
Las etiquetas se distribuyen en varias líneas cuando el ancho lo requiere.
