# Implementation Plan

## Administration indicators, filters and account blocking — 2026-11-02

Implemented calendar-style SummaryCards above filters in the existing Users and
Roles views. Users retain their rows and roles retain their cards. Both lists
filter and paginate in Laravel (15 rows), preserve applied filters in the URL,
and aggregate across the complete filtered result. User indicators cover total,
enabled, blocked and without a role. Role indicators cover total, assigned,
unassigned and the unfiltered permission catalog.

User state badges use the existing green success/red danger variants. Row
actions use compact square Lucide icons with tooltips and accessible labels;
confirmation dialogs retain their text and account protection.

Account freezing uses the separate delegable `users.block` permission. Blocking
requires a reason, clears database sessions, rotates remember tokens, and is
checked before route authorization on every subsequent request. Login excludes
blocked accounts. Reactivation is manual; own-account and last-enabled-admin
blocking are rejected. Changes have an account-scoped, paginated audit dialog.

Applied locally: the additive account-blocking migration and
`UserBlockingPermissionSeeder`. Existing installations must run that targeted
seeder after migrating; do not rerun the full role seeder to provision this
permission because it resets other assignments. Fresh installations receive it
through PermissionCatalog and RolePermissionSeeder. No dependencies were added.


## Federation directory summary and filters — 2026-11-02

Implemented four calendar-style indicators: total, Olympic, non-Olympic, and
unclassified federations. Search and classification filters run in Laravel,
update both counts and cards, persist in the URL, and reset without restrictions.
The existing authorized catalog, detail links, create permission, and redirect
for a single assigned federation remain in place. Responsive cards, classification
badges, distinct empty states, and query progress use existing local components.
No migration, dependency, or pagination change is required.

## FENIKA-DO rank demonstration — 2026-11-02

Added and explicitly executed `FenikaAthleteRanksDemoSeeder` locally. Three
fictional athletes and their current seasons/histories demonstrate 20/60/120
points without new competitions or scoring exceptions. Provenance makes the
load repeatable without overwriting manual edits or renewing historical years.
Pint and 24 seeder/scoring tests pass; documentation is in `docs/ATHLETE_POINTS.md`.

## Athlete directory redesign — 2026-11-02

Implemented four compact directory indicators (total, active, inactive, elite),
registration date filtering without an initial range, explicit reset, status
badges, and responsive one/two/three-column cards. The existing points and elite
medal remain intact. All summary queries respect federation access and apply
search/federation/date filters while ignoring the list's status filter. No
schema, scoring-rule, or athlete-profile changes are required. Pint, lint,
build, 29 targeted tests, and responsive browser checks pass. The full Laravel
suite has 413 passing tests and the known logout redirect assertion failure.

## Budget consultation redesign — 2026-11-02

Implemented matching consultation layouts for allocations and activity funding
requests: compact monetary summaries, name/federation/date/state filters,
explicit Consultar/Limpiar actions, responsive card grids, and query-preserving
pagination. Summaries apply name/federation/dates across all pages and retain
all statuses. Currency totals remain separate; workflow transitions and the
database schema are unchanged. No historical comparisons or conversions were
added to this delivery. Validation on 2026-11-02: Pint, lint, build, and both
budget browser checks pass; the full Laravel suite has 406 passing tests and
the previously documented logout redirect failure (expects `/`, gets `/login`).

## Current Status

Reviewed on 2026-10-25: the Laravel/Inertia foundation, shadcn/ui shell and authorization foundation are working, including six operational profiles and federation access boundaries. Federation and athlete creation/editing include interview fields, yearly records and private attachments. Calendar/competition consultation, annual history import, consolidated reports, Excel/PDF exports, federation bank accounts and audited NIO/USD allocations are implemented. The athlete directory and individual sports/history profile are also implemented. As of 2026-11-02, the dashboard uses only authorized persisted records; Phase 7 dashboard indicators are complete. Boneyard, federation directory server pagination, additional profile tabs and institutional approval rules remain pending. The activity workflow now includes athlete trial tags, event funding requests with currency conversion, calendar status filters, yearly comparisons and aligned exports. Current validation: 471 tests pass and one pre-existing logout redirect assertion fails; Pint, lint and TypeScript/Vite build pass.

Environment inspection started on 2026-09-22. Native WSL `docker` and `docker-compose` commands are unavailable, but Docker Desktop is reachable through `docker.exe` and `docker-compose.exe`. PHP and Composer commands are being run inside the Laradock workspace container as required.

## Priorities

1. Keep the foundation stable for multiple agents.
2. Initialize Laravel in the repository root, not a nested directory.
3. Establish Laravel + Inertia + React + TypeScript + Wayfinder before any domain CRUD.
4. Add shadcn/ui and dashboard shell before federation and athlete modules.
5. Add server-side authorization with Spatie Laravel Permission before protected domain writes.
6. Integrate Boneyard through Vite and only use it for real loading states.
7. Protect the Wednesday demo path over secondary modules.

## Phases

### Phase 0 - Environment Inspection and Bootstrap

Goal: verify the development environment and create the Laravel application in the current repository.

Tasks:

- Inspect PHP version from inside the Laradock workspace container.
- Inspect Composer from inside the Laradock workspace container.
- Inspect Node, pnpm, Git, and database availability.
- Confirm PostgreSQL availability, preferably through Laradock.
- Initialize Laravel in this repository root.
- Configure `.env.example` without committing real `.env` secrets.
- Record environment limitations in `docs/PROGRESS.md`.

Dependencies:

- Docker and docker-compose must be available in WSL.
- Laradock workspace container must be runnable.
- PostgreSQL service must be available.
- pnpm must be installed or enabled through Corepack.

Status: complete.

### Phase 1 - Laravel, Inertia, React, TypeScript, and Wayfinder

Goal: create a working Laravel/Inertia application shell.

Tasks:

- Install Laravel using Composer in the Laradock workspace container. Complete.
- Install the Laravel React starter kit or equivalent official Inertia setup. Complete through Breeze React + TypeScript + Pest.
- Ensure React lives under `resources/js`. Complete.
- Configure TypeScript, Vite, Tailwind CSS 4, and Wayfinder. Complete.
- Confirm navigation uses Laravel routes, Inertia, and Wayfinder. Initial generator complete; feature pages must use generated helpers.
- Run backend tests, frontend checks, and production frontend build. Complete for the starter foundation.

Dependencies:

- Phase 0 complete.
- pnpm available.
- Composer available inside Laradock.

Status: complete for the starter foundation. Dashboard shell, shadcn/ui, authorization roles, and Boneyard remain in later phases.

### Phase 2 - shadcn/ui and Dashboard Shell

Goal: adapt the Shadcn Dashboard visual language without importing its incompatible routing architecture.

Tasks:

- Install shadcn/ui components needed for layout, navigation, tables, forms, dialogs, dropdowns, and theme.
- Build the authenticated app layout with sidebar, header, breadcrumbs, and responsive behavior.
- Add initial menu groups: Dashboard, Gestión deportiva, Reportes, Administración.
- Add dark mode if it does not delay required demo workflows.

Dependencies:

- Phase 1 complete.

Status: complete for the core shell. The login, responsive sidebar, header, theme toggle, user menu, and initial persisted dashboard statistic are implemented. Remaining Breeze auth pages should be migrated to the same visual language as they are touched during Phase 3.

### Phase 3 - Authentication and Authorization Foundation

Goal: make security part of the base architecture before domain modules.

Tasks:

- Configure authentication.
- Install and configure Spatie Laravel Permission.
- Seed the confirmed administrator role and stable application permissions.
- Add frontend management for users, roles, direct permissions, and federation
  assignments.
