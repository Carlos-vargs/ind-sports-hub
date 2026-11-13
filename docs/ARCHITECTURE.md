# Architecture

## Federation directory queries

`FederationController::index` validates `q` (up to 255 characters) and
`classification` (`olympic`, `non_olympic`, `unclassified`). Search matches name,
acronym, headquarters, and description case-insensitively, escaping SQL LIKE
wildcards. `FederationAccess` scopes the grouped search and classification filter
before fetching the alphabetic catalog. The existing single-assignment redirect
is preserved before filtering.

The response adds `filters`, `federationCounts` (total and three classifications),
and each federation's nullable `is_olympic`. Counts use the same authorized,
filtered collection as the unpaginated list; false and null remain distinct.
The React page applies and clears URL filters with Inertia/Wayfinder, renders
classification badges, and retains results while showing a busy indicator.
No skeleton is substituted during queries and no schema change is required.

## Athlete directory summaries

The general athlete directory adds `athleteCounts` (total, active, inactive,
elite) over the authorized search/federation/registration-date selection before
pagination. State filters affect only the list. Elite classification reuses
`AthletePoints::forAthletes` in batches of 500 and remains separate from the
stored high-performance flag. Counts do not expose age, birth dates, or history.

Optional `from`/`to` parameters filter `created_at`, require both endpoints, and
include the entire last day. The default and reset have no date restriction.
The Inertia page retains search/state/federation filters and adds the shared
single-line date picker, reset action, and active/inactive badges.

## Budget listing queries

Both budget indexes use `BudgetListing` for validated `q`, `federation_id`,
`from`, `to`, and `status` filters, authorized federation options, and exact
integer-cent summaries. `visibleTo` constrains rows before filtering and
aggregation. Summary totals cover all matching records before pagination,
ignore only the status filter, and keep NIO/USD separate. Allocation searches
match concept/reference and use issue dates; request searches match activity
titles and use creation dates, including the entire final day. The current
year is the default period. Existing workflow states and routes are unchanged.

The React budget indexes share a filter form and a compact four-part summary.
Result cards use one/two/three columns on mobile/tablet/desktop. Query-string
pagination retains applied filters; consulting new filters starts on page one.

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

Implemented for the five activity detail panels:

- `boneyard-js` is installed with pnpm.
- Add `boneyard.config.json`.
- `vite.config.js` enables `boneyardPlugin({ cdp })` when `BONEYARD_CDP` is set, preserving Laravel, React and Tailwind. Ordinary development does not start a capture browser.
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
database date-range/federation filters and 20-record pagination through Inertia.
Legacy year/month links normalize to the equivalent date interval.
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

Las rutas `budget.pdf` y `budget.print` reutilizan la Policy `view` de la asignación. Una plantilla Blade (`budget/document.blade.php`) sirve para PDF e impresión, con valores escapados y el mismo formato compacto para firma; el historial permanece en la pantalla. El PDF se genera en memoria con Dompdf, sin HTML aportado por el usuario, ejecución PHP, JavaScript ni recursos remotos; devuelve una descarga privada sin caché. La vista de impresión se abre fuera del shell de Inertia y llama a `window.print()`. La exportación no cambia estado ni registra recepciones.
## Exportaciones deportivas

`FederationReportController` comparte autorización, validación del año y construcción del consolidado entre vista, Excel y PDF. `FederationAnnualReportExport` organiza indicadores, notas y hojas a partir del mismo resultado, sin recalcular cifras. PhpSpreadsheet escribe XLSX por streaming con textos explícitos para impedir interpretación como fórmulas; Dompdf genera el PDF desde Blade con texto escapado y recursos externos desactivados. Las rutas de exportación heredan el alcance `reports.view-all` del informe. El índice permite seleccionar una federación únicamente con ese permiso, con catálogo y resultado autorizados en Laravel.

`AthleteController::profile` comparte la selección de datos entre Inertia y PDF del registro. Las rutas conservan `athletes.view`, vínculos federación/atleta comprobados por `scopeBindings` y alcance federativo. Identificación y metadatos de documentos se incluyen solo con `athletes.update`; no se incorporan los archivos adjuntos al PDF.

## Presentación compartida de selectores

`select-styles.ts` concentra las clases del campo, menú y opciones utilizadas por Select (Radix) y MultiSelect (Popover). Los formularios y filtros usan estos componentes; la selección simple conserva una cadena y la múltiple un arreglo, sin cambiar los contratos enviados a Laravel. MultiSelect añade búsqueda y navegación por teclado sobre sus opciones, manteniendo el mismo diseño.

Las barras de filtros agrupan etiqueta, control y errores mediante flex-col/gap, evitando que los controles nativos ocultos de Radix afecten al espaciado. FilterActions reserva una línea equivalente a la etiqueta para alinear el botón con el campo, conservando la posición de los controles cuando aparecen errores debajo. Los campos y las acciones usan la altura predeterminada de 32 px.

YearPicker recibe mínimo y máximo desde DateLimits, con propiedades explícitas para usos específicos. Competencias usa el perfil de planificación (diez años pasados y dos futuros); informes usa historial (diez años pasados hasta el actual). Los filtros y sus exportaciones aplican los mismos límites en Laravel.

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
históricas independientes y no recibe copias de resultados nuevos. Desde el
retiro de 2026-11-01 no hay vínculos entre declaraciones y resultados.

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
En creación y edición, «Categorías» es un filtro local múltiple y «Tipos
(opcional)» es la selección que se guarda en `category_ids`. Filtrar conserva
los tipos elegidos, incluso si pertenecen a otras categorías. La edición
inicializa el filtro a partir de los tipos guardados; cambiar de federación
limpia ambos controles. Las etiquetas omiten la disciplina repetida, excepto
cuando es necesaria para distinguir categorías con el mismo nombre.
El organizador es de solo lectura, derivado de las siglas federativas y calculado
nuevamente por Laravel al guardar.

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

### Puntaje interno del atleta

`AthletePoints` calcula valores al consultar desde logros existentes y resultados
finales. Agrupa consultas por página, selecciona el mejor logro por evento y
aplica ponderaciones fijas por alcance, antigüedad y edad. Las tarjetas reutilizan
un componente compacto y reciben agregados, sin datos personales adicionales.
Solo se añade `athlete_performances.scope` nullable; no existen tablas, rutas ni
pantallas nuevas para gestionar puntajes. Véase [el criterio](ATHLETE_POINTS.md).

`AthletePointsDemoSeeder` carga el flujo deportivo completo en una federación
TEST-PTS, con fixtures identificados y procedencia estable. No modifica el
cálculo: cinco eventos de prueba participan en él y un evento simulado sirve
como control de exclusión. La carga solo admite local/testing, requiere autor
Administrador existente y preserva cambios manuales al repetirla.

## Estados y disponibilidad de funcionalidades — 2026-10-11

