# Architecture

## Overview

`ind-sports-hub` is a modern Laravel monolith for institutional sports information management. Laravel owns authentication, authorization, validation, persistence, and business rules. React and TypeScript provide the user interface inside Laravel through Inertia. The application must not become a separate frontend SPA or an API-only backend.

```text
Browser
  -> React + TypeScript
  -> Inertia
  -> Laravel routes
  -> Controllers
  -> Form Requests
  -> Policies
  -> Models
  -> Database
```

## Laravel and Inertia Request Lifecycle

1. A browser requests a Laravel route.
2. Laravel middleware authenticates the session and applies CSRF/session protections.
3. The route points to a controller action.
4. The controller authorizes through policies or permissions before reading or mutating data.
5. Form Requests validate write operations.
6. Controllers return Inertia responses with typed props.
7. React renders the page under `resources/js/pages`.
8. Subsequent navigation uses Inertia links/forms and Wayfinder-generated route helpers where available.

Laravel remains the source of truth. Frontend permission checks are only UX affordances.

## Frontend Structure

Expected structure after Phase 1 and Phase 2:

```text
resources/js/
├── components/
│   ├── ui/
│   ├── app/
│   ├── data-table/
│   └── charts/
├── layouts/
│   ├── app-layout.tsx
│   ├── auth-layout.tsx
│   └── settings-layout.tsx
├── pages/
│   ├── dashboard/
│   ├── federations/
│   ├── athletes/
│   ├── competitions/
│   ├── reports/
│   ├── users/
│   └── settings/
├── hooks/
├── lib/
├── bones/
├── types/
└── app.tsx
```

`components/ui` is reserved for shadcn/ui primitives. Domain-specific UI belongs in feature page folders or shared application folders only when reuse is real.

## Domain Boundaries

Initial bounded areas:

- Security: users, roles, permissions, policies, session-authenticated access.
- Federations: federation records, disciplines/responsible contacts when validated by scope, and the reference CRUD pattern.
- Athletes: athlete sports profile, federation association, discipline/category/status, active-roster pagination, and performance-oriented sections.
- Competitions and results: future modules after the Wednesday demo foundation is stable.
- Dashboard and reporting: database-backed summaries and simple descriptive analytics.

Medical data, antidoping, biometrics, clinical records, legal workflows, external integrations, and predictive AI are out of scope unless explicitly validated later.

## Authorization Strategy

Authorization is server-side first:

- Use Spatie Laravel Permission for roles and permissions.
- Use Laravel policies for model-level decisions.
- Use Form Requests for validation and request authorization when useful.
- Avoid direct role string comparisons in controllers and React when a policy or permission can express the rule.
- Treat frontend permission checks as button/menu visibility only.

The initial bootstrap seeded only `Administrador`. The current `RoleCatalog`
defines six default technical access profiles, incorporated by incremental
seeders without overwriting existing role customizations. Custom roles remain
available through the administration interface.
Role permissions, direct user permissions, and user-role assignments are
managed through Spatie Laravel Permission. Permission names remain stable
application capabilities because routes and middleware depend on them.

Federation actions use `federations.view`, `federations.create` and
`federations.update`, together with federation scope. `federations.assign`
exists in the permission catalog, but user administration synchronizes
federation assignments under `users.create` or `users.update`; it does not
apply an additional check for that catalog capability.

User administration is protected by `users.view`, `users.create`, and
`users.update`, including role, direct-permission and federation assignments.
Administration of the role catalog and its permissions requires `roles.manage`. Frontend checks only control visibility, while every route
enforces the corresponding permission in Laravel.

## Wayfinder Usage

Wayfinder is the route bridge between Laravel and React.

Rules:

- Prefer generated actions/routes for Inertia links and form submissions.
- Avoid manually typed URLs when Wayfinder can resolve the route.
- Keep Laravel routes as the primary navigation contract.
- Do not introduce React Router as the main router.

Example target style:

```tsx
import { show } from '@/actions/App/Http/Controllers/FederationController'

<Link href={show(federation.id)}>View federation</Link>
```

## Boneyard Integration

Boneyard is the official strategy for complex loading skeletons generated from real UI.

Planned integration:

- Install `boneyard-js` with pnpm.
- Add `boneyard.config.json`.
- Configure `boneyardPlugin()` in `vite.config.ts` without removing Laravel or React plugins.
- Output generated bones to `resources/js/bones`.
- Import `./bones/registry` once from the React entry point.
- Use `Skeleton` from `boneyard-js/react` for real loading states.

Rules:

- Do not manually edit generated files in `resources/js/bones`.
- Do not weaken authentication or expose protected routes only for capture.
- Do not add artificial waits solely to demonstrate a skeleton.
- Use shadcn/ui skeletons only for minimal static cases where Boneyard adds no value.

## Database Principles

PostgreSQL is preferred.

Principles:

- One application database with multiple federations; no physical multi-tenancy for now.
- Use backend authorization, scopes, and policies to enforce access.
- Create tables only for concepts with clear responsibilities and persistence needs.
- Use migrations, factories, and seeders for demo data.
- Demo data must be fictional and clearly safe for presentation.
- Do not store sensitive medical data or real athlete personal information without explicit approval.
- Keep auditability in mind from the beginning, preferably through a centralized package or pattern rather than repeated observers.

## Media Storage

Federation logos and cover images are stored through Laravel Storage. The
`FEDERATION_MEDIA_DISK` environment variable selects the disk and defaults to
`public` for local development. Local environments require the standard
`public/storage` symbolic link. Production can select `s3` after its Laravel
disk credentials are configured, without changing persisted media paths or
frontend payloads.

## Testing and Validation

After significant implementation blocks:

- Run backend tests with Pest from inside the Laradock workspace container.
- Run frontend lint and type checks when configured.
- Run production frontend build with pnpm.

The repository should not knowingly move to the next phase while broken.

## Interview-backed sports records

The September 29 integration extends the existing federation and nested athlete
forms. `FederationReport` preserves one annual snapshot per federation/year.
`AthletePerformance` preserves individually identified achievement/ranking records
with a reported year, nullable fields, timestamps, and a recording user. Multiple
athlete records can share a year; adding a record preserves existing history.
Federation reports distinguish reported athlete totals from the actual roster.
Age is declared rather than derived from an unknown birth date; unknown
booleans remain null. Ranking and budget descriptions retain the source's
units instead of inventing numeric scales or currency.

`SportsDocument` has an owner/type unique key and a polymorphic relationship to
a federation or athlete. Document files use the private `local` disk, separate
from public logos/covers. Authenticated download routes enforce the owner's
module update capability and exact nested ownership. The frontend receives
only attachment metadata and protected download URLs, never storage paths.
`SportsDocuments` stages files and coordinates domain/document persistence in
one database transaction; new files are removed on failure, and replaced files
are deleted only after successful persistence. PDF and selected raster image
types are validated by MIME, extension and a provisional 10 MB limit.

Create/edit submits multipart POST with Laravel's PATCH method override on
updates. Upload controls mirror the requested Shadcn Dashboard Cover Image
composition using existing shadcn components and CSS transitions, support
keyboard/drag selection, cancellation of staged files, validation and progress.
No new frontend dependency or alternate routing architecture is introduced.
No synthetic loading state is added; the existing Boneyard work remains pending.

The evidence-to-field mapping, technical RNF and unresolved institutional rules
are documented in `docs/REQUIREMENTS_INTERVIEWS.md`. Calendar requirements are
recorded separately; medical/antidoping fields and official document approval
workflows remain unimplemented until their scope is clarified.

## Calendar and competition interview integration

Competition belongs to Federation and stores scheduled date, overlapping
reported types and optional planning/execution information. Consultation uses
database year/month/federation filters and 20-record pagination through Inertia.
Existing FederationActivity remains separate; no historical data is converted.
Results and monetary values remain reported text until structured formats and
units are confirmed. Attendance distinguishes unknown null from reported zero.

Competition shares the private SportsDocument persistence service. Its photos
accept JPG/PNG/WEBP; payment evidence also accepts PDF. Download requires
competitions.update and exact morph owner matching; raw paths are excluded
from Inertia props. Routes and React pages use generated Wayfinder helpers.