- Add policies and middleware patterns.
- Seed demo users with clearly fictional data.

Dependencies:

- Phase 1 complete.

Status: complete for the current foundation. Spatie Laravel Permission is
installed, `Administrador` is the only initial role, and authorized users can
create and edit users, create roles, assign role permissions, grant direct user
permissions, and associate users with federations from dedicated Inertia pages.
All administration routes enforce permissions server-side. Domain policies and
middleware will continue to be added with each protected module.

### Phase 4 - Boneyard Integration

Goal: configure automatic skeleton generation from real UI.

Tasks:

- Install `boneyard-js` with pnpm.
- Add `boneyard.config.json`.
- Configure `boneyardPlugin()` in Vite while preserving Laravel and React plugins.
- Import `resources/js/bones/registry` once in the React entry point.
- Generate at least one demonstrable skeleton for a real loading state.
- Document any development-only capture approach for authenticated screens.

Dependencies:

- Phase 1 complete.
- Authenticated layout exists.

Status: pending.

### Phase 5 - Federation Module

Goal: create the reference CRUD implementation for future modules.

Tasks:

- Model, migration, factory, seeder.
- Controller, FormRequests, Policy.
- Inertia pages for list, create, edit, and show.
- DataTable with server-side pagination/search.
- Wayfinder route usage.
- Tests for validation and authorization.
- Boneyard skeleton where a real loading state exists.

Dependencies:

- Phases 1 through 4 complete enough to reuse patterns.

Status: in progress. The federation model, fictional demo data, administrator-only card directory, shared create/edit form flow, profile detail, configurable local media storage, active-athlete incremental pagination, and multi-federation user assignment are implemented. Server-side directory pagination and full domain policy workflows remain pending.

### Phase 6 - Athlete Module

Goal: implement athlete records using the federation module pattern.

Tasks:

- Model athlete data without medical or sensitive out-of-scope fields.
- Associate athletes to federations.
- Build list, create, edit, show/profile pages.
- Add initial profile tabs: Summary, Information, Participations, Results, Marks, Activity.
- Add tests and authorization coverage.

Dependencies:

- Federation module stable.

Status: in progress. Athletes can now be created and edited from their
federation profile through permission-protected nested routes and dedicated
Inertia pages backed by a shared form. The standalone directory now includes
server pagination, search and state/federation filters so inactive athletes
remain discoverable. Individual profiles expose reported sports information
and annual history under athletes.view; identification requires athletes.update.
Additional participation/results/marks/activity tabs remain pending until their
record structures are defined; no medical fields or synthetic metrics are added.

### Phase 7 - Dashboard with Persisted Records

Status: implemented on 2026-11-02. All dashboard values come from stored records,
including existing seeded records; no demo labels, fixed trends or fallback
numbers remain. No data loads or deletions are part of this change.

- Retain federation, active-athlete and budget counts within authorized scope.
- Use the operational calendar for monthly activity, upcoming events, annual
  counts and recently registered events.
- Show twelve months of athlete registrations, including zero months, and
  preserve the active-athlete total across the top six disciplines plus Others.
- Gate every section independently by its module permission. User totals require
  `users.view`; lack of athlete access does not hide authorized calendar data.
- Keep the current Laravel/Inertia page and existing UI components; no new
  dependencies, migrations, routes or seeders are required.

Metric definitions and limits are recorded in `ARCHITECTURE.md`.

## Wednesday Demo Milestone

Target date: Wednesday, 2026-09-23.

Required path:

1. Login.
2. Dashboard.
3. Federations.
4. Create federation.
5. Edit federation.
6. View federation.
7. Athletes.
8. Create athlete.
9. Associate athlete with federation.
10. View athlete profile.
11. Show role/permission control.
12. Show at least one useful dashboard statistic or chart.
13. Show at least one Boneyard-generated loading skeleton.

## Risks

- Native WSL `docker` is unavailable; use Docker Desktop's Windows binaries from WSL unless native integration is restored.
- `pnpm` is installed inside the Laradock workspace but may require `PATH=/home/laradock/.nvm/versions/node/v26.5.0/bin:$PATH`.
- Database services are available through Laradock. PostgreSQL is running as service `postgres`.
- Laravel 13 availability must be confirmed inside the container before installation.
- Boneyard capture for authenticated Inertia pages may require a documented development-only strategy.
- The Wednesday milestone is close, so nonessential reporting, competitions, exports, and advanced analytics must remain out of scope.

## Blockers

- Boneyard is installed; activity detail now supplies the first five real responsive loading states. Other modules remain outside this implementation.

## September 29 - Interview integration

The user explicitly requested integration into the existing federation/athlete
forms. This extends those established flows while Phase 4 remains pending;
forms use genuine Inertia processing/progress and introduce no artificial
skeleton/loading state. `docs/REQUIREMENTS_INTERVIEWS.md` contains the execution
checklist and evidence mapping for all three interviews.

Implemented: additive migration, nullable identification/provenance fields,
annual federation reports and athlete performance history, private document
model/service/download routes, request validation, Cover Image inspired form
cards, and backend coverage for persistence, ownership, replacement and rollback.
The migration has been applied to local PostgreSQL. Institutional ambiguities,
medical/antidoping scope and official approval flows remain unresolved. Calendar
requirements are documented for the next block unless the user requests it now.

Validation: 29 federation/athlete/interview tests pass with 247 assertions; lint
and production build pass. Full suite: 71 passed, one pre-existing logout
redirect assertion failure. Browser validation passed and is recorded in PROGRESS.

## September 30 - Calendar interview integration

The requested continuation incorporates the actionable calendar requirements
from `docs/REQUIREMENTS_INTERVIEWS.md` into the corresponding competition module.
This is not completion of every future phase in this plan.

- [x] Add Competition migration/model and Federation relationship.
- [x] Add authenticated create/edit/show and year/month/federation consultation,
  with server pagination, validation and generated Wayfinder routes.
- [x] Store reported results, attendance, executed amounts and referee payment;
  unknown values stay null and monetary units stay in the reported text.
- [x] Reuse private Cover Image style uploads for photos/payment evidence.
- [x] Add technical competition permissions, sidebar and federation navigation.
- [x] Verify persistence, permissions, exact file owner, file replacement,
  pagination and null/zero semantics in tests and browser.
- [ ] Define and implement codirection authorization (RF-C03) after receiving
  institutional rules: requester, approver and publication behavior.

PostgreSQL migration applied. Local competition permissions added to the
existing administrator role without resetting existing permissions. The
permission catalog and normal RolePermissionSeeder include these permissions
for subsequent environments. Validation: 40 relevant tests passed, 402
assertions; lint/build/Pint passed. Full suite retains one pre-existing logout
redirect failure (77 passed). No commits created.

## September 30 - Athlete consultation audit

The integration audit found that annual athlete history was only reachable
through editing and inactive athletes were absent from federation cards.
Added a protected individual profile and server-paginated directory for active
and inactive athletes, linked from the main menu and federation athlete names.
Profiles show only confirmed information and reported annual rankings/achievements;
identity numbers and private document metadata require athletes.update.

Validation: 45 relevant tests, 515 assertions; full suite 82 passed and the
existing logout redirect failure. Lint/build/Pint and desktop/mobile/dark browser
checks passed. Temporary fictional athlete and two yearly records removed.
Institutional calendar approval RF-C03 remains awaiting the requested rules.

## Athlete achievement correction — September 30, 2026

Completed the user-requested correction: creation omits annual controls, editing
shows history first, and a dedicated modal adds/edits individual achievements.
Saving refreshes history independently without submitting or losing athlete
form drafts. Multiple achievements in one year are preserved; existing rows
survive the migration. Rollback refuses to discard repeated-year records.
Institutional RF-C03/RF-F05 dependencies remain pending.

