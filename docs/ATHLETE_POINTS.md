# Puntaje interno de atletas

Implementado el 9 de octubre de 2026. Es un criterio operativo común a las
federaciones, no una evaluación científicamente validada entre disciplinas.
No tiene pantalla de configuración, publicación, permisos nuevos, evaluaciones
persistidas ni tareas programadas. Las reglas viven en `AthletePoints`.

## Fuentes y valores

| Alcance | Oro / 1.º | Plata / 2.º | Bronce / 3.º |
|---|---:|---:|---:|
| Municipal | 10 | 6 | 4 |
| Departamental | 15 | 10 | 6 |
| Regional territorial | 20 | 15 | 10 |
| Nacional | 40 | 30 | 20 |
| Internacional | 80 | 60 | 40 |

Se usa el mejor podio final por atleta y evento, contando medalla o posición
como alternativas. Una contradicción entre ellas no aporta. Los equipos aportan
el valor completo a sus integrantes efectivos; llamados o retirados no suman.
Los reconocimientos individuales se limitan al integrante reconocido y no
suman nuevamente el evento. No se distinguen categorías adultas de juveniles.

Las competencias deben ser reales, realizadas, con fecha exacta de finalización,
alcance conocido y fecha no futura. El año se toma de su finalización. No puntúan
simulaciones, intentos ni fases intermedias.

El historial existente suma oro, plata y bronce según su campo `scope`.
Los registros sin alcance, años futuros o con `competition_result_id` no se
suman. No se interpretan textos libres ni rankings. La conciliación explícita
impide sumar nuevamente el histórico; sin vínculo explícito no se deduce que
un resumen anual y un resultado deportivo sean el mismo logro.

En el formulario actual de logros, el alcance es opcional. Si un resumen anual
mezcla alcances, debe separarse manualmente en registros distintos, conservando
los totales correctos. La migración deja los registros anteriores en NULL.

## Ponderación y medalla

Antigüedad por año: actual 100%, anterior 80%, hace dos años 60%, hace tres 40%,
hace cuatro 20%, anteriores 0%. Se conserva todo el historial; no se borran logros.

Edad: hasta 29 años 100%; 30–39 años 95%; 40–49 años 90%; 50 o más 85%.
Se calcula desde nacimiento cuando existe; en caso contrario se usa la edad
declarada disponible, sin extrapolar una fecha de nacimiento.

Se suman los aportes ponderados por año, se aplica el factor de edad al total y
se redondea hacia abajo una sola vez. Se usan enteros para evitar errores de
coma flotante. No hay descuentos disciplinarios ni ajustes manuales de puntos.

La medalla de élite requiere 100 puntos finales, edad conocida y un podio
nacional o internacional del año actual o anterior. Sin edad, los puntos se
muestran sin descuento y se incluye ayuda accesible; no se muestra la medalla.
`is_high_performance` y las temporadas conservan su significado anterior y
no se sobrescriben por este cálculo.

## Consulta y operación

El directorio muestra un rango visual por puntaje: Sin rango (0), Bronce
(1–49), Plata (50–99) y Oro (100 o más), junto al valor numérico y un medallón.
Estos rangos no representan medallas ganadas ni cambian el cálculo deportivo.
Un atleta Oro no es necesariamente élite; el distintivo Élite sigue dependiendo
exclusivamente de `is_elite`. El tooltip explica los umbrales y mantiene la ayuda
para edades desconocidas. El estado aparece arriba a la derecha; federación,
disciplina y categoría se agrupan junto al medallón.

La ficha federativa conserva la presentación compartida de puntaje y medalla
de élite de 16 px. Las respuestas existentes incluyen
`score_points`, `is_elite` y `score_age_known`; no se añaden rutas. Los puntajes
de las tarjetas se calculan para los atletas de la página.
El resumen del directorio calcula además el total élite sobre todos los atletas
que coinciden con nombre/disciplina, federación y fecha de registro, en lotes
de 500. El filtro de estado afecta solo al listado, no al resumen. No se
persisten puntajes ni se realizan consultas individuales por atleta.
La edad y nacimiento usados internamente no se añaden al payload de las tarjetas.

Se recalcula al consultar. Correcciones deportivas, cambios de edad y cambios
de año se reflejan en la siguiente consulta sin migrar o persistir puntajes.
Se conservan las autorizaciones actuales y no se exponen detalles históricos
mediante estos agregados.