The three technical permissions competitions.view/create/update are registered
in the existing PermissionCatalog and administrator seeder. They do not imply
codirection approval. Institutional approval/publication rules remain pending;
the current flow records data under technical create/update permissions.

## Athlete read access

GET /athletes uses athletes.view, database filtering and 20-record pagination.
The directory exposes sports identity fields and state, excluding identity
numbers and private document metadata. GET /federations/{federation}/athletes/
{athlete} uses scoped binding plus athletes.view for sports data and annual
history. Only users with athletes.update receive identification/document props.
Existing private download authorization is retained. No synthetic profile data,
medical content or placeholder performance tabs are introduced.

## Athlete achievement modal (September 30, 2026)

Athlete creation has no annual performance controls. Editing places the annual
history before the general form and opens a separate modal for adding or editing
one record. POST/PATCH nested performance endpoints require athletes.update and
scoped federation/athlete/performance ownership. They redirect back to editing;
Inertia refreshes history while retaining unsaved general-form values. Achievement
submission does not submit identity fields or uploads. The profile keys history
by record ID and includes all entries in descending year/ID order.

Migration 2026_09_30_020000 replaces athlete/year uniqueness with an index without
changing existing rows. Rollback refuses to restore uniqueness when repeated
years exist, rather than deleting achievements. Legacy main-form report API
handling remains for compatibility; the current UI sends no report through it.


## Consolidated history and budget reporting

SportsHistoryExcel validates a federation-specific workbook and persists a
private expiring preview in SportsHistoryImport. Confirmation locks the
federation and import, revalidates, then writes Athlete, AthleteSeason,
SportsCategory, AthletePerformance and non-derived historical indicators in one
transaction. FederationAnnualReport queries period state and individual results;
legacy FederationReport manual totals remain read-only. AthleteHistory creates
operational annual snapshots and stamps performance federation/category.

BudgetAllocationController and BudgetAllocationPolicy enforce separate IND and
assigned-federation actions. Notifications are internal database records;
BudgetAllocationEvent retains actor and transitions. Annual accepted totals use
integer cents and period_year. See ANNUAL_REPORT_REWORK.md for the relationship
Mermaid and validation evidence.


## Federation bank accounts and Spanish form validation

Federation.bank_codes stores catalog keys selected through a multiselect.
FederationBankAccount relates many accounts to each federation; immutable budget
snapshots reference the account and preserve bank/name/holder text. Backend scope,
active state and NIO currency govern destination selection. Account settings and
movement creation lock the federation before writing; account removal archives.

The es validation catalog is shared by Form Requests, controller validation and
Excel Validator calls. Shared RecordField composes DatePicker from Spanish
react-day-picker and Radix Popover; dates are formatted locally as yyyy-MM-dd.


## Perfiles y alcance federativo — 2026-10-04

`RoleCatalog` define seis perfiles de acceso técnico. `FederationAccess` concentra el alcance deportivo; `EnsureFederationAccess` protege entidades y escrituras federativas antes de los controladores. Los permisos de acción siguen siendo obligatorios. Listados, sidebar y dashboard aplican el mismo alcance; finanzas no recibe expedientes individuales. `competitions.documents.view` permite consultar evidencias sin editar el calendario. Los alcances institucionales de presupuesto, informes e importaciones conservan sus controles específicos. Esta decisión sustituye el catálogo inicial de un único rol y el acceso global anterior a competencias. Detalles y evidencia: [ROLES_Y_USUARIOS.md](ROLES_Y_USUARIOS.md).

El menú «Informes anuales» abre una vista por año con las federaciones autorizadas y enlaces a sus informes; reemplaza el antiguo botón deshabilitado de reportes.


## Montos y destino bancario — 2026-10-04

Los campos monetarios editables usan RecordField money y validación central MoneyRules: hasta doce dígitos enteros y dos decimales, sin unidades, letras, signos negativos ni exponentes. Se conservan como cadenas decimales para evitar errores de coma flotante. Los registros antiguos de ejecución textual permanecen almacenados; las nuevas escrituras de competencias son numéricas. El formulario presupuestario admite cuentas activas NIO y USD de bancos configurados, recarga las cuentas al cambiar de federación y conserva el contexto federation_id al abrir Nueva asignación. La moneda se deriva de la cuenta en el servidor y queda en el snapshot; no se admite una moneda enviada por el cliente. Los informes suman cada moneda por separado, sin conversión. El filtro de federación en atletas se presenta solo con federations.access-all; el aislamiento del servidor se conserva.
## Navegación federativa contextual