Validation: 23 focused tests / 277 assertions pass; full suite 87 passed, one
previous logout redirect failure (757 assertions). Pint, pnpm lint and build
pass. PostgreSQL migration applied. Browser confirmed immediate history,
two same-year records, individual editing, reload persistence, blank-record
errors, retained unsaved athlete fields, mobile/dark modal, and no annual
controls on creation. No browser errors or mobile horizontal overflow observed.
Temporary fictional browser athlete and its two achievements removed afterward.


## Consolidated annual reporting and budget allocations — October 3, 2026

Completed the explicit replacement of manual annual reporting. The federation
form keeps institutional data; a separate annual view derives athletes, status,
high performance, categories, achievements, results and medals from sports
history, and budget from accepted allocations. Existing manual reports remain
read-only and are never converted into verified counts or money.

Federation-specific XLSX templates contain Historial, Indicadores, Instrucciones
and an athlete ID directory. Upload validates headers, federation, historical
years, row values, identity, annual state and duplicates. Preview does not insert
sports data; explicit confirmation revalidates and inserts transactionally.
Repeat imports skip identical references and reject conflicting replacements.
Limits: 10 MB upload, 40 MB expanded workbook and 5,000 rows per data sheet;
formulas are rejected. Unknown past state/high performance remains unknown.

Structured categories and annual athlete states feed both Excel and operational
entry. IND budget creation records a pending movement and internal notification;
a permitted user assigned to the destination federation can accept it. IND may
cancel with an observation. Amounts are summed in exact cents, excluding pending
and cancelled movements. Actor/date/state history is retained. The administrative
view follows the supplied photograph with rendition period, amounts, cheque,
transfer, bank/account and responsible fields; recorded reception is distinct
from institutional signatures and financial solvency authorization.

Both migrations and the incremental permission seeder were applied to local
PostgreSQL. Existing data and custom permissions were preserved. Federation
reception roles need budget.view + budget.accept and a federation assignment;
IND creation/cancellation needs the corresponding permission plus budget.view-all.
Historical import requires sports-history.import plus membership, or import-all.
No new institutional approval workflow or rejection status was inferred.

Validation: 102 tests passed, one pre-existing logout redirect failure (941
assertions). The new history/budget suites cover 15 cases and 188 assertions.
Pint, pnpm lint, TypeScript and Vite build passed in Laradock. Browser confirmed
XLSX upload/preview/confirmation and the 2025 report; IND creation, notification
badge, federation acceptance/audit and C$ 5000.25 consolidation in 2026. Desktop
and mobile document views were reviewed using temporary fictional records.
No commits or push were requested.

Browser review also detected and corrected oversized preload headers on direct
athlete editing (Laravel preload header limit: 10 assets), and isolated category
modal submit events so they cannot submit the parent athlete draft.

Final browser proof: category creation selects the new category while retaining
an unsaved athlete draft; annual state save also leaves the draft intact. IND
cancellation excludes the accepted amount from the report again (C$ 0.00),
preserving reception in the audit. Temporary federation/user/history/budget
records were removed after review. Screenshots remain local ignored artifacts.


## Spanish forms, federation banks and date selection — October 4, 2026

Configured Laravel locale/fallback to es in application defaults, the environment
example and local environment. Added Spanish validation/auth/password/pagination
translations, human field labels (including nested bank accounts and Excel) and
upstream translation license. Audited all forms; native browser validation is
suppressed so backend errors are consistently Spanish independent of the browser
language. Existing sports-specific messages remain in use. Registration labels
were also translated. The shared RecordField date input now uses a Spanish
Calendar/Popover matching the Publish Date reference, with month/year navigation,
keyboard support and date-only yyyy-MM-dd values; applies to allocations and
competitions without UTC conversions.

Added a federation bank/account configuration view accessible from its detail.
The catalog was checked against SIBOIF's supervised banking institutions. Banks
are a searchable multiselect; each federation may configure multiple accounts per
bank with number (preserving leading zeros), holder, optional label, currency and
active state. Omitted accounts are deactivated rather than deleted; removing a
bank deactivates its accounts. Readding it exposes the preserved accounts again.
Account management requires federations.update plus federation membership or IND
budget.view-all. Local PostgreSQL migration applied without deriving accounts
from old unverified free text.

New allocations require a selected active NIO account belonging to the destination
federation. Arbitrary bank/account text is rejected. Server locks recheck the
account and selected bank, then snapshot bank name/number/holder into the movement.
Past movements keep those values after account edits or deactivation. USD accounts
can be configured but are excluded from the current NIO allocation flow.

Validation: Pint, pnpm lint, TypeScript and Vite build pass. Full suite: 106 passed,
only the pre-existing logout redirect failure remains. Browser verified Spanish
required errors in login and bank settings, multiselect, account persistence,
date selection and allocation document with the chosen account/date. Temporary
fictional bank federation/movement removed after review. No commits or push.

Final October 4 checks: 106 tests passed / 994 assertions; known logout redirect
failure unchanged. Spanish bank errors, 2026-10-05 date-only persistence, leading
zero account snapshot, mobile and dark calendar reviewed. Auth confirmation,
verification and account deletion forms also have Spanish labels. React review
covered controlled inputs, explicit button types, keyboard-accessible popovers,
server authorization and generated Wayfinder routes.


## Usuarios por caso de uso — 2026-10-04

Implementados seis perfiles, seeders incrementales y quince cuentas demo adicionales (dos por federación ficticia y tres institucionales). Menú y dashboard dependen de permisos y alcance. Protegidos datos, rutas directas, descargas y reasignaciones frente a acceso entre federaciones. Pendientes únicamente de validación institucional: denominaciones finales federativas y procedimiento formal de autorización del calendario. Matriz: [ROLES_Y_USUARIOS.md](ROLES_Y_USUARIOS.md).


## Correcciones de formularios — 2026-10-04

Implementados filtro institucional en atletas, entradas monetarias decimales, carga de cuentas NIO/USD por federación, conservación del contexto al crear una asignación y totales separados por moneda. Verificar envío manipulado, valores inválidos, cambio de federación y cuenta USD en navegador y pruebas funcionales.

Completado el ajuste de actualización automática de cuentas: consulta al cambiar de federación y antes de abrir el selector; eliminado el botón manual. Lint, compilación y comprobación en navegador correctos.

Completada la simplificación de navegación federativa: acceso directo para una sola federación, identidad lateral con logo IND y menú contextual de acciones en la ficha. Cubiertas redirección y conservación del listado para múltiples federaciones; verificados escritorio, móvil y diálogo de redes.
## Exportación de asignaciones — 2026-10-04

Completados botones con iconos para descargar PDF e imprimir desde el detalle. Implementadas rutas autorizadas, plantilla A4 común e impresión sin navegación ni acciones administrativas. Cubiertos PDF real, moneda NIO/USD, escape de texto y rechazo de invitados, federaciones ajenas y usuarios sin permisos. Verificados descarga y vista imprimible de `/budget/3` en navegador.
## Selección del año de reportes — 2026-10-04

Completado selector visual de años en ambas vistas de reportes. Reutiliza los componentes de botón y popover; conserva filtros, validación y rutas existentes. Verificados cambio de período, navegación al informe y presentación móvil.
## Exportación por federación y registro del atleta — 2026-10-04

Completados Excel/PDF del informe anual usando el año consultado, filtro federativo para perfiles con consulta global y botones con iconos alineados a la derecha en el detalle del atleta. PDF del atleta disponible con los mismos permisos de consulta e identificación. Validados archivos descargados, contenido completo, alcance de federaciones, compatibilidad móvil y compilación.