`StatusResponse` entrega páginas Inertia 403/404 y estados parciales 503. El
mantenimiento global usa Blade independiente y admite renderizado previo.
`FeatureAvailability` y `EnsureFeatureAvailable` aplican configuración técnica
después de autorización, cubriendo calendario, operaciones y exportaciones.
`StatusState` reutiliza composición de página/bloque; `OfflineGuard` conserva la
página montada y recupera foco sin reenviar operaciones. Contratos, límites y
activación: [STATUS_PAGES.md](STATUS_PAGES.md).

Los recursos de estados se ajustan a Shadcn Dashboard: SVG de mantenimiento
alojado localmente (200 px en página, 144 px en bloque), SVG de bloqueo
(160 × 58 px) y WifiOff de Lucide (16 px en contenedor de 32 px). La vista Blade
global comparte el SVG y tamaño de página; no se modifican contratos ni lógica.

## Formulario de actividades simplificado — 2026-10-15

`CompetitionRequest` exige una fecha y deriva en servidor el año, la fecha final
(igual a la seleccionada), la precisión exacta y el organizador (siglas de la
federación de la actividad). La federación permanece inmutable al editar.
El alcance solo se exige cuando `types` contiene `national`; de lo contrario se
limpia. El motivo solo se exige para `cancelled` y se limpia en otros estados.
El catálogo compartido incluye `pending` (Pendiente), sin cambiar el estado
inicial `planned`.

El formulario Inertia no envía los campos retirados de seguimiento ni las
cantidades previstas; los endpoints rechazan su presencia, incluso nula.
Las columnas históricas permanecen para importaciones, consultas y reportes.
Las fechas anteriores se normalizan al guardar desde el formulario; no hay
migración destructiva. Los cambios siguen registrándose en la auditoría.

## Adjuntos de actividades sin clasificación — 2026-10-15

La pestaña Documentos concentra carga y consulta. `competitions.documents.store`
recibe un único `document` (PDF/JPG/PNG/WEBP, máximo 10 MB), exige
`competitions.update`, aislamiento federativo y disponibilidad del calendario.
El formulario principal rechaza `documents` y ya no recibe props documentales.

`SportsDocuments::attach` crea un registro independiente con `type = null` y
almacenamiento privado; registro y auditoría son transaccionales y el archivo
nuevo se elimina ante fallos. Las descargas conservan la comprobación de dueño,
permisos y las cabeceras privadas existentes. La auditoría documental solo es
visible para quienes pueden consultar documentos. Los adjuntos existentes
mantienen sus nombres y contenido, sin mostrar su clasificación en actividades.
La migración permite `type` nulo y conserva el índice único por dueño/tipo para
los documentos clasificados de federaciones y atletas. La reversión se detiene
si existen adjuntos sin clasificación para evitar pérdida de datos.

## Pestañas de actividades y selección por página — 2026-10-15

La ficha de actividad expone `activeTab` desde Laravel, derivado de `tab` y
limitado a `general`, `participants`, `results`, `expenses` y `documents`, según
los permisos del usuario. Valores desconocidos o inaccesibles usan `general`.
Las pestañas controladas navegan mediante Inertia GET, preservando estado,
scroll y otros parámetros, siguiendo el patrón de Asignaciones. Los retornos
existentes con `back()` conservan el contexto; la carga documental redirige a
la ficha con `tab=documents`.

El modal de inscripción utiliza la variante `wide` (1280 px / 95dvh en escritorio,
pantalla completa en móvil), sin alterar las otras variantes. La selección
masiva opera sobre candidatos elegibles visibles y preserva otras páginas y
filtros, con estado parcial y máximo de 100 atletas. Las tarjetas usan botones
con `aria-pressed`; los retirados siguen excluidos. La selección mantiene los
pasos de revisión y la confirmación para descartar el borrador.


### Activity panels: authenticated captures and loading

`panel-loading.tsx` uses the generated registry, viewport breakpoints and captured
height. `Show` immediately renders the destination skeleton during Inertia GET,
reserves the previous panel height, and releases it when the destination is ready.
Convocation, trials and expenses report completion of their first data request,
including errors; later searches retain previous rows. AbortController prevents
obsolete queries from applying results. Visit identities prevent an older
navigation from clearing the latest loading indicator. Expense drafts remain
mounted and submissions keep their existing processing indicators.

Filters outside existing cards use the shared local `FiltersCard`: opaque white,
border and padding, `dark:bg-card`, responsive controls. Skeletons expose
`aria-busy`, a polite loading status and reduced-motion overrides.

Regeneration (inside the Laradock project, with the Node PATH from AGENTS.md):

1. Run `pnpm build` so the authenticated local application serves current components.
2. Start Chrome with an isolated temporary profile and a local remote-debugging
   port; sign in normally using a local development account. Keep the profile,
   endpoint and session outside version control. Expose CDP only to the local
   workspace if Docker needs a relay, and close it after capture.
3. Set `BONEYARD_CDP` to that browser's CDP endpoint and run `pnpm bones:build`.
   The endpoint is read from the environment, never embedded in source. When the
   workspace cannot resolve the application hostname to nginx, set
   `BONEYARD_UPSTREAM=http://nginx`; authenticated requests retain the application
   Host header. No protected route is made public.
4. Commit/review the five `.bones.json` files and generated `registry.ts` when
   commits are requested. Never edit their content manually. Rebuild the app.
5. Sign out and destroy the temporary browser profile/relay.

`boneyard.config.json` captures activity 4 at 375, 768 and 1280 px. The capture
script uses the official CLI and authenticated CDP context. Browser-only fictional
responses in `scripts/competition-bones-fixtures.mjs` fill actual components;
there are no fixture endpoints, database writes or duplicate skeleton layouts.
The adapter excludes hidden force-mounted panels from discovery (Boneyard 1.10
otherwise overwrites visible captures with empty bones) and fetches build assets
through the same context for Chrome local-network restrictions. It validates all
15 snapshots before succeeding. Ordinary application navigation uses neither
adapter nor fixtures. Vite capture can use the same isolated CDP environment;
the scripted CLI is the repeatable path that applies those fixtures.


### Tipos de competencia y compatibilidad territorial (2026-10-16)

El formulario usa únicamente `types`: Municipal, Departamental, Regional,
Nacional, Internacional, Abierto, Clasificatorio y Oficial. Todos admiten
selección simultánea. No envía `scope` ni muestra Alcance territorial, y Nacional
no activa campos ni validación condicional. Laravel valida el catálogo, valores
distintos y un máximo igual a su tamaño.

Se conserva `scope` como proyección interna de compatibilidad para puntajes e
importaciones existentes. El servidor ignora cualquier alcance enviado: conserva
el anterior mientras siga entre los tipos territoriales seleccionados; si no,
deriva el último nivel disponible en orden Municipal, Departamental, Regional,
Nacional, Internacional, o null si no hay ninguno. No se modifica la política de
puntajes. `typeCodes()` incorpora el alcance legado para presentarlo en el mismo
grupo al consultar/editar, sin cambiar registros hasta guardarlos. La auditoría
conserva antes/después. Exportaciones muestran todos los tipos territoriales y
el informe anual reconoce Internacional también desde `types`.

## Calendarios compartidos