El permiso compartido `auth.permissions.accessAllFederations` y la lista autorizada `navigation.federations` determinan la presentación del sidebar. Usuarios sin acceso global asignados a una sola federación ven su nombre junto al logo IND y el acceso «Mi federación». Laravel redirige el índice a la ficha en este caso. El índice continúa para perfiles globales o con otra cantidad de asignaciones. El menú de acciones en la ficha utiliza las capacidades que ya devuelve Laravel; no cambia permisos ni rutas protegidas.
## Documentos de asignaciones presupuestarias

Las rutas `budget.pdf` y `budget.print` reutilizan la Policy `view` de la asignación. Una plantilla Blade (`budget/document.blade.php`) sirve para PDF e impresión, con valores escapados y el mismo detalle administrativo e historial. El PDF se genera en memoria con Dompdf, sin HTML aportado por el usuario, ejecución PHP, JavaScript ni recursos remotos; devuelve una descarga privada sin caché. La vista de impresión se abre fuera del shell de Inertia y llama a `window.print()`. La exportación no cambia estado ni registra recepciones.
## Exportaciones deportivas

`FederationReportController` comparte autorización, validación del año y construcción del consolidado entre vista, Excel y PDF. `FederationAnnualReportExport` organiza indicadores, notas y hojas a partir del mismo resultado, sin recalcular cifras. PhpSpreadsheet escribe XLSX por streaming con textos explícitos para impedir interpretación como fórmulas; Dompdf genera el PDF desde Blade con texto escapado y recursos externos desactivados. Las rutas de exportación heredan el alcance `reports.view-all` del informe. El índice permite seleccionar una federación únicamente con ese permiso, con catálogo y resultado autorizados en Laravel.

`AthleteController::profile` comparte la selección de datos entre Inertia y PDF del registro. Las rutas conservan `athletes.view`, vínculos federación/atleta comprobados por `scopeBindings` y alcance federativo. Identificación y metadatos de documentos se incluyen solo con `athletes.update`; no se incorporan los archivos adjuntos al PDF.

## Presentación compartida de selectores

`select-styles.ts` concentra las clases del campo, menú y opciones utilizadas por Select (Radix) y MultiSelect (Popover). Los formularios y filtros usan estos componentes; la selección simple conserva una cadena y la múltiple un arreglo, sin cambiar los contratos enviados a Laravel. MultiSelect añade búsqueda y navegación por teclado sobre sus opciones, manteniendo el mismo diseño.

Las barras de filtros agrupan etiqueta, control y errores mediante flex-col/gap, evitando que los controles nativos ocultos de Radix afecten al espaciado. FilterActions reserva una línea equivalente a la etiqueta para alinear el botón con el campo, conservando la posición de los controles cuando aparecen errores debajo. Los campos y las acciones usan la altura predeterminada de 32 px.

YearPicker admite maxYear sin cambiar su máximo predeterminado para otras vistas. El calendario y las dos vistas de informes anuales reciben currentYear desde Laravel y usan ese mismo límite tanto en la cuadrícula como en la validación de filtros del controlador. Las exportaciones Excel y PDF del informe anual comparten la validación del rango 1900–año actual.

## Selecciones, convocatorias y resultados — 2026-10-08

`Competition` conserva las rutas existentes y admite actividades no competitivas,
fecha exacta/tentativa/desconocida, intervalos, estados y auditoría. El período se
consulta por intersección del intervalo; las fechas desconocidas se agrupan por
año y se presentan «Por confirmar».

Las selecciones/preselecciones tienen categoría y modalidad federativas y
membresías históricas. La convocatoria pertenece al evento; atletas y personal
sin cuenta pueden participar. Cada prueba tiene participaciones individuales o
colectivas y una nómina con nombres conservados. Una membresía posterior no
modifica esa nómina. Las escrituras se validan bajo bloqueo del evento.