## Selectores compartidos — 2026-10-04

Completada la unificación visual de Select y MultiSelect según Language de Form 07. Convertidos filtros y campo federativo nativos de Atletas/Competencias, y unificadas alturas en la ficha federativa. Validados compilación, consultas, búsqueda, selección múltiple, teclado y presentación móvil.

Completada la corrección de alineación de filtros: separación mediante gap sin márgenes sobre controles ocultos, altura común de 32 px para fechas/años/búsquedas y componente compartido de alineación de acciones. Verificados escritorio y móvil con mediciones de posición y altura.

Completado selector de año en Calendario usando YearPicker compartido y máximo dinámico proporcionado por Laravel. Cubiertos límites y actualización anual con reloj simulado, compilación y selección real en navegador.

Completado el límite dinámico del año actual también en el listado de informes y en el informe anual por federación. Las descargas Excel/PDF comparten la validación; cubiertos años anteriores, predeterminados y futuros mediante reloj simulado.

## Federaciones, selecciones y carga de 2026 — 2026-10-08

Implementados migración y relaciones, selecciones/preselecciones e historial,
personal sin cuenta, convocatorias, pruebas, nóminas individuales/colectivas,
resultados por fase/intento, logros y conciliación histórica; conceptos de gastos
y permisos financieros; calendario Excel/PDF y encabezado institucional común.
Las vistas Inertia usan Wayfinder y validación/autorización Laravel.

Carga normalizada privada ejecutada y repetida: dos federaciones, veinte atletas,
62 actividades (47 karate, 15 pesas), veinte grupos y 21 membresías respaldadas,
once declaraciones de resultados y nueve gastos. No se inventaron pruebas ni
resultados estructurados para declaraciones ambiguas. Se conservaron 27 incidencias
para revisión; las dos fechas pendientes de pesas aparecen «Por confirmar».

Operación: ejecutar migraciones, `db:seed --class=EventPermissionSeeder`, validar
`federations:import-2026 --dry-run`, y ejecutar
`db:seed --class=Federations2026Seeder`, siempre en Laradock. El archivo privado
predeterminado es `storage/app/private/federations-2026/dataset.json`; el comando
admite `--path`. Una discrepancia de fuente se informa pendiente y no sobrescribe.
La carga no integra `DatabaseSeeder`. Véase `FEDERATION_IMPORT.md`.

Ajustes de competencias: tarjetas blancas en modo claro; categorías generales
seleccionadas del catálogo federativo, con relación persistida y validación de
ámbito; organizador predeterminado con siglas cuando está vacío y edición libre.
Se conserva el texto de categorías importadas como referencia sin asignaciones
inventadas. Aplicada migración incremental de la relación de categorías.

## Evento finalizado de demostración de pesas

Implementado seeder explícito `WeightliftingDemoEventSeeder` y pruebas ficticias.
Carga local ejecutada: cuatro categorías, tres modalidades, doce pruebas, cinco
atletas existentes y tres acompañantes ficticios; 45 resultados, quince medallas
finales y cinco pasos auditados de planificación a cierre. Seis conceptos con
presupuesto NIO 50.000 y ejecución NIO 48.000, separados de asignaciones IND.
Repetición: 119 referencias omitidas sin duplicados ni sobrescritura.

### Convocatoria e inscripción rápida

- [x] Consultas federativas de 12 candidatos, convocados, acompañantes y pruebas.
- [x] Proyección segura de candidatos y eliminación de directorios/resultados del payload inicial.
- [x] Panel compartido: selección persistente, máximo 100, filtros y selección de visibles.
- [x] Asignaciones por categoría con excepciones, convocatoria sola y equipos explícitos.
- [x] Resumen y guardado transaccional con revalidación, bloqueo, auditoría e idempotencia.
- [x] Consulta compacta y edición contextual de convocatoria, personal y resultados.
- [x] Finales en la prueba; fases/intentos y conciliación al abrir la participación.
- [x] Pruebas ficticias de escala, permisos, alcance, duplicados, equipos y rollback.
- [x] Revisión del flujo de cinco atletas/cuatro categorías y teclado en Edge local.
- [x] Móvil de 390 px, concurrencia PostgreSQL, exportaciones y limpieza de fixtures temporales.

- [x] Filtro por nombre en calendario, pendientes, paginación y exportaciones.

### Ficha federativa, catálogos y formularios estables

- [x] Hero conservado, contadores compactos y pestañas Atletas/Selecciones/Catálogos.
- [x] Pestaña en URL, historial de navegación y redirección de rutas antiguas.
- [x] Categoría base con tipos y migración que conserva IDs y procedencia.
- [x] Conciliación inequívoca de 69 kg; etiquetas y nombres ambiguos preservados.
- [x] Formularios centrales de registro, edición y desactivación con autorización federativa.
- [x] Selectores comunes y resolución compartida en importadores y compatibilidad anterior.
- [x] Restricción de nuevas asignaciones inactivas, preservando referencias históricas.
- [x] Modales comunes con cuerpo desplazable, acciones visibles y campos sin recortes.
- [x] Resumen de integrante estable, tarjetas de 12 y filtros alineados.
- [x] Pruebas PHP, Pint, lint/build y revisión local de escritorio/móvil de 390 px.

- [x] Iconos de contadores/pestañas, separador y panel Selecciones con cantidad, acción y filtros consistentes con Atletas.

- [x] Cabecera compacta con contadores y pestañas en una fila de escritorio.
- [x] Alturas estables y placeholders en candidatos, integrantes y convocatoria.
- [x] Selección múltiple de integrantes persistente entre páginas, con resumen de cantidad.
- [x] Lote transaccional de membresías con ámbito federativo, omisión de abiertas y rollback.

- [x] Pestañas al borde inferior y contadores en línea con tipografía uniforme de 14 px.

### Compact catalog and uniform checkboxes

- [x] Clarify availability and preservation of historical references.
- [x] Compact modal and responsive type cards; add action at upper left.
- [x] Share 16 px Radix checkboxes across sports and administrative forms.
- [x] Adapt multi-select options and menu indicators; remove unused legacy wrapper.
- [x] Document mandatory component reference and reuse policy.

### Gastos vinculados al presupuesto

- [x] Referencia de financiación, versión, anulación y marcadores de simulación.
- [x] Bitácora de cargos/reversiones y servicio transaccional compartido.
- [x] Lotes idempotentes, control de saldo, pendientes y bloqueo de cancelación.
- [x] Editor rápido con paginación, borradores, motivos y totales por moneda.
- [x] Saldos y movimientos en asignaciones; anexos e informe anual diferenciados.
- [x] Seeder explícito de NIO 50.000 / 48.000 / 2.000, sin crear cuentas.
- [x] Acciones a la derecha, tres filtros y región de estado sin espacio vacío.
- [x] Pruebas de dominio, endpoints, exportaciones y concurrencia PostgreSQL.

### Pestañas de presupuesto y etiquetas opcionales

- [x] Documento por defecto, Historial y Desglose con contexto visible.
- [x] URL persistente, doce registros por página y permisos financieros.
- [x] Desglose actual e historial con instantáneas tras reasignaciones.
- [x] Opcionalidad explícita compartida y etiquetas condicionales según backend.
- [x] Revisión de formularios deportivos, presupuestos, usuarios, perfil y autenticación.
- [x] Suite PHP, Pint, lint/build y revisión visual móvil/escritorio/temas.

### Números legibles en tarjetas