`components/ui/calendar.tsx` concentra el diseño de los calendarios de días,
con `react-day-picker` y selectores Radix locales. Usa español, domingo como
inicio de semana, mes/año y navegación derecha por defecto, y límites del
perfil histórico calculados por Laravel. Elimina la hoja global de DayPicker: cuadrícula, botones,
rangos, foco y estados utilizan tokens del tema y clases locales.

Las variantes de https://shadcndashboard.dev/components/calendar se componen
con la misma API tipada de DayPicker:

| Referencia | Configuración de `Calendar` |
|---|---|
| Calendar-01 estándar | `captionLayout="label" navigationPosition="around"`; admite `mode="single"` o `mode="multiple"` |
| Calendar-05 mes/año | `captionLayout="dropdown"` (predeterminado); `hideNavigation` reproduce la variante sin flechas |
| Calendar-06 sin fines de semana | `disableWeekends`; combina los bloqueos existentes y excluye fechas deshabilitadas en rangos por defecto |
| Calendar-09 rango personalizado | `mode="range"`, `selected` y `onSelect`; extremos circulares y franja continua con tokens del tema |
| Calendar-10 navegación derecha | `navigationPosition="right"` (predeterminado), combinable con las anteriores |

Se conservan los contratos de DayPicker para `month`/`onMonthChange`,
`startMonth`/`endMonth`, `disabled`, `excludeDisabled`, componentes y formatos.
Un consumidor de rangos puede configurar explícitamente `excludeDisabled`.

`DatePicker` reutiliza esta base en todos los `RecordField type="date"`:
nacimiento, competencia e ingreso. Mantiene valores locales `yyyy-MM-dd`,
limpieza, errores y cierre tras seleccionar. `YearPicker` comparte la apariencia
de la cabecera y sus flechas a la derecha; conserva cuadrícula de doce años,
mínimo y máximo del perfil correspondiente, con propiedades explícitas para
usos más restringidos.

`DateRangePicker` recibe `{ from: string, to: string }` y errores independientes.
Los botones Inicio/Fin eligen el extremo que se edita; seleccionar Inicio pasa
a Fin y seleccionar Fin cierra el popover. Permite limpiar cada extremo sin
alterar el otro, conserva rangos de un día y bloquea fechas invertidas. El
popover mantiene el ancho del calendario. En membresías se conecta a
`joined_on`/`left_on` mediante una única actualización del formulario; el alta
individual o por lote conserva solo ingreso. Las etiquetas opcionales usan
`fieldLabel`. El servidor conserva la validación y autorización existentes.


## Límites dinámicos de fechas y años — 2026-10-18

`App\Support\DateLimits` calcula los límites desde la fecha de Laravel y los
comparte como `dateLimits` en Inertia. Cada perfil contiene `minDate` y `maxDate`
en formato `yyyy-MM-dd`. `AppLayout` proporciona estos perfiles a los controles
mediante `DateLimitsProvider`; las fixtures independientes deben proporcionar
límites explícitos. No se calculan ventanas duplicadas en JavaScript.

| Perfil | Mínimo | Máximo | Usos |
|---|---|---|---|
| `history` | 1 de enero del año actual menos 10 | 31 de diciembre del año actual | Membresías, informes, logros, estados y presupuesto |
| `planning` | 1 de enero del año actual menos 10 | 31 de diciembre del año actual más 2 | Competencias, filtros y exportaciones del calendario |
| `birth` | 1 de enero del año actual menos 80 | Hoy | Nacimiento de atletas |

En 2026 corresponden a 2016–2026, 2016–2028 y 1946–hoy. Las ventanas avanzan con
el cambio de año. Las reglas de fecha y año usan los mismos perfiles que los
selectores; los mensajes muestran los límites vigentes. Las importaciones XLSX
mantienen su máximo adicional de año anterior y el conjunto documental conserva
su restricción a 2026, intersectada con la ventana vigente.

`DatePicker` admite `dateProfile` y `minDate`/`maxDate`; `DateRangePicker` admite
`minDate`/`maxDate` y por defecto usa historial. `RecordField` transmite límites
y perfil, y `type="year"` reutiliza YearPicker para logros, estados y presupuesto.
`YearPicker` admite `minYear`/`maxYear` y perfil, sin valores generales 1900/2100.
`Calendar` limita tanto la navegación como los días seleccionables; combina
estos límites con fines de semana y otras fechas deshabilitadas.

Los valores anteriores fuera de ventana permanecen visibles y pueden enviarse
sin cambios al editar otros campos. La excepción de validación compara con el
valor persistido en el modelo vinculado a la ruta o en el registro anual del
atleta correspondiente. No se admite crear un registro con ese valor ni cambiarlo
por otro fuera del rango. En una competencia, conservar la fecha de inicio
conserva también su fecha de fin persistida. Los controles muestran el mes o
página de años permitidos más cercano al abrirse; no amplían las opciones por
contener un valor antiguo. No hay migraciones ni eliminación de registros.


## Rango del calendario de competencias — 2026-10-18

El listado de competencias sustituye Año/Mes por un único `DateRangePicker`
«Período», en modo `compact`: sin cabecera de extremos, primer clic para inicio
y segundo para fin, con limpieza del período completo. El modo de membresías
conserva la edición independiente de extremos. El estado editable conserva las cadenas
`yyyy-MM-dd`; el filtro aplicado usa `filters.from`/`filters.to`, junto con nombre
y federación. El rango ocupa las dos columnas anteriores en escritorio y ancho
completo en móvil. Solo se aplica mediante «Consultar calendario». Los límites
son los del perfil `planning`; ambos extremos son obligatorios y se admite un
solo día. Se muestran errores independientes y se conserva el borrador inválido.

`CalendarPeriod::fromRequest` es el normalizador compartido por el listado y las
exportaciones. Sin parámetros temporales devuelve el año actual completo.
Conserva los enlaces `year`/`month`, incluidos meses de años bisiestos. La
presencia de `from` o `to` activa el contrato nuevo, que exige ambos extremos y
tiene prioridad sobre año/mes; un extremo vacío no vuelve al valor predeterminado.

`Competition::inDateRange` consulta intersección inclusiva de inicio/fin y usa
inicio como fin cuando falta este último. Las actividades sin fecha se incluyen
si `calendar_year` está entre los años del rango y siguen en su bloque separado.
`inPeriod` conserva su firma anterior y delega en esta misma consulta.
El alcance federativo, las autorizaciones y la búsqueda de texto literal se
mantienen antes de paginar/exportar.

Ambos paginadores adjuntan los filtros normalizados y la página del otro bloque.
La navegación Inertia conserva el estado de filtros y anexos seleccionados.
Los enlaces de descarga usan los filtros aplicados, no un borrador sin consultar.
`FederationCalendarExport::build` recibe federación, `from`, `to`, anexos y nombre;
el resultado contiene `from`, `to`, `period_label` y secciones. Excel y PDF muestran
el período completo y lo incluyen en sus nombres de descarga. Las exportaciones
conservan todos los registros coincidentes y sus anexos autorizados.


## Formulario e identificación de atletas — 2026-10-19