Los resultados pertenecen a una participación y fase/intento. Solo los premios
finales aportan medallas al consolidado; una medalla colectiva aporta una unidad
y aparece en los expedientes de todos los integrantes. Los reconocimientos se
vinculan a un integrante del equipo. `AthletePerformance` conserva declaraciones
legadas y no recibe copias de resultados nuevos. Un vínculo explícito con el
resultado excluye la declaración del doble conteo.

Los gastos usan decimal, naturaleza y moneda; no se suman a asignaciones IND ni
a importes legados. Los permisos financieros también protegen los campos antiguos.
Laravel restringe todas las relaciones y exportaciones al ámbito federativo.

Los reportes reutilizan `ReportBranding`, PhpSpreadsheet y Dompdf. El calendario
exporta todas las filas filtradas, con anexos opcionales autorizados, sin cédulas
ni nacimientos. Excel escribe texto literal y PDF repite encabezados y pagina.
La importación privada mantiene claves, huellas y procedencia en
`federation_source_records`, con transacción, simulación y conflictos pendientes.

Las categorías generales de una actividad se vinculan al catálogo federativo
mediante `competition_sports_category`. Una actividad puede incluir varias;
Laravel rechaza categorías ajenas. `category_notes` conserva solo el texto legado
recibido en las fuentes. Las pruebas mantienen su categoría y modalidad propias.
Un organizador vacío se presenta con las siglas federativas y sigue siendo editable.

## Demostración local de pesas

`WeightliftingDemoEventSeeder` resuelve federación, atletas y categorías mediante
claves de procedencia, sin nombres personales en código. Crea un evento completo
con nóminas, resultados, gastos y auditoría simulados usando las relaciones del
sistema. Se ejecuta únicamente en local/testing, transaccionalmente y con bloqueo
federativo; el registro de procedencia permite omitir una carga existente sin
sobrescribir cambios manuales. No pertenece a `DatabaseSeeder`.

### Convocatoria e inscripción por lote

La ficha de competición entrega contadores y catálogos, sin el directorio completo
ni árboles de participaciones/resultados. `CompetitionParticipationController`
expone candidatos, convocatoria, personal y pruebas en páginas de 12 registros.
Los candidatos usan una proyección explícita sin cédulas ni nacimientos. El detalle
de prueba incluye finales; las fases e intentos se consultan al abrir una
participación, también paginados. Las exportaciones mantienen sus consultas
completas, independientes de estas páginas.

`BulkEnrollment` comparte el panel entre ambas pestañas, retiene selección entre
filtros/páginas y agrupa asignaciones por categoría, con ajustes individuales y
nóminas colectivas explícitas. `Convocation` y `TrialBrowser` utilizan un editor
contextual. Los selectores de ajustes personales/equipos se montan al desplegarse.
Las consultas cancelan solicitudes obsoletas y se actualizan tras respuestas de
Inertia. La edición de nóminas conserva seleccionados fuera de la página visible.

El POST de lote exige `competitions.update` y acceso federativo, limita 100 atletas,
valida referencias/tipos/nóminas y vuelve a validarlos bajo bloqueo de la competición
antes de escribir en una transacción. Reutiliza convocatorias e inscripciones
individuales; nunca cambia estados ni reemplaza equipos existentes. Un retirado
requiere reactivación explícita. La auditoría registra identificador, huella del
payload y cantidades creadas/omitidas: reenviar la misma solicitud devuelve el
resultado original; reutilizar su identificador con otro contenido se rechaza.
El identificador se genera en Laravel para soportar también la aplicación local
sobre HTTP. No requiere migración y conserva las rutas individuales.

El calendario y sus exportaciones comparten `Competition::titleContains` para
filtrar el nombre parcialmente sin distinguir mayúsculas, tanto en registros
fechados como pendientes. El parámetro `q` se valida y conserva en la paginación.

### Ficha federativa y catálogo deportivo central

`Federations/Show` mantiene la cabecera y cambia el panel inferior según `tab`
(`athletes`, `teams`, `catalogs`). Laravel entrega únicamente el listado deportivo
necesario para esa pestaña; grupos conservan contadores sin directorios ni nóminas.
La ruta histórica de selecciones redirige a `federations.show?tab=teams` y las
operaciones individuales conservan su contrato. Las pestañas usan Inertia y
permiten recarga, navegación de historial y selección por teclado.