- [x] Utilidades compartidas con agrupación es-NI y decimales exactos.
- [x] Contadores, importes y marcas en tarjetas del proyecto.
- [x] Inputs, opciones, textos libres y exportaciones conservados.
- [x] Validación de cero, ausencias, cifras grandes y precisión decimal.
- [x] Presupuesto #5, escritorio, móvil de 390 px, ambos temas y lint/build.

### Casos de uso y accesos por rol

- [x] Contrastar los seis perfiles predeterminados con permisos, rutas y autorizaciones backend.
- [x] Documentar diagrama general, seis diagramas por rol y matriz de 34 casos.
- [x] Diferenciar alcance federativo, datos privados y operaciones deportivas/financieras.
- [x] Actualizar documentación de roles y arquitectura, conservando evidencia histórica.
- [x] Validar sintaxis y renderizado de los siete diagramas, correspondencia y enlaces.

### Láminas UML académicas en Mermaid (2026-10-09)

- [x] Reemplazar figuras agrupadas por actores humanos y óvalos UC individuales.
- [x] Crear un resumen y tres láminas por cada perfil, conservando la matriz de 34 casos.
- [x] Añadir fuentes editables, icono local y exportaciones SVG/PNG autocontenidas A4.
- [x] Mantener condiciones en notas y asociaciones continuas sin flechas.
- [x] Verificar correspondencia, geometría, legibilidad, enlaces y reproducción offline.

### Puntaje interno integrado (2026-10-09)

- [x] Cálculo por lotes con tabla fija, mejor logro por evento y conciliación explícita.
- [x] Ponderación por alcance, antigüedad y edad; élite con podio reciente.
- [x] Campo alcance opcional en logros existentes, sin alterar registros anteriores.
- [x] Puntaje e icono compacto en tarjetas del directorio y ficha federativa.
- [x] Pruebas ficticias, Pint, lint/build y revisión móvil; documentación física.

No se incluyen configuración externa, permisos, informes o datos de demostración.

### Datos locales para comprobar el puntaje (2026-10-09)

- [x] Seeder explícito con federación y atletas ficticios separados.
- [x] Flujo de eventos y logros: convocatoria, nómina, resultados, cierre y conciliación.
- [x] Casos visibles de élite, alcance local, edad, antigüedad y colectivo.
- [x] Carga repetible, pruebas y ejecución local sin alterar atletas existentes.

## Estados de aplicación y disponibilidad — 2026-10-11

Implementados 404, mantenimiento global/parcial, falta de permisos, funcionalidad
deshabilitada y desconexión con conservación de formularios. Calendario completo
y exportaciones independientes integrados, ambos habilitados por defecto.
Incluye vistas de desarrollo de página/bloque, contratos TypeScript, pruebas de
backend y comprobación reproducible de navegador. Operación y extensión en
[STATUS_PAGES.md](STATUS_PAGES.md).

Ajuste visual completado: referencias SVG locales para mantenimiento y bloqueo,
icono compacto para desconexión y títulos de 24/16 px según el estado. Se conserva
la presentación de la página 404 independiente.

## Feedback del formulario de actividades — 2026-10-15

- [x] Unificar fecha y derivar metadatos y organizador en Laravel.
- [x] Retirar seguimiento y cantidades previstas del formulario y bloquear su escritura.
- [x] Agregar Pendiente; condicionar alcance Nacional y motivo de cancelación.
- [x] Mantener datos históricos, documentos, permisos y auditoría.
- [x] Actualizar pruebas de contratos anteriores y agregar regresiones del formulario.
- [x] Ejecutar Pint, lint y build; suite completa con fallo preexistente de logout.
- [x] Verificar flujo real en navegador, teclado, escritorio y móvil oscuro; eliminar datos temporales.

## Adjuntos independientes en actividades — 2026-10-15

- [x] Retirar cargas del formulario principal y rechazar su escritura.
- [x] Permitir cargas sucesivas sin clasificación desde Documentos.
- [x] Mantener descarga privada, permisos, aislamiento y auditoría.
- [x] Aplicar migración nullable sin eliminar archivos ni unicidad de tipos existentes.
- [x] Verificar validación, nombres repetidos, conservación de archivos y rollback ante fallos.
- [x] Verificar navegador: pestaña conservada, errores, carga/descarga y móvil oscuro.

## Categorías, selección y pestañas persistentes — 2026-10-15

- [x] Separar etiquetas y columnas de Categoría base y Tipos de categoría.
- [x] Ampliar únicamente el modal de inscripción y sustituir selección individual por botones accesibles.
- [x] Agregar selección masiva de página con estado parcial, retirados excluidos y límite de 100.
- [x] Controlar pestañas desde URL, validar permisos y conservar contexto tras guardar.
- [x] Probar enlaces directos, permisos, recarga/historial, paginación y carga documental.
- [x] Verificar Pint, pruebas, lint, build y navegador en escritorio y móvil oscuro.


## 2026-10-16 - Filtros y carga de la ficha de actividades

Implementado: tarjetas opacas para filtros sin contenedor, instalación Boneyard,
plugin Vite condicionado al CDP, registro único y cinco skeletons generados a
375/768/1280 px. Captura autenticada con fixtures ficticios de los componentes
reales, sin rutas públicas ni escrituras de datos. La guía de regeneración está
en ARCHITECTURE.md. Fase 4 dispone de su primera integración funcional.

La navegación mantiene encabezado/pestañas, muestra inmediatamente el destino,
espera la primera consulta asíncrona y libera la altura reservada al terminar.
Filtros/paginación conservan filas previas; errores y reintentos siguen visibles.
Sin cambios de esquema, rutas, autorización ni contratos del backend.


## Categorías múltiples y etiquetas simples — 2026-10-16

- [x] Permitir varias categorías como filtro local y conservar los tipos elegidos.
- [x] Simplificar a Categorías y Tipos (opcional), sin encabezado duplicado ni disciplina repetida salvo ambigüedad.
- [x] Inicializar el filtro desde tipos existentes y limpiar categorías/tipos al cambiar federación, conservando `category_ids` y las reglas Laravel.


## Alcance unificado con tipos de competencia — 2026-10-16

- [x] Retirar el campo y la dependencia de Nacional en creación y edición.
- [x] Incluir Municipal, Departamental, Regional e Internacional en Tipo de competencia, conservando Nacional y los otros tipos existentes.
- [x] Mantener la compatibilidad territorial mediante datos derivados en Laravel, presentar valores históricos y adaptar exportaciones e informe anual.
- [x] Cubrir selección múltiple, Nacional sin campo adicional, valores inválidos, compatibilidad e historial; verificar navegador y controles existentes.

## 2026-10-18 — Unificación de calendarios

- [x] Centralizar apariencia y opciones combinables Calendar-01/05/06/09/10.
- [x] Aplicar mes/año y navegación derecha en fechas individuales.
- [x] Integrar períodos con extremos opcionales en edición de membresías.
- [x] Alinear filtros anuales conservando sus límites.
- [x] Añadir fixture de componentes y pruebas de interacción con datos ficticios.
- [x] Validar TypeScript, lint sin `--fix`, build y suite Laravel en Laradock.
  La suite registra una falla ajena al calendario en la redirección de logout;
  detalles y resultados finales en PROGRESS.md.

## 2026-10-18 — Ventanas de fecha y año por contexto

- [x] Centralizar perfiles historial, planificación y nacimiento en DateLimits.
- [x] Compartir límites Laravel con React y acotar navegación y días adyacentes.
- [x] Aplicar selectores de año a logros, estados anuales y presupuesto.
- [x] Alinear formularios, filtros, exportaciones e importaciones con los perfiles.
- [x] Conservar valores originales fuera del rango al editar otros campos.
- [x] Probar límites inclusivos, días adyacentes, cambio de año y datos antiguos.
- [x] Validar Pint en los archivos PHP de este cambio, TypeScript, lint y build.
- [x] Ejecutar suite Laravel y pruebas de interacción claro/oscuro y móvil.
  Resultado: 290 pruebas Laravel correctas y la falla preexistente de logout;
  pruebas Chrome correctas. Sin migraciones ni commits.