El formulario recibe la federación y la muestra sin edición de disciplina.
Laravel deriva `discipline` desde la categoría; sin categoría conserva la
disciplina anterior o utiliza el nombre federativo en altas. Se admiten todas
las categorías autorizadas de esa federación, sin filtro de texto manual.

La edad visible se deriva de `birth_date` y `dateLimits.birth.maxDate`, sin
conversiones UTC. `registered_age` expone exclusivamente en edición el valor
manual persistido. El formulario lo conserva al elegir/limpiar nacimiento;
Laravel excluye la edad enviada cuando hay nacimiento y el accessor calcula
los años completos usando `today()`. `RecordField.readOnly` permite consultar
y enfocar la edad derivada. Las acciones se alinean a la derecha.

`identification_type` usa las mismas claves del catálogo documental: `identity`,
`passport`, `birth_certificate`. Tipo y adjunto son opcionales; Cédula requiere
número. Solo se acepta subir el tipo seleccionado, además del aval independiente.
Cambiar de tipo descarta archivos nuevos pendientes, nunca los guardados; el
número anterior se conserva pero no admite escrituras ni se presenta en ficha
o PDF cuando no se selecciona Cédula. `has_passport` permanece como dato legado
sin nuevas escrituras desde el formulario. Los imports conservan su contrato
y reconocen `identity_number` como Cédula. Se mantienen almacenamiento privado,
permisos y validación de extensión/MIME/tamaño.

`AthleteTransferRequest` exige `athletes.update` y `federations.access-all`;
el POST federativo usa bindings acotados y Wayfinder. `AthleteTransfer` bloquea
al atleta y realiza una transacción con cierre de membresías de origen, estado
anual inactivo en origen, cambio de federación y apertura de estado en destino.
Conserva ID, estado deportivo, alto rendimiento, documentos y procedencia de
logros/resultados; limpia categoría y registra el movimiento en `athlete_transfers`.
Rechaza origen obsoleto, mismo destino, claves históricas en conflicto y membresías
abiertas con ingreso futuro. Un error revierte todos los cambios.

El modal exige guardar o descartar el borrador principal; permite observación
opcional y devuelve foco al activador. Estados anuales y logros de otra federación
son históricos de consulta; no se presentan sus acciones de edición y el servidor
impide reubicar logros históricos mediante su endpoint de actualización. Las
descargas pasan inmediatamente a las rutas y permisos de destino.


## Inscripciones por atleta — 2026-10-24

Convocatoria devuelve las inscripciones de los participantes de cada página
con prueba, categoría, modalidad, tipo y existencia de resultados, mediante
consultas agrupadas. `PATCH competitions/{competition}/participants/{participant}/trials`
recibe `add_trial_ids` y `remove_trial_ids`: aplica diferencias explícitas,
conserva otras asignaciones concurrentes y no modifica estados ni equipos.
Valida ámbito y tipo, bloquea la competencia y vuelve a validar dentro de la
transacción. Las eliminaciones sin resultados borran integrantes antes de la
inscripción; cualquier resultado bloquea el lote completo. Se audita como
`participant-trials`. No requiere migraciones.

El modal del atleta mantiene un borrador local de inscripciones y resultados.
El selector no escribe al seleccionar; Guardar cambios confirma el conjunto en
el endpoint worksheet. El PATCH de diferencias anterior permanece disponible
para otros consumidores. Equipos conserva el editor paginado de nómina para
creación y edición.


## Solicitudes presupuestarias de actividades — 2026-10-24

`competition_budget_requests` registra actividad, solicitante, moneda, monto
exacto, copia JSON del detalle enviado, observaciones, estado, revisión y una
asignación generada opcional. Los estados son pending, approved y rejected.
No representa dinero disponible: solo la asignación aceptada conserva ese papel.

`EventBudgetRequests` agrega gastos planned guardados, no anulados y sin
asignación, en todas las páginas. Excluye gastos cubiertos por solicitudes
pendientes o aprobadas cuya asignación siga vigente. Envía una solicitud por
moneda y compara el monto mostrado con el total recalculado.
Bloquea la competencia y usa UUID único para evitar duplicados y reenvíos.
Las correcciones posteriores no alteran el detalle histórico de la petición.

La revisión requiere budget.create + budget.view-all; la creación de petición
requiere competition-expenses.manage y ámbito federativo. La consulta permite
permisos financieros o de gastos con alcance federativo. El IND recibe una
notificación interna de base de datos. No se envían correos.

Aprobar reutiliza BudgetAllocationController: valida solicitud pendiente,
federación, monto equivalente exacto y cuenta activa NIO o USD; crea una
asignación pending y registra su relación y revisor en la misma transacción.
Aceptar la asignación bloquea primero su competencia y después la asignación,
como el servicio de gastos. Vincula los gastos originales que sigan planned,
sin asignación y activos, con moneda compatible o conversión registrada; aumenta lock_version y no crea cargos.
Anular sin consumo libera esas previsiones. Los gastos realizados conservan
la conciliación explícita existente. Las operaciones se auditan y los eventos
presupuestarios del calendario se ocultan a usuarios sin acceso a gastos.

La solicitud conserva su moneda original. Al aprobar con otra moneda se aplica
1 USD = C$ 36.6243 y se guarda exchange_rate en la asignación. El servidor
calcula y valida la equivalencia en centavos. Saldo y movimientos usan la moneda
de la cuenta; el gasto conserva la suya. Los cargos del detalle original
distribuyen el redondeo para coincidir con el total convertido. Una anulación
revierte el importe del cargo histórico, sin volver a convertirlo.

## Estados visuales financieros

La regla compartida de colores, paleta pastel y estados confirmados/borradores
se documenta en [UI_STATUS_COLORS.md](UI_STATUS_COLORS.md). Badge ofrece
warning/danger/success y financial-status centraliza su correspondencia.
Los totales de Gastos se agrupan por concepto con monedas separadas y conservan
los importes globales del backend. No se infiere cobertura desde presupuestos
previstos ni desde cambios locales sin guardar.

## Columnas de exportación del calendario

FederationCalendarExport proporciona el mismo esquema de diez columnas para
PDF y Excel, alineado con el formulario de actividades. Fecha combina intervalos
históricos sin exponer date_precision. Las categorías cargan su base en lote y
muestran el mismo descriptor de tipo que el selector; las pruebas/notas legadas
son respaldo solo cuando no existen categorías seleccionadas. Tipos de
competencia usa TYPES completo y typeCodes para conservar alcance histórico.
Los anexos y sus permisos mantienen su contrato.

En PDF, campos del calendario con más de 600 caracteres u ocho saltos de línea
se incluyen completos como detalle numerado después de la tabla, con referencia
en su celda. Esto evita que Dompdf recorte una fila más alta que la página.
Excel conserva los valores completos en sus celdas con ajuste de texto. Ambos
formatos mantienen contenido literal y escape de datos.

### Conteos del calendario

`CompetitionController::index` expone `activityCounts`: `total`, `pending`,
`planned`, `completed`, `suspended` y `cancelled`, siempre numéricos.
Una consulta agrupada por estado sobre una copia de la consulta autorizada y
filtrada calcula el resumen antes de paginar. Incluye actividades sin fecha
según las reglas de período existentes. React suma los estados para las tarjetas;
los filtros locales sin aplicar no recalculan los valores del servidor.