`SportsCategoryBase` identifica una categoría por federación, disciplina y nombre
normalizados. `SportsCategory` conserva sus IDs y `category_key`, ahora como tipo
con `base_id`, etiqueta, sexo, rama y edades opcionales. La migración añade esas
relaciones sin cambiar claves externas de atletas, temporadas, grupos, pruebas,
resultados o calendario. `Sub 17 69 kg` y `Juvenil 69 kg` comparten base `69 kg`
con sus etiquetas; `65` queda pendiente de conciliación. Los operadores de peso
siguen siendo distintos. No se infieren tipos desde datos personales.

`FederationCatalogController` administra bases, tipos y modalidades bajo el ámbito
federativo existente: categorías requieren creación o edición de atletas;
modalidades, edición de atletas o competencias. Se desactivan, sin eliminación
física. `SportsCatalogRules` permite conservar referencias inactivas ya utilizadas,
pero rechaza nuevas asignaciones. Los selectores muestran base y tipo por separado;
calendario admite varios tipos. `findCatalogType`/`firstOrCreateCatalogType` unifican
resolución para carga 2026, Excel histórico y clientes anteriores, sin duplicar
registros manuales ni modificar claves de procedencia.

`components/sports/form-modal` centraliza encabezado, cuerpo desplazable y acciones
fuera de ese cuerpo mediante un portal contextual. Los botones conservan `form`
para enviar el formulario correcto. En móvil ocupa el viewport; en escritorio
limita altura y ancho. La selección de integrantes reserva un contador de seleccionados,
retiene tarjetas mientras carga y muestra placeholders en la consulta inicial.
Los componentes de campos y selects limitan anchos y permiten mensajes completos.

La incorporación a selecciones admite varios atletas mediante
`NationalTeamController::bulkMembers`: hasta 100 IDs explícitos, validados contra
la federación y revalidados bajo bloqueo del grupo en una transacción. Reutiliza
membresías abiertas sin cambiar fechas ni observaciones; una membresía cerrada
permanece histórica y permite una nueva incorporación. Las rutas individuales
continúan disponibles. La interfaz mantiene selección entre páginas y búsquedas,
mostrando cantidad sin una tarjeta de resumen que modifique el alto del panel.

Las tarjetas de personas reservan dos líneas para nombre y categoría, una para
estado y espacios para controles. Candidatos, integrantes y convocatoria tienen
alturas definidas y placeholders equivalentes, incluso sin fechas u observaciones.
Las consultas conservan datos mientras recargan y no desmontan las tarjetas.
La cabecera federativa combina contadores y pestañas en una fila en escritorio,
con iconos de 16 px, textos de 14 px y adaptación a pantallas pequeñas.
Los contadores presentan icono, cantidad y etiqueta en una línea; las pestañas
quedan alineadas al borde inferior de la cabecera.

### Shared checkbox and compact catalog dialogs

Sports forms, administration, login and multi-select options share the Radix checkbox component with 16 px theme styling and `data-state` selectors. Menu checkboxes keep Radix menu primitives and matching indicators. Controlled booleans use `checked === true`; selection rules and backend payloads remain unchanged. The unused legacy checkbox wrapper has been removed.

The shared sports modal supports an optional `compact` size (672 px desktop maximum), used only for the catalog type list. Existing mobile sizing, scrolling and footer behavior remain in place. Catalog availability is labeled “Disponible para nuevos registros”, with an explanation that deactivation preserves historical references. No backend or database changes are required.

### Referencia del esquema físico

El [análisis del esquema PostgreSQL](DATABASE_SCHEMA.md) documenta las tablas,
campos, restricciones y relaciones de la base local al 8 de octubre de 2026.
El [Mermaid completo](DATABASE_SCHEMA.mmd) conserva los 419 campos de sus 44 tablas.
Las referencias polimórficas y lógicas se distinguen de las 68 FK físicas.

### Financiación de gastos de eventos

`EventExpenseFunding` centraliza rutas individuales, lotes y seeder. Bloquea el
evento, los gastos existentes y las asignaciones en orden estable, revalida
relaciones, revierte cargos previos y registra cargos nuevos en una transacción.
La clave UUID de solicitud y su huella impiden repetir operaciones o reutilizar
una clave con otras filas. `lock_version` detecta borradores desactualizados.