## 2026-10-18 — Filtro de competencias por rango

- [x] Sustituir Año/Mes por Período con Desde/Hasta y año actual predeterminado.
- [x] Compartir normalización, validación y consulta inclusiva entre listado y exportaciones.
- [x] Mantener enlaces antiguos y pendientes de los años comprendidos en el rango.
- [x] Conservar filtros y anexos al paginar; exportar el período aplicado completo.
- [x] Adaptar encabezados y nombres de archivos PDF/Excel.
- [x] Probar límites, intersecciones, varios años, errores y paginación independiente.
- [x] Verificar la página Inertia en escritorio claro y móvil oscuro con datos ficticios.
- [x] Ejecutar Pint, TypeScript, lint sin corrección automática, build y suite Laravel.
  Resultado: 301 pruebas correctas y la falla previa de logout. Sin migraciones,
  dependencias nuevas ni commits.


## 2026-10-19 — Formulario e identificación de atletas

- [x] Edad inmediata según fecha Laravel, conservación del valor manual y acciones a la derecha.
- [x] Federación automática y categorías limitadas a su catálogo.
- [x] Tipo de identificación opcional, cédula con número y cargador condicional.
- [x] Conservación de documentos, columnas legadas, privacidad de ficha y PDF.
- [x] Transferencia administrativa transaccional con cierre de membresías e historial.
- [x] Migración aditiva aplicada localmente; protección de registros históricos en edición.
- [x] Pruebas backend y navegador en escritorio claro y móvil oscuro.

Sin nuevas dependencias. Los commits y el push quedan fuera de esta implementación.


## Convocatoria con etiquetas — 2026-10-24

Implementado: convocatoria múltiple en un único modal y asignación de pruebas
individuales junto a cada atleta, con guardado por atleta. Equipos se inscriben
desde el detalle de su prueba en Pruebas y resultados. Sustituye el asistente
de selección, asignación por categorías y resumen.


## Solicitud de presupuesto desde actividades — 2026-10-24

Implementado el recorrido: guardar gastos presupuestados sin asignación →
solicitar por moneda → revisión IND → emisión de asignación → aceptación de
la federación. Se reutiliza la creación y recepción de asignaciones existentes.
Las solicitudes se consultan desde Gastos y desde Asignaciones presupuestarias.

Aprobación con cuenta NIO o USD independientemente de la moneda solicitada:
equivalencia automática a 36.6243, tasa persistida y cargos/anulaciones
conciliados en la moneda de la asignación.

## Tarjetas y estados financieros — 2026-10-24

Agrupar Gastos en cuatro tarjetas por concepto, con NIO/USD separados.
Uniformar etiquetas de gastos, solicitudes, asignaciones e historial mediante
amarillo pendiente, rojo insuficiencia/cierre negativo y verde confirmado.
Conservar el estado guardado durante la edición y permitir descartar borradores.
La guía UI_STATUS_COLORS.md establece la paleta y su aplicación futura.

Estados de actividades — 2026-10-24: etiquetas pastel compartidas en calendario,
Por confirmar y detalle. Pendiente/Planificado amarillo, Realizado verde y
Suspendido/Cancelado rojo. La tabla se incorpora a UI_STATUS_COLORS.md.

## Descargas del calendario sin checks — 2026-10-24

Botones de contenido Calendario/Participantes/Resultados/Gastos con diálogo
para elegir PDF rojo o Excel verde e iconos. Se conserva calendario más una
sección elegida, filtros aplicados, permisos y disponibilidad, usando enlaces
a las rutas existentes. Se retira la selección acumulada por checks.

Ajuste de descargas: opciones dentro de un dropdown de elipsis junto a los
filtros y corrección del identificador numérico de federación que impedía abrir
el diálogo al seleccionar una federación mediante parámetros de URL.

## Encabezado federativo y exportación con pruebas — 2026-10-24

Nombre federativo limitado a dos líneas con elipsis y nombre completo en title;
interlineado ajustado al encabezado y logo adaptado a barra contraída. El
exportador combina nombres de categorías y pruebas como valores, evitando que
una colección Eloquent vacía interprete los textos de las pruebas como modelos.
Sin cambios de esquema, rutas o permisos.

## Columnas actuales del calendario — 2026-10-24

PDF y Excel alineados: Nombre de la actividad, Fecha, Estado de la actividad,
Tipo de actividad, Sede, Lugar, Categorías y tipos, Tipos de competencia, Notas
y Motivo del cambio. Una fecha o intervalo histórico en la misma celda; sin
columna de precisión. Categorías con base y descripción de tipo; respaldo
histórico de pruebas/notas cuando no hay selección. Se conservan todos los
tipos de competencia, incluidos no territoriales y alcance histórico.

### Conteos del calendario — 2026-10-25

Implementadas cuatro tarjetas informativas sobre los filtros, con fondo neutro,
borde lateral e iconos de color, dos columnas en móvil y cuatro en pantallas
amplias. Conteos agrupados en Laravel
sobre todos los resultados autorizados y filtrados, independientes de las páginas.
El listado distingue actividades con fecha y por confirmar. Sin migraciones,
dependencias nuevas ni cambios en los estados o permisos.

### Tarjetas compactas de actividades — 2026-10-25

Calendario y «Por confirmar» comparten presentación: fecha/federación y estado
arriba a la derecha, nombre enlazado y tipos en etiquetas azules informativas.
Separación de 8 px entre filas, con ajuste de títulos y tipos en móvil. Las notas
de actividades sin fecha se conservan. Sin cambios en datos ni backend.

### Resumen comparativo del calendario — 2026-10-25

Panel neutro con cuatro métricas siguiendo Logistics, sin gráficos. Los conteos
se comparan con el mismo rango un año atrás, usando idénticos filtros y permisos.
Porcentajes calculados sobre totales de cada grupo, con referencia visible al
período y conteo anteriores. Sin porcentaje ficticio cuando la base es cero.
Dos consultas agrupadas, independientes de la paginación. Sin migraciones,
dependencias nuevas ni commits.

### Acentos sutiles y tipos neutros — 2026-10-25

Tipos de competencia grises con Badge secondary en calendario y «Por confirmar».
El panel comparativo conserva su diseño neutro y colorea solo los iconos de sus
encabezados (azul, verde, amarillo y rojo), tonos 600/400 según el tema.
La base anterior cero con actual positivo muestra `0` sin porcentaje; ambos cero
mantienen `0%`. Cálculos, filtros y colores de los estados se conservan.

### Métricas compactas con recuadros — 2026-10-25

Iconos del resumen en recuadros pastel de 28 px con texto oscuro contrastante.
Encabezados sin altura mínima, padding vertical de 8 px y separación superior
del bloque numérico de 12 px. Base cero o conteos iguales se presentan como
`0%` gris con ArrowRight; con base cero es una convención visual, no un cálculo.
Se mantienen las variaciones válidas, el panel neutro y los tipos grises.

### Filtros de estado y federación por permiso — 2026-10-25

Filtro Estado con cinco opciones y Todos, aplicado a listado, métricas,
comparación y PDF/Excel. Selector federativo solo con acceso global; usuarios
limitados consultan todas sus federaciones asignadas sin filtros ocultos de URL.
Con varias asignadas eligen la federación dentro del diálogo de descarga; con
una se usa automáticamente. Sin cambios de roles, permisos ni base de datos.