### Comparación interanual del calendario

El resumen conserva `activityCounts` y añade `activityComparison` con `from`,
`to` y `counts` (la misma estructura numérica por estado y total). Los extremos
se desplazan un año sin desbordar días bisiestos. Dos consultas agrupadas parten
de la misma consulta autorizada, búsqueda y federación; cada una aplica su rango
antes de contar, sin paginación ni consultas por tarjeta. Los intervalos y las
actividades sin fecha conservan las reglas de `inDateRange`.

React suma los estados de cada grupo antes de calcular la variación porcentual.
La comparación usa conteos persistidos por estado actual, sin reconstruir estados
históricos a una fecha de corte ni extrapolar períodos aún incompletos. El período
anterior se puede consultar para el cálculo aunque quede antes del mínimo del
selector; no se altera el rango solicitado ni la validación de filtros.

### Estado y alcance federativo del calendario

`filters.status` admite los cinco estados de Competition o null (todos). Se
valida en listado y exportaciones, y se aplica antes de listas, conteos y
comparación interanual; paginación y descargas conservan solo filtros aplicados.
El generador compartido admite un estado opcional al final de su firma para
mantener llamadas existentes y filtrar también los anexos de los eventos.

El permiso efectivo `federations.access-all` controla el selector y si se acepta
`federation_id` en el calendario. Sin él se ignora el parámetro y se devuelve null;
la consulta siempre se limita a las federaciones asignadas. No se usan nombres
de roles. Con una federación la descarga la selecciona automáticamente; con
varias asignadas y sin acceso global, el diálogo exige elegir una autorizada.
La ruta de descarga mantiene la autorización federativa del backend. Con acceso
global se conserva la exigencia de aplicar una federación para descargar.


## Convocatoria compacta y resultados contextuales — 2026-10-27

Convocation presenta tarjetas de 240–280 px con altura según contenido y filas
compactas de categoría, disciplina, estado del evento y cantidad de pruebas
distintas, incluidas las colectivas. El botón de acciones tiene borde, fondo
sutil e icono de 20 px dentro de un área de interacción de 36 px.
El endpoint paginado de participantes añade `discipline: string | null` desde
la relación de atleta ya precargada; no hay nuevas consultas por tarjeta.
El menú Radix abre Pruebas o Editar participación y recupera el foco al cerrar.
El personal acompañante se administra con un único modal que cambia entre
listado, registro, edición y convocatoria, conservando búsqueda y página.

ParticipantTrials carga una hoja paginada y mantiene selección y filas editadas
en estado local. El selector remoto solo consulta opciones al abrir; seleccionar,
deseleccionar y escribir no envían mutaciones. Los borradores sobreviven al buscar,
paginar resultados, expandir detalles o deseleccionar y reactivar una prueba.
La tabla presenta una fila por resultado, o una fila vacía si una inscripción
no tiene resultados. Las pruebas nuevas aparecen como pendientes. Agregar
resultado permite nuevas fases/intentos para cualquier inscripción seleccionada
o equipo existente. Los campos adicionales viven en una sección de la fila.
La primera columna es fija y la tabla desplaza horizontalmente dentro del modal.
El estilo de hoja de cálculo está acotado a esta vista: padding de 4 px, controles
rectangulares de 28 px y líneas finas entre celdas, con errores que pueden ampliar
la fila. Prueba usa ellipsis y tooltip con nombre completo. Las acciones de fila
son iconos en una sola línea con Tooltip local, aria-label y estado expandido;
su área es de 28 px en escritorio y al menos 36 px en móvil o puntero grueso.
Los campos adicionales usan menor separación sin modificar Input/Select globales.

La hoja filtra escritura y pegado de intento/posición a dígitos y de marca a
14 dígitos enteros y hasta 4 decimales con punto. La validación local al salir
de una fila y antes de guardar revisa todos los borradores activos, incluidos
los de otras páginas: fase, enteros positivos, marca, unidad condicional,
longitudes y medalla final. Las puntuaciones conservan su contrato de texto.
Las filas nuevas vacías se omiten. Los errores locales y de servidor se asocian
por su clave interna, pero los mensajes muestran nombres legibles de los campos.
Los errores se corrigen por campo sin limpiar los de otras filas. Al intentar
guardar con errores o ante un fallo de servidor/conexión se muestra una única
notificación Radix Toast arriba a la derecha, durante 6 segundos, con pausa por
hover/foco, cierre manual y anuncio accesible sin desplazar el foco. La
validación al salir de una celda mantiene solo sus errores en línea. Cada nuevo
fallo reemplaza la notificación y reinicia el tiempo. Los errores generales de
negocio conservan su mensaje legible; las respuestas inesperadas usan un texto
seguro sin mostrar contenido técnico. El borrador y la clave de reintento se
conservan.

Modal admite un slot opcional de notificaciones fuera del contenido desplazable.
ResultNotification mantiene el viewport dentro del ámbito de foco del Dialog y
usa un popover manual de la plataforma como top layer para que su posición fija
sea relativa a la pantalla y escape del transform del modal. La temporización,
pausa, anuncio, cierre y navegación pertenecen a Radix Toast. El viewport no
participa en el layout y la tarjeta no genera un segundo modal ni descarta el
borrador al recibir interacciones. No se modifica el comportamiento de los otros
modales ni se instala un sistema global de notificaciones.
CompetitionResultRules comparte los nombres legibles con la validación anidada
del controlador y la validación transaccional del servicio; las claves de
respuesta permanecen intactas para asociar cada error con su campo.

### Contrato de la hoja de resultados

GET `competitions/{competition}/participants/{participant}/worksheet` usa
competitions.view y devuelve filas paginadas de 12 registros, cada una con key,
entry y result (null para inscripciones sin resultados), más entries con todas
las inscripciones y sus integrantes para los selectores. Cada fila añade
linked_history (ID, atleta y año), can_delete_result y delete_block_reason.
Los vínculos se consultan en lote solo para los resultados de esa página y
dentro de la federación de la competencia. La consulta hace LEFT
JOIN sobre resultados y obtiene únicamente los resultados de la página; no
descarga todo el historial del atleta para paginar en React.

PATCH a la misma URL usa competitions.update y recibe request_key UUID,
add_trial_ids, remove_trial_ids, delete_result_ids opcional (vacío por defecto)
y rows indexadas por claves estables. Cada fila
incluye id de resultado existente o null, entry_id cuando ya existe la
participación, trial_id y los campos actuales de resultados. Solo se envían
filas nuevas con datos o filas existentes modificadas; las vacías no generan
resultados. Los endpoints previos permanecen disponibles; la pestaña general
incorpora la hoja por prueba descrita más adelante.