Los movimientos `budget_expense_movements` conservan instantánea, importe,
autor, motivo y operación. Son inmutables desde el modelo. El saldo deriva de
cargos menos reversiones; no modifica `amount` ni descuenta `rendered_amount`.
Los gastos pendientes cuentan en la ejecución del evento, sin consumo de fondos;
los presupuestados tampoco consumen. Se anula en lugar de borrar.

La asignación puede pertenecer a otro año; debe estar aceptada y coincidir en
federación, moneda y condición real/simulada. Las asignaciones simuladas se
excluyen de los totales financieros reales. El informe distingue el consumo de
las asignaciones del año consultado de la ejecución de eventos de ese año.

El editor consulta doce gastos por página y guarda hasta cien filas modificadas.
Conserva borradores entre páginas y pestañas, confirma navegación externa y
muestra motivos, errores y advertencias por fila. Las exportaciones incluyen
financiación, anulaciones y pendientes únicamente con permiso financiero.

### Pestañas de asignación y desglose autorizado

`BudgetAllocationController::show` expone `activeTab` desde
`tab=document|history|breakdown`, con Documento como valor predeterminado y
normalización de pestañas inválidas o no autorizadas. La interfaz usa Inertia
y conserva parámetros al cambiar de pestaña o paginar. Los movimientos y
gastos tienen paginaciones independientes de doce filas (`movements_page` y
`expenses_page`). Solo usuarios con consulta de gastos reciben esos conjuntos.

El desglose consulta gastos con referencia actual a la asignación, incluyendo
pendientes y anulados identificados. Las reasignaciones permanecen en Historial
a través de movimientos y sus instantáneas; no se repiten cargos en el desglose
ni se recalcula el saldo desde las filas mostradas. El documento, PDF e impresión
conservan su representación completa y las reglas financieras existentes.

`fieldLabel` centraliza el sufijo `(opcional)`. Los formularios declaran
opcionalidad explícita y ajustan los casos condicionales; no se infiere de
`required=false`. En selectores, `labelOptional` se separa de `optional`, que
únicamente permite una selección vacía. No hay cambios de esquema o datos.

### Formato numérico de tarjetas

`resources/js/lib/display-number.ts` comparte `formatCount`, `formatAmount` y
`formatMark`. Agrupa enteros mediante Intl (`es-NI`) y procesa decimales mediante
partes de texto y BigInt, evitando perder precisión de importes y marcas
almacenados como cadenas. Los formatos son contadores enteros, importes con dos
decimales y marcas con hasta cuatro decimales sin ceros finales.

Se aplica en métricas y tarjetas deportivas, administrativas y financieras,
incluido el documento presupuestario de la interfaz. No modifica los datos
Inertia, los formularios, las opciones de selección, los gráficos ni las
exportaciones. Los resultados conservan puntuaciones libres, unidades y
años; la marca cero se muestra como cero.

## Documented use cases and role access

[Casos de uso y accesos por rol](CASOS_DE_USO_Y_ACCESOS.md) documents the
implemented authorization through 19 UML-style Mermaid plates (one overview and three module plates per role)
and a 34-case permission matrix. Editable sources, the local actor icon and
self-contained A4 SVG/PNG exports are stored in `docs/diagrams/use-cases`. Cases distinguish action permissions
from federation scope, budget policies and financial validation. The diagrams
describe default profiles, not the effective permissions of individual accounts.
[Roles y usuarios](ROLES_Y_USUARIOS.md) provides the corresponding module summary.

Maintaining these documents requires checking routes, middleware, Form Requests,
controllers and policies together. Frontend visibility is not authorization
evidence. The documents preserve the initial single-role bootstrap as history
and identify calendar approval and banking transfers as unimplemented.

The academic presentation uses human actors outside the system boundary,
one ellipse per use case and undirected associations. A documentation-only
renderer normalizes SVG typography and layout, preserving the explicit Mermaid
associations, with offline rasterization. It replaces the seven earlier
flowcharts; the authorization model and UC identifiers remain unchanged.