Migración y pruebas dentro de Laradock, en `/var/www/ind-sports-hub`:

```bash
php artisan migrate
php artisan test --filter=AthletePointsTest
```

No requiere seeders ni creación de datos de demostración.

## Carga local de prueba del flujo completo

```bash
php artisan db:seed --class=AthletePointsDemoSeeder
```

Solo local/testing; requiere un Administrador existente. Crea una federación
TEST-PTS exclusiva de pruebas, ocho atletas ficticios, dos categorías, una
modalidad, dieciséis temporadas, una selección y su membresía, seis eventos y
cinco registros históricos. No crea usuarios, cuentas bancarias ni gastos.
La carga es explícita, transaccional e idempotente; conserva cambios manuales
al repetir y se detiene ante referencias incompletas.

Las competencias recorren planificación, convocatoria, nómina, resultados y
cierre con bitácora y autor existente. Sus nombres, notas y procedencia indican
PRUEBA. Cinco eventos de prueba usan `is_simulated=false` para comprobar el
cálculo normal dentro de esta federación ficticia; uno usa `true` y no suma.
No se agregan excepciones a las reglas de puntaje. La federación de pruebas
aparece en directorios y sus agregados propios, identificada por TEST-PTS.

Resultados esperados con las reglas actuales en la primera carga:

| Atleta ficticio | Puntos | Medalla élite | Caso |
|---|---:|---|---|
| PRUEBA Ana Ríos | 100 | Sí | Oro internacional y bronce nacional; histórico conciliado sin duplicación |
| PRUEBA Carlos Sol | 95 | No | Mismos resultados, factor de edad 30–39 |
| PRUEBA Lucía Vega | 100 | No | Diez oros municipales, sin podio nacional/internacional |
| PRUEBA Diego Luz | 160 | No | Dos oros internacionales, edad desconocida |
| PRUEBA Elena Mar | 144 | No | Tres oros internacionales de hace dos años, sin podio reciente |
| PRUEBA Fabio Paz | 40 | No | Oro colectivo con participación efectiva |
| PRUEBA Gabriela Sur | 0 | No | Nómina colectiva, retirada |
| PRUEBA Hugo Valle | 110 | Sí | Dos oros y una plata nacionales; categoría juvenil |

Las fechas se fijan al cargar; repetir no desplaza años ni nacimientos. El
puntaje cambiará normalmente con el tiempo. No se incluye en `DatabaseSeeder`.

## Rangos ficticios en FENIKA-DO

Desde el workspace de Laradock, en `/var/www/ind-sports-hub`:

```bash
php artisan db:seed --class=FenikaAthleteRanksDemoSeeder
```

Carga explícita exclusiva de `local/testing`. Requiere FENIKA-DO, su categoría
activa `Senior -67 kg` de Karate Do y un usuario Administrador existentes.
No se incorpora a `DatabaseSeeder` ni crea federaciones, categorías o cuentas.

| Atleta ficticio | Registro del año de carga | Puntaje inicial | Rango | Élite |
|---|---|---:|---|---|
| PRUEBA Bronce FENIKA | Un bronce nacional | 20 | Bronce | No |
| PRUEBA Plata FENIKA | Una plata internacional | 60 | Plata | No |
| PRUEBA Oro FENIKA | Tres oros nacionales | 120 | Oro | Sí |

Crea tres atletas activos de 25 años, sin nacimiento ni documentos personales,
con temporada actual y un historial ficticio identificado por atleta. Los
puntajes se verifican con `AthletePoints` dentro de la transacción antes de
confirmar la carga. Los registros participan en los agregados locales de
FENIKA-DO; sus nombres y notas los identifican expresamente como pruebas.

Las referencias usan `fenika-athlete-ranks-demo-v1`. Repetir una carga completa
no duplica datos, no sobrescribe ediciones y no renueva los años históricos o
las temporadas. Si faltan referencias o registros, se detiene para conciliación.
Los puntajes y rangos evolucionan normalmente con el paso del tiempo. La salida
del comando muestra los puntos recalculados, la condición élite y los enlaces
al expediente; buscar `PRUEBA` y seleccionar FENIKA-DO en el directorio permite
consultar los tres casos.