CompetitionWorksheet bloquea la competencia dentro de una transacción,
comprueba reintentos mediante request_key y huella en la auditoría existente,
aplica diferencias de pruebas individuales y crea, modifica o elimina resultados.
Antes de borrar valida todos los IDs y el ámbito autorizado por competitions.update.
Elimina solo resultados, conservando las inscripciones y el historial manual.
Los IDs deben ser únicos y no pueden aparecer simultáneamente en edición y
eliminación. La auditoría conserva snapshots de resultados eliminados y sus IDs.
Valida ámbito, pertenencia del resultado y participación, retirados,
reconocimientos colectivos y bajas sin resultados. La unicidad de medallas se
comprueba contra el estado final del lote para permitir trasladarlas entre
filas sin depender del orden. Cualquier error revierte inscripciones, filas y
auditoría. CompetitionResultRules comparte campos y reglas deportivas con
CompetitionRecordRequest; las rutas anteriores conservan su comportamiento.

Guardar cambios cierra la hoja solo después del éxito y refresca la convocatoria,
conservando sus filtros y página. Los errores se muestran junto al campo sin
perder el borrador; los de detalles abren su sección. Cerrar o navegar con cambios
pendientes exige confirmar. La misma clave se conserva para reintentar el mismo
contenido sin duplicar resultados. No hay tablas ni migraciones nuevas; se audita
como participant-worksheet. La generación UUID reutiliza operationKey, extraída
sin cambios del editor de gastos, compatible con el HTTP local de desarrollo.

La papelera de un resultado guardado abre el diálogo local con role=alertdialog,
con foco inicial en Cancelar, Escape y restauración del foco a la acción de fila.
La confirmación reemplaza el confirm nativo de borrado.
Informa del alcance compartido del equipo; nunca elimina historial manual. Marca la fila como Eliminación
pendiente, deshabilita su captura y ofrece Deshacer. Las filas pendientes se
conservan entre páginas, pero no se validan ni se envían como ediciones. Guardar
aplica el lote completo; eliminar el último resultado deja la inscripción con
una fila vacía en la siguiente lectura. Los inputs indican el dato esperado mediante
placeholders descriptivos, sin valores de ejemplo, manteniendo etiquetas accesibles y opcionalidad; RecordField admite
placeholder opcional sin modificar sus demás consumidores.

Los bones de convocatoria se capturan desde el DOM real con Boneyard; el harness
también captura la tabla en ambos temas y los tres breakpoints. No se generan
skeletons manuales ni se hacen públicas rutas autenticadas.


## Captura por prueba y varias inscripciones colectivas — 2026-10-28

TrialBrowser presenta tarjetas compactas con nombre truncado, categoría,
modalidad, tipo y conteos de equipos/atletas inscritos y resultados. El menú
ellipsis abre Inscripciones y resultados o Editar. En convocatoria la acción
Editar mantiene el icono y abre el formulario existente.

ParticipantTrials admite dos contextos explícitos: participante o prueba. La
hoja por prueba usa Atleta o equipo como primera columna fija y reutiliza filas,
detalles, placeholders, validación local, borradores, eliminación pendiente,
Deshacer, diálogo de confirmación y notificaciones temporales de convocatoria.
Los borradores permanecen al buscar y paginar. La lista de inscripciones se
actualiza al volver de un editor sin sobrescribir valores editados; también
actualiza nombres y metadatos de las filas pendientes.

GET/PATCH competitions/{competition}/trials/{trial}/worksheet conservan los
permisos competitions.view/update y el aislamiento federativo del calendario.
La lectura usa CompetitionWorksheetRead, compartido con la hoja del atleta:
filas paginadas de 12, una por resultado o inscripción vacía, búsqueda por nombre
de inscripción, disponibilidad de borrado y motivo de bloqueo por permisos. Las opciones de inscripciones se devuelven como
metadatos; no se descargan todos sus resultados para paginar en el frontend.

El PATCH por prueba admite request_key, delete_result_ids y rows con entry_id
obligatorio perteneciente a esa prueba. CompetitionWorksheet comparte la misma
transacción, bloqueos, reglas, borrado de resultados y auditoría para ambos
contextos, con ámbito de entradas definido por participante o por prueba. No
se simula un atleta para los equipos. El ámbito de prueba se incorpora a la
huella y usa la acción trial-worksheet; se preservan las huellas de reintento
del contrato anterior por participante. Las medallas son únicas por inscripción
y reconocimiento, permitiendo resultados independientes de distintos equipos.

Inscribir equipo, Inscribir atletas y Editar nómina
cambian el contenido del mismo modal. Sus guardados usan los endpoints existentes
y son independientes del Guardar cambios de resultados. La edición de nómina
conserva búsqueda, paginación, selección y aviso de descarte; se bloquea cuando
la inscripción ya tiene resultados. La inscripción individual múltiple reutiliza
el endpoint bulk y evita repetir atletas ya inscritos. La selección de referencia
no identifica de forma única a una inscripción: varios grupos pueden usarla,
con nombres, nóminas y resultados propios. No hay un máximo global de un equipo;
se conserva el límite técnico existente de 100 integrantes por envío. Los
conteos y opciones se vuelven a consultar tras cada operación confirmada.

Los skeletons del panel results se regeneran con snapshotBones desde las tres
tarjetas de demostración, a 375/768/1280; no se editan manualmente sus geometrías.

### Nómina compacta de equipos — 2026-11-01

El editor de equipos reutiliza MultiSelect con búsqueda y paginación remotas,
estados de carga/error y opciones deshabilitadas. Las extensiones son opcionales:
los selectores de bancos y canales conservan su presentación predeterminada.
Los integrantes seleccionados se muestran como tags eliminables; sus nombres
se conservan en el estado local entre páginas y búsquedas. El alta y la baja
solo modifican el borrador hasta Guardar nómina, mediante los endpoints actuales.
El modal usa ancho compacto durante la nómina y recupera el ancho de la hoja
al volver; el componente de resultados permanece montado y conserva su borrador.
El flujo individual conserva su selector y sus restricciones actuales.


### Detalles compactos y ayudas de captura — 2026-11-01

WorksheetRow distribuye puntuaciones, rival/representación y selectores antes
de Observaciones, que ocupa el ancho completo con dos líneas iniciales y
redimensionado vertical. RecordField permite rows opcional (predeterminado 4)
para conservar los demás formularios. Los buscadores de inscripción individual
y convocatoria masiva conservan sus controles sin FiltersCard exterior.
TrialForm explica la modalidad como clasificación opcional del catálogo,
distinta de Individual/Equipo. La ayuda de declaración previa se retiró con
la función completa el 2026-11-01, según la decisión posterior. No cambian contratos ni reglas de inscripción/resultados.


### Historial y resultados independientes — 2026-11-01

Se retira la vinculación manual de declaraciones previas: sin acción, formulario,
endpoint POST reconcile, rutas Wayfinder, legacyPerformances, can_reconcile ni
linked_history en la lectura. competition_result_id desaparece del modelo y
de la tabla de historial mediante una migración nueva, sin alterar las anteriores.
Las actividades gestionadas generan resultados desde sus inscripciones; los
logros antiguos se capturan manualmente sin reconstruir sus actividades. No se
crean copias ni hay un bloqueo automático por año. Reportes y puntuaciones
conservan sus reglas habituales sobre ambas fuentes independientes.