## Convocatoria compacta y resultados directos — 2026-10-27

- [x] Tarjetas compactas responsive con nombre truncado, categoría, disciplina,
  estado y conteo de pruebas; menú único de acciones.
- [x] Personal acompañante junto a Convocar atletas, gestionado en un solo modal.
- [x] Selector múltiple de pruebas con búsqueda y paginación internas,
  selección local, guardado conjunto y protección de pruebas con resultados.
- [x] Captura de resultados directamente en tabla dentro del modal, incluidos
  múltiples intentos por prueba y resultados compartidos del equipo.
- [x] Reutilización de permisos, formularios y rutas; campo discipline en la
  respuesta de participantes, sin migraciones ni dependencias nuevas.
- [x] Pruebas del módulo, lint, TypeScript, build y capturas Boneyard responsive.

La pestaña Pruebas y resultados conserva la gestión global de pruebas, equipos
y conciliación. No se realizaron commits.


### Ajuste de densidad e inscripción inmediata — 2026-10-27

- [x] Tarjetas de 240–280 px sin proporción ni altura fija, metadatos en filas y
  menú de acciones con fondo, borde e icono más visible.
- [x] Selector múltiple al inicio del modal, sin checkboxes exteriores; carga
  remota al abrir, búsqueda, paginación y selección consecutiva sin cerrarse.
- [x] Guardado inmediato por operación y selección confirmada por servidor;
  bloqueo durante envío/refresco y recuperación ante errores de lectura.
- [x] Eliminación del borrador y botones Guardar pruebas/Cancelar cambios,
  conservando la protección de resultados sin guardar y sus accesos directos.

Se conservan el endpoint y sus reglas, y los selectores de otros formularios.


### Hoja de resultados con guardado conjunto — 2026-10-27

Sustituye el guardado inmediato del ajuste anterior por selección local y tabla.

- [x] Tabla editable con una fila por resultado y campos adicionales expandibles;
  nuevas pruebas, filas vacías, intentos adicionales y consulta de equipos.
- [x] Borradores conservados entre búsquedas, páginas y deselecciones; sin envíos
  por clic, con confirmación antes de descartar y un único Guardar cambios.
- [x] GET/PATCH worksheet, lectura paginada, diferencias de inscripciones y filas
  modificadas, autorización y transacción con clave de reintento y auditoría.
- [x] Reglas compartidas con el formulario anterior, medallas validadas contra el
  lote final y aislamiento por competencia, atleta y participación.
- [x] Pruebas backend y de navegador, tabla móvil desplazable con columna fija,
  temas claro/oscuro, lint, TypeScript, build y recaptura Boneyard.

Los resultados guardados solo se editan; no se añade su eliminación ni pegado
Excel. Sin migraciones, dependencias o commits.


### Densidad de hoja de cálculo y acciones con iconos — 2026-10-27

- [x] Celdas con padding de 4 px, controles de 28 px, columnas más estrechas y
  bordes finos; foco, errores y desplazamiento horizontal conservados.
- [x] Prueba truncada en una línea con tooltip completo y metadatos compactos;
  detalles con menos separación y observaciones de altura útil.
- [x] Acciones horizontales solo con iconos: expandir/ocultar, quitar fila y
  quitar prueba, con tooltip en hover/foco y etiquetas accesibles.
- [x] Áreas de interacción de 36 px en móvil/puntero grueso; estilos locales a
  la hoja, sin cambios a componentes compartidos ni al guardado conjunto.

Validación visual y de interacción en ambos temas y tres breakpoints mediante
el harness existente, además de lint, TypeScript y build. Sin cambios de backend.


### Validación legible y alertas de la hoja — 2026-10-27

- [x] Nombres de atributos legibles en la validación anidada y transaccional;
  claves internas conservadas únicamente para asociar campos.
- [x] Filtro numérico de escritura/pegado, validación al salir y previa al envío,
  con filas vacías omitidas y conservación de borradores entre páginas.
- [x] Alert de error con resumen por prueba/campo, foco tras fallar y avisos
  junto a cada celda; errores corregidos de forma independiente.
- [x] Recuperación de respuestas de servidor y conexión sin mostrar contenido
  técnico ni perder borradores o la clave de reintento.

Validación con pruebas backend relevantes y Pint en Laradock, lint, TypeScript,
build y harness con errores locales/remotos y revisión adaptable en ambos temas.


### Notificación temporal de errores de la hoja — 2026-10-27

- [x] Sustituir el resumen dentro del modal por una tarjeta Radix Toast fija
  arriba a la derecha, con mensaje breve y cierre manual.
- [x] Duración de 6 segundos, pausa por hover/foco y reemplazo con reinicio al
  repetir un intento fallido; errores por celda conservados.
- [x] Mostrar solo al fallar un guardado, sin mover el foco, desplazar el modal
  ni abrir confirmaciones de descarte al interactuar con la notificación.
- [x] Viewport fuera de la zona de scroll y en top layer, conservando el ámbito
  accesible de foco del Dialog; sin cambios backend ni dependencias.


### Eliminación de resultados y placeholders — 2026-10-27

- [x] Papelera para resultados guardados, confirmación explícita, eliminación
  pendiente y Deshacer; inscripción y borradores entre páginas conservados.
- [x] Eliminación diferida del borrador enviada mediante delete_result_ids opcional en
  el PATCH existente, con guardado atómico, validación de IDs y reintentos.
- [x] Declaraciones vinculadas enumeradas en la confirmación y eliminadas
  completas con permiso athletes.update, aislamiento y auditoría previa.
- [x] Placeholders de ejemplo en columnas y detalles, con etiquetas accesibles
  y comportamiento predeterminado de componentes compartidos intactos.
- [x] Mantener notificaciones temporales y no mostrar capturas al finalizar.


### Confirmación de eliminación en modal — 2026-10-27

- [x] Reemplazar window.confirm de eliminación por el diálogo local de Radix con
  Cancelar y Eliminar resultado, conservando advertencias y borrado diferido.
- [x] Foco inicial seguro en Cancelar, Escape y retorno a la acción de fila;
  contenido adaptable, desplazable y compatible con ambos temas.


### Placeholders descriptivos — 2026-10-27

- [x] Sustituir valores de ejemplo por el dato esperado en fase, intento, marca,
  unidad, posición y puntuaciones, sin alterar valores ni validaciones.


## Pruebas y resultados con captura directa — 2026-10-28

- [x] Acción Editar en convocatoria con su icono; pruebas en tarjetas compactas,
  menú ellipsis y conteos claros de inscripciones y resultados.
- [x] Hoja completa por prueba con primera columna Atleta o equipo, captura
  local, guardado único, múltiples intentos, eliminación pendiente y Deshacer.
- [x] Conservar borradores entre búsqueda/páginas y al volver de inscripción,
  edición de nómina o vinculación histórica dentro del mismo modal.
- [x] Inscribir varios equipos con la misma selección de referencia e inscribir
  varios atletas individuales mediante los endpoints actuales; actualizar conteos.
- [x] GET/PATCH de worksheet por prueba, Wayfinder, reglas y servicio compartidos,
  transacción, permisos, ámbito federativo, auditoría y protección de reintentos.
- [x] Regresiones backend y harness real para varias inscripciones y resultados,
  guardado, errores, historial, teclado, ambos temas y tres tamaños.

### Nómina compacta de equipos — 2026-11-01

- [x] Sustituir tarjetas y filtros externos por multiselect remoto con tags.
- [x] Conservar integrantes entre páginas/búsquedas, guardado explícito, retirados
      y límite existente; mantener los consumidores previos de MultiSelect.