La migración inspecciona todos los vínculos antes de modificar datos y admite
solo el duplicado identificado por la fuente athlete-points-flow-demo-v1,
referencia history-1, contenido original y pertenencia al resultado de oro
del mismo atleta/federación/año. Un vínculo desconocido o registro editado
detiene todo el retiro. El duplicado autorizado y su referencia de procedencia
se eliminan transaccionalmente; se actualiza el manifiesto de demostración y
se audita el contenido anterior completo. El resultado y las auditorías previas
se conservan. down restaura la columna vacía, no recrea el duplicado eliminado.
Los seeders no vuelven a generar ese duplicado. Eliminar resultados ahora
requiere competitions.update, preserva el historial y mantiene inscripciones,
reintentos, ámbito federativo y reversión completa del lote.


### Vista previa temporal por HTTPS — 2026-11-01

Cloudflare Quick Tunnel puede compartir Nginx sin abrir puertos adicionales.
TRUSTED_PROXIES configura una lista explícita en config/trustedproxy.php, vacía
por defecto. El middleware confía solo en protocolo e IP de esos proxies, no
en el Host reenviado. El vhost conserva el Host público; recursos, redirecciones
y cookies usan HTTPS mientras el dominio .test conserva el acceso local.
La utilidad de esta máquina y su restauración se documentan en LOCAL_PREVIEW.md;
credenciales, dominios temporales y estado privado permanecen fuera de Git.


### Encabezados Excel y ayuda de exportación — 2026-11-01

ReportBranding genera un encabezado común para calendario e informe anual
y todas sus hojas: logos centrados IND–federación, título de 16 pt, federación,
período/año y título de sección. Las imágenes preservan proporciones con límite
55 px de alto y 180 px de ancho; el grupo usa los anchos efectivos de columnas,
sin coordenadas fijas. Un logo ausente no reserva un hueco. Se reservan alturas
para los textos y la fila de logos; los títulos se escriben como texto literal.

TABLE_HEADER_ROW=7 define encabezados de columnas y datos desde fila 8. Cada
exportador mantiene datos y anchos propios, y el encabezado compartido ajusta
congelado, autofiltro, área de impresión y repetición de filas. Las plantillas
PDF e importación histórica no se modifican.

El menú de exportación del calendario usa Tooltip local en un contenedor
enfocable cuando el botón está deshabilitado. Explica falta de federación,
filtros pendientes, carga o indisponibilidad sin permitir abrir el menú.
Con filtros editados debe consultarse antes de descargar; las URLs conservan
únicamente los filtros aplicados. Se mantienen permisos y selección de
federación en el diálogo para usuarios limitados con varias federaciones.


### Descargas individuales de calendario — 2026-11-01

Las rutas federations.calendar.pdf/excel exportan un único tipo de reporte.
Sin include se genera Calendario; include admite como máximo una opción
participants, results o expenses. Se rechazan combinaciones tanto en la
validación HTTP como en el servicio. Gastos conserva exclusivamente sus tres
secciones: listado, financiación y totales. Ya no se agrega Calendario a los
otros reportes. Cada solicitud construye secciones nuevas y carga solo las
relaciones del tipo elegido, manteniendo rango, nombre, estado y ámbito.

El payload identifica type, title y note; títulos de Excel/PDF, metadatos,
pie y nombre de archivo reflejan el tipo elegido. El diálogo describe solo
ese contenido. El permiso financiero sigue siendo obligatorio para expenses.
Se conserva el encabezado compartido y no cambian informe anual ni importación.


### Visualización del informe anual — 2026-11-02

El informe anual usa Recharts 3 para una dona del estado de atletas y barras
de medallas, dentro de un componente específico de presentación. Los gráficos
derivan de las mismas propiedades consolidadas de Inertia y no realizan
consultas adicionales ni modifican el cálculo del backend. Cards y pestañas
Radix locales separan resumen, atletas, resultados y presupuesto. Las leyendas
textuales conservan cantidades y porcentajes accesibles; los gráficos vacíos
no simulan actividad. Exportaciones e importación mantienen sus rutas y flujos.


### Gráficos del PDF anual — 2026-11-02

`AnnualReportPdfCharts` transforma los conteos ya consolidados en dos SVG
deterministas embebidos como Data URI para Dompdf: dona de estados de atletas
y barras de medallas. La dona del 100 % usa un círculo completo; sin registros
no se produce imagen. No ejecuta consultas, no persiste archivos y no requiere
navegador ni servicios externos. Se mantienen deshabilitados recursos remotos,
JavaScript y PHP embebido. La plantilla usa CSS compatible y tablas de presentación
para la portada; el detalle y los textos extensos fluyen entre páginas A4.
La generación y los contratos del informe web y Excel permanecen independientes.

## Shared listing summaries

`SummaryCards` and `SummaryCard` in `resources/js/components/ui/summary-cards.tsx`
provide the compact budget-style presentation for federation, athlete, activity,
budget allocation/request, and annual report summaries. Modules retain their
calculations, formatting, icons, tones, comparisons, and accessible region names.
The component accepts a title, Lucide icon, tone, primary value, optional header
count, and optional secondary content; `valueSlot` preserves existing DOM hooks.

The local Card contains two equal columns, changing to four at `xl`. Two-row CSS
subgrids align headers and bodies within each visual row. Headers are at least
45px and bodies 76px, with 28px icons, 14px labels, 18px primary values, and 16px
horizontal padding. Content may wrap and grow; missing secondary content keeps
the minimum body space. Dashboard metrics and record content cards retain their
existing layouts. These summaries are outside the captured Boneyard panels.

## Athlete profile presentation

The profile consumes the existing authorized Inertia props. `athlete-profile.ts`
groups records by year without mutating them, aggregates only known manual
medal counts, and counts seasonal records by status. Unknown counts stay null;
missing years are not synthesized. Multiple federations in one year remain
separate timeline entries and separate records in the status distribution.
Recharts uses the existing theme tokens, with a medal table and status counts
as accessible text alternatives. Event results are excluded from manual totals.
The seasonal timeline retains existing edit actions and server validation.

## Athlete PDF report

`AthletePdfReport` derives presentation data from the existing authorized profile
payload. It groups historical records, counts seasonal records separately from
unique years, and sums known manual medals without folding in event awards.
Unknown values stay null. Coverage uses dated seasons, manual history and events.
The summary shows the latest eight recorded medal years; older years appear in
additional chart/table blocks. SVGs are generated on the server for Dompdf.
The annual PDF donut renderer accepts a center label while retaining its existing
annual-report default. Blade escapes all narrative and detail text. Generation
time uses America/Managua (UTC−06:00); application timezone is unchanged.
The route, authorization, download filename and private cache headers are retained.


## Administration account state and consultation

Admin user and role indexes expose paginated Inertia results, applied filters,
filter options and counts. Queries use relationship existence checks rather
than joins to avoid duplicated users/roles. Search treats `%`, `_` and `!`
literally and matches name/email case-insensitively. Counts include all applied
filters and ignore pagination; available permission count is catalog-wide.
SummaryCards retains the calendar visual contract without changing shared sizes.