- [x] Reducir el ancho al editar nóminas y preservar el borrador de resultados.


### Detalles compactos y campos más claros — 2026-11-01

- [x] Redistribuir detalles y observaciones con dos líneas a todo el ancho.
- [x] Quitar card exterior de los buscadores de inscripción, conservando filtros.
- [x] Explicar modalidad y vinculación histórica sin renombrar ni cambiar reglas.


### Retiro de la vinculación histórica — 2026-11-01

- [x] Retirar UI, endpoint, Wayfinder y payloads de declaraciones previas.
- [x] Migrar la columna con limpieza exclusiva del duplicado demo autorizado,
      auditoría, protección de vínculos desconocidos y manifiesto consistente.
- [x] Preservar historial al borrar resultados; retirar exclusiones de conteo.
- [x] Actualizar seeders, pruebas de migración y harness de ambas hojas.

Este bloque sustituye los puntos previos de vinculación y borrado conjunto
de declaraciones; se conserva la captura manual de historial antiguo.


### Enlace temporal de pruebas — 2026-11-01

- [x] Instalar cloudflared con verificación de digest y configurar Quick Tunnel.
- [x] Configurar HTTPS mediante proxies explícitos y conservar el dominio local.
- [x] Cuenta deportiva limitada a la federación ficticia y credenciales privadas.
- [x] Utilidad local para iniciar, consultar y detener/restaurar el túnel.


### Reportes: ayuda y coherencia visual Excel/PDF — 2026-11-01

- [x] Tooltip accesible para exportación habilitada/deshabilitada y filtros pendientes.
- [x] Encabezado Excel compartido: logos proporcionales centrados, títulos y período.
- [x] Aplicar a calendario, informe anual y anexos, ajustando tabla y rangos.
- [x] Regresiones de exportación y revisión visual con Excel nativo frente al PDF.


### Descargas individuales por tipo — 2026-11-01

- [x] Calendario, participantes y resultados separados; gastos con sus resúmenes.
- [x] Validar include único y cargar únicamente las relaciones correspondientes.
- [x] Ajustar títulos, metadatos, pie, nombre de archivo y descripción del diálogo.
- [x] Regresiones de contenido y descargas consecutivas, vacíos, filtros y permisos.


### Identidad visual de reportes — 2026-11-02

- [x] Unificar listado e informe anual con el lenguaje visual del calendario.
- [x] Separar encabezados y filtros; cards neutras sin sombra y badges informativos.
- [x] Resumen anual dividido con cuatro indicadores existentes e iconos pastel.
- [x] Filtros con controles deshabilitados y «Consultando…» durante la solicitud.
- [x] Mantener el año aplicado en metadatos, enlaces y descargas.
- [x] Colores de formato Excel/PDF, categorías multilínea y estados vacíos contenidos.
- [x] Conservar contratos Inertia/Wayfinder, permisos, cálculos e importación.


### Informe anual: resumen visual y pestañas — 2026-11-02

- [x] Resumen inicial con dona por estado anual y barras por tipo de medalla.
- [x] Pestañas Resumen, Atletas, Resultados y Presupuesto con componentes locales.
- [x] Cantidades y porcentajes accesibles, estados vacíos y avisos de datos incompletos.
- [x] Mantener fuentes históricas, total declarado separado y monedas independientes.
- [x] Conservar paginación de logros, importación y descargas completas fuera de pestañas.
- [x] Recharts 3 instalado con pnpm en Laradock; sin cambios de cálculos ni backend.


### PDF anual: resumen ejecutivo y gráficos — 2026-11-02

- [x] Portada A4 con marca, cuatro indicadores, dona y barras en dos columnas.
- [x] Narrativa determinista y detalle completo desde la segunda página.
- [x] Secciones numeradas, tablas compactas, continuidad de textos extensos y pie repetido.
- [x] SVG Data URI generados en PHP sin dependencias ni recursos remotos.
- [x] Estados vacíos, porcentajes y dona al 100 %; cantidades incompletas y monedas separadas.
- [x] Regresiones de exportación/Excel y revisión de todos los folios de cuatro PDFs ficticios.

## Listing summary consistency — 2026-11-02

- [x] Extract the existing budget summary layout into shared presentation components.
- [x] Adopt it in federation, athlete, activity, allocation/request and annual report summaries.
- [x] Preserve all values, comparisons, filter behavior and authorization.
- [x] Standardize typography, padding, minimum height and responsive columns.
- [x] Run frontend lint and production build.
- [x] Verify all six views at 375/768/1440px in light/dark themes, row alignment,
      minimum dimensions and zero/large amounts using synthetic Inertia props.
- [x] Run existing budget, federation and athlete directory browser flows.
- [x] Run backend tests in Laradock: 446 passed; the existing logout expectation
      differs from the controller redirect (`/` versus `/login`).

## 2026-11-02 — Expediente visual de atletas

Implementado: encabezado con badges semánticos, información y documentos al inicio,
gráficos Recharts, estados anuales en timeline y logros agrupados por año.
Selecciones y resultados por evento aparecen al final. Creación y edición
conservan su estructura; el timeline se comparte con edición. No hay nuevas
rutas, dependencias, migraciones ni cambios al PDF.

## 2026-11-02 — PDF visual del atleta

Implementado sobre la descarga existente: resumen A4 con identidad deportiva,
indicadores, gráficos SVG y narrativa determinista; detalle completo con estados
por año, logros, selecciones, eventos y documentos autorizados. Las barras se
agrupan en bloques de hasta ocho años; los bloques antiguos aparecen en el detalle.
No se añaden dependencias ni rutas, ni se modifica la interfaz web pendiente.

## 2026-11-02 — Consistencia de fechas y horas

- Separar fechas civiles de instantes UTC en transporte y presentación.
- Corregir nacimiento en perfil, edición y PDF, y fechas de membresías.
- Compartir formatos React y usar Managua en horas y documentos de presupuesto.
- Unificar el día institucional para edades, calendarios, reportes y traslados.
- Convertir filtros de timestamps y agrupaciones mensuales al calendario local.
- Validar medianoche, cumpleaños, años bisiestos, cambio de mes/año y distintas
  zonas de ejecución frontend; mantener SQLite y PostgreSQL compatibles.
- Conservar datos y esquema existentes; cualquier reparación histórica requiere
  evidencia específica antes de proponer cambios.


## 2026-11-03 — Gráficos de dashboards

- Implementada base compartida de gráficos con Recharts 3 y patrones Shadcn.
- Inicio: área lineal de altas y barras horizontales de disciplinas; panel
  financiero de los últimos 12 meses, condicionado por permisos existentes.
- Asignaciones y solicitudes: montos mensuales por estado, dona de conteos y
  ranking de federaciones; selectores analíticos NIO/USD y reales/simuladas.
- Expediente e informe anual: contenedor y tooltips compartidos, conservando
  sus cálculos, fuentes, tablas y avisos de información incompleta.
- Sin migraciones, rutas, dependencias ni modificaciones de gráficos PDF.


## Formato de solvencia para firma — 2026-11-13

PDF e impresión de asignaciones comparten un formato A4 vertical de una hoja,
con datos bancarios, período rendido y espacios para tres firmas y analista.
Se identifica como pendiente de validación manual: aceptar registra recepción,
no certifica solvencia. Concepto y observaciones se resumen a 300 caracteres
con aviso; el texto íntegro, historial, consumo y saldo permanecen en pantalla.
Los botones distinguen PDF (rojo e icono de Reportes), impresión (borde)
y cancelación (destructivo con confirmación). No cambian permisos ni rutas.