`users.block` gates PATCH admin.users.status.update and GET
admin.users.status.history independently of users.update. blocked_at is nullable
and excluded from mass assignment. UserStatusRequest requires a reason on
blocking; the transition and user_account_changes insert share a transaction.
The Administrador role row is locked before the target user so concurrent block
checks serialize without cross-target deadlocks. The last enabled Administrador
and the acting account are protected. Identical transitions do not add history.

Login credentials require blocked_at=null. EnsureAccountEnabled runs in web
middleware before federation checks and route authorization, logs blocked users
out, invalidates their session and regenerates CSRF tokens. With the application's
database session driver, blocking deletes every target session and rotates the
remember token, so reactivation does not restore those sessions or old remember
cookies. Other session drivers still reject blocked accounts on requests, but
would need their own session revocation mechanism before being adopted.

Audit history records target, actor, action, reason and UTC timestamp. Target
foreign keys restrict deletion to retain the account's audit trail; deleted
actors become null. The dialog fetches 15 changes per page only when opened,
cancels obsolete requests, supports retry and never exposes reasons to the
blocked account at login. History timestamps are serialized as ISO UTC.


## Dashboard data sources — 2026-11-02

`DashboardController` calculates every value from persisted records; React only
formats and displays those props. Sports records include seeded/simulated data
within the authorized scope. Financial analytics separate real and simulated
records, displaying real records by default.

- `summary.federations`: all authorized federations with `federations.view`.
- `summary.activeAthletes`: authorized athletes currently marked active.
- `summary.monthlyActivities`: dated `Competition` records overlapping the
  current month, including cancelled/suspended records. This is a calendar
  inventory count, not a count of completed events. Undated records are excluded.
- `calendarSummary`: annual registered/completed/undated counts by
  `calendar_year`; upcoming starts from today through today + 30 days, inclusive,
  with pending/planned status. Annual completed requires completed status;
  undated means `scheduled_on` is null regardless of status.
- `athleteRegistrations`: twelve calendar months ending in the current month,
  grouped by athlete `created_at`, including inactive athletes. Missing months
  are zero. This describes system registration, not historical active rosters.
- `disciplineDistribution`: current active athletes, six largest disciplines
  plus the sum of remaining disciplines as Other (`Otras`), with stable tie order.
- `recentActivities`: latest four `Competition` records by creation timestamp
  and descending ID, displaying creation date explicitly as registration date.
  The legacy `FederationActivity` table is no longer a dashboard source.
- Recent athletes retain their existing five-record query. `budgetAnalytics`
  retains `BudgetAllocation::visibleTo`, covers the last twelve months by issue
  date and is null without budget access. User totals are null without `users.view`.

Sports queries apply `FederationAccess` and module permissions before aggregation
or serialization. Unauthorized sports props contain zeros/empty lists, never
restricted records. Each UI block has its own permission gate. Date windows use
one immutable reference in the application timezone. The shared sidebar inset
allows shrinking with `min-w-0`, so wide dashboard tables/charts scroll inside
their cards rather than widening the tablet page. There is no cache, fixture
fallback, new endpoint or database migration.

## Fechas civiles y horas institucionales

Laravel (`app.timezone`) y la conexión PostgreSQL permanecen en UTC. Los
timestamps sin zona de PostgreSQL representan instantes UTC por convención;
las respuestas JSON conservan ISO 8601 con `Z`. La presentación institucional
usa `America/Managua`, independientemente de la zona del navegador.

| Uso | Persistencia / transporte | Presentación |
| --- | --- | --- |
| Nacimiento, competencias, membresías, traslados, emisión | `DATE` / `YYYY-MM-DD` o `null` | `DD/MM/YYYY`, sin conversión horaria |
| Creación, aceptación, revisión, bloqueo, auditoría | Timestamp UTC / ISO UTC | Fecha y hora de Managua |
| Expiración de importaciones y autenticación | Instante UTC | Comparación entre instantes |
| Años y meses deportivos | Enteros de calendario | Calendario institucional |

`InstitutionalDate::today()` devuelve el día de Managua con zona neutra UTC
para comparar fechas civiles con los casts `date:Y-m-d`. `startUtc()` convierte
la medianoche de una fecha local a un instante UTC. Los filtros sobre
`created_at` usan inicio inclusivo y medianoche siguiente exclusiva. Los filtros
sobre columnas `DATE` conservan las fechas recibidas.

Las selecciones parciales de atletas y membresías usan `attributesToArray()`
antes de seleccionar los campos autorizados: `Model::only()` devuelve Carbon y
omite el formato de serialización de los casts. Las relaciones siguen siendo
seleccionadas explícitamente. React comparte los formatos en `display-date.ts`;
los calendarios y la edad usan el día institucional enviado por Laravel.

El dashboard agrupa registros por mes de Managua en SQL: PostgreSQL convierte
desde UTC con `AT TIME ZONE`; SQLite usa el desplazamiento institucional de
seis horas para las pruebas. Las fechas de registros recientes se convierten
antes de extraer el día. El formato de solvencia muestra únicamente la fecha civil de emisión;
las fechas civiles de los reportes no se convierten.


## Analítica financiera y gráficos compartidos — 2026-11-03

Las visualizaciones web usan Recharts 3 y los componentes locales ChartContainer,
ChartTooltipContent y ChartLegendContent, adaptados de los patrones de Shadcn
Charts al tema existente. Inicio, expediente e informe anual comparten esta base.
Las tablas/listas conservan valores exactos, ceros y datos desconocidos.

BudgetAnalytics recibe consultas ya autorizadas y filtradas, recorre únicamente
los campos necesarios en lotes de 500 con relaciones precargadas y suma centavos
enteros. Envía agregados Inertia, nunca filas financieras para agregar en React.
Las props analytics (listados) y budgetAnalytics (inicio) contienen período,
estados y conjuntos real/simulated separados por NIO/USD. Los importes se
serializan como cadenas decimales y solo se convierten para dibujar.

Inicio consulta los últimos 12 meses por issued_on; los listados respetan sus
filtros de nombre, federación y fechas. El estado sigue filtrando solo filas.
Las solicitudes usan created_at convertido a America/Managua y obtienen
is_simulated de su actividad. Se muestran estados actuales por mes de origen,
no transiciones históricas ni ejecución del gasto. El ranking suma todos los
estados, ordena por monto y nombre, conserva seis federaciones y agrupa Otras.
Los selectores de moneda/tipo de datos afectan exclusivamente los gráficos;
las tarjetas/listados existentes conservan ambos tipos. No hay conversiones.


## Formato de solvencia para firma — 2026-11-13

PDF e impresión de asignaciones comparten un formato A4 vertical de una hoja,
con datos bancarios, período rendido y espacios para tres firmas y analista.
Se identifica como pendiente de validación manual: aceptar registra recepción,
no certifica solvencia. Concepto y observaciones se resumen a 300 caracteres
con aviso; el texto íntegro, historial, consumo y saldo permanecen en pantalla.
Los botones distinguen PDF (rojo e icono de Reportes), impresión (borde)
y cancelación (destructivo con confirmación). No cambian permisos ni rutas.
