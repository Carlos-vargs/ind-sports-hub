# Progress

## Complete

- Read `SKILL.md` completely.
- Confirmed the repository is intentionally empty except for `SKILL.md`.
- Confirmed Git remote is `git@github.com:Carlos-vargs/ind-sports-hub.git`.
- Confirmed branch is `main` with no commits yet.
- Initialized Laravel directly in the repository root.
- Installed Laravel Boost according to the generated Laravel agent guidance.
- Installed Laravel Breeze React + TypeScript + dark mode + Pest + ESLint scaffold.
- Installed and generated Wayfinder artifacts.
- Upgraded the frontend foundation to React 19 and Tailwind CSS 4.
- Configured Tailwind CSS 4 through the Vite plugin.
- Installed shadcn/ui with Radix primitives, Lucide icons, and Geist.
- Established the IND visual identity from the official logo and institutional
  social material: orange, charcoal, warm-white, and stone tokens; branded
  light and dark themes; official logo usage; favicon; and authentication
  treatment. The reusable rules live in `docs/BRAND_GUIDE.md`.
- Adapted the Shadcn Dashboard visual language into an Inertia-native login,
  responsive application sidebar, header, user menu, and light/dark theme.
- Added an initial dashboard using the persisted user count and explicit system
  status cards without fictional domain statistics.
- Added an idempotent, local-only fictional demo user seeder for login testing.
- Installed Spatie Laravel Permission and established `Administrador` as the
  only initial role, with the complete application permission catalog.
- Added dedicated administration pages for listing, creating, and editing
  users; assigning roles, direct permissions, and federations; and creating or
  editing roles with their permissions.
- Protected user and role administration routes with `users.view`,
  `users.create`, `users.update`, and `roles.manage` so frontend visibility is
  never the authorization boundary.
- Redesigned account settings with separate profile, password, personal
  details, and notification cards based on the selected Shadcn Dashboard
  reference.
- Added persisted first name, last name, phone, email, address, and Nicaragua
  department or autonomous region fields.
- Added profile and authorization coverage for valid profile updates, invalid
  departments, administrator role changes, and manipulated non-admin requests.
- Replaced the boolean federation-membership field with a many-to-many user and
  federation relationship plus an administrator-only multiselect.
- Added the initial federation model, fictional demo records, and a searchable
  administrator directory based on the selected integration-card reference.
- Added an administrator-only federation creation flow with a dedicated form
  for name, acronym, headquarters, and description, including duplicate
  validation and redirect to the newly created profile.
- Added federation general editing with the same shared form component used by
  creation, prefilled values, duplicate validation, and server-side
  `federations.update` authorization.
- Protected federation data with `federations.view` and
  `federations.assign`; unauthorized users receive no federation catalog in
  account settings and a `403` when requesting the directory directly.
- Added federation profiles with persisted social links, active-athlete and
  activity metrics, and administrator-managed logo and cover images.
- Added an administrator dialog for editing validated Facebook, Instagram,
  YouTube, and website links directly from the federation profile.
- Added active-athlete incremental pagination using an authenticated JSON
  endpoint and `IntersectionObserver`, without exposing inactive athletes.
- Added permission-protected athlete creation and editing in dedicated pages
  reached from the federation profile, with a shared form, nested route
  binding, validated status values, and protection against cross-federation
  updates.
- Compacted athlete cards into a responsive two-to-five-column grid and
  increased each incremental page to 15 athletes.
- Configured federation media through `FEDERATION_MEDIA_DISK`, using Laravel's
  public disk now and preserving a direct configuration path to the S3 disk.
- Added Iconify for social-network brand icons while retaining Lucide for the
  application interface icon set.
- Removed Laradock's Vite port publication so frontend development remains
  controlled from the host without reserving port 5173 in the workspace.
- Installed pnpm inside the Laradock workspace.
- Verified PostgreSQL through Laradock.
- Created the dedicated PostgreSQL database `ind_sports_hub`, owned by the
  local `default` role, and ran the initial Laravel migrations.
- Configured the Laradock Nginx virtual host `ind-sports-hub.test` with
  `/var/www/ind-sports-hub/public` as its document root.
- Ran the initial PostgreSQL migrations and verified the application responds
  with HTTP 200 through Nginx.
- Created initial coordination documentation:
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/ARCHITECTURE.md`
  - `docs/DECISIONS.md`
  - `docs/PROGRESS.md`

## Environment Inspection

Checked on 2026-09-22:

- Node: `v18.20.7`
- Workspace Node: `v26.5.0`
- pnpm: `12.5.1` inside Laradock workspace
- Corepack: available at `/home/carlos/.nvm/versions/node/v18.20.7/bin/corepack`
- Git: `2.34.1`
- Native WSL Docker: not available in this WSL distro
- Docker Desktop bridge: available through `/mnt/c/Program Files/Docker/Docker/resources/bin/docker.exe`
- Docker Compose bridge: available through `/mnt/c/Program Files/Docker/Docker/resources/bin/docker-compose.exe`
- Laradock directory: present at `/home/carlos/personal/projects/laradock`
- Laradock PHP version setting: `PHP_VERSION=8.4`
- Workspace PHP: `8.4.23`
- Workspace Composer: `2.10.2`
- Laradock app host path: `APP_CODE_PATH_HOST=../`
- Laradock container path: `APP_CODE_PATH_CONTAINER=/var/www`
- PostgreSQL service: accepting connections as PostgreSQL `17.11`
- MySQL service: running, but PostgreSQL is preferred for this project
- Redis localhost port `6379`: connection refused

## In Progress

- Calendar/competition registration is integrated; RF-C03 institutional change
  authorization awaits confirmation of requester, approver and publication rules.
- Preparing Phase 4: Boneyard integration, while the requested initial portion
  of Phase 5 federation management and the nested Phase 6 athlete workflow are
  in progress.

## Pending

- Install Boneyard and configure Vite integration.
- Create the first Boneyard-generated skeleton from a real loading state.
- Complete server-side directory pagination and policy workflows
  after the Boneyard foundation is stable.

## Known Problems

- Native Docker commands are unavailable in WSL. Use Docker Desktop's Windows binaries for now. Commands returned:
  - `docker: command not found`
  - `docker-compose: command not found`
- `pnpm` may not be on the default non-login PATH inside Laradock. Use:
  - `export PATH=/home/laradock/.nvm/versions/node/v26.5.0/bin:$PATH`
- Breeze's automatic npm install failed due a Vite peer dependency mismatch. The project uses pnpm successfully.
- Windows must map `ind-sports-hub.test` to `127.0.0.1` in its hosts file before
  the project domain can be opened directly in a browser.

## Next Recommended Task

Begin Phase 4:

```bash
cd /home/carlos/personal/projects/laradock
docker-compose.exe exec workspace bash
cd /var/www/ind-sports-hub
export PATH=/home/laradock/.nvm/versions/node/v26.5.0/bin:$PATH
```

Then install Boneyard, configure its Vite integration, and generate the first
skeleton from a real authenticated loading state.

## Validation

- `php artisan test`: athlete, federation, user, role, and permission coverage
  passed; the full suite reports 63 passed with 366 assertions and retains one
  unrelated logout
  redirect failure (`/login` returned instead of `/`).
- `pnpm lint`: passed.
- `pnpm build`: passed.
- Browser verification: desktop and 390 px mobile layouts passed with no
  horizontal overflow or page errors; department and administrator role
  options were verified interactively.
- Federation browser verification: desktop and 390 px mobile directory layouts
  passed without horizontal overflow; multi-selection and persistence were
  verified interactively.
- Federation profile verification: card navigation, desktop/mobile layouts,
  social links, metrics, and infinite loading from 9 to 18 active athletes
  passed without browser errors or horizontal overflow.
- Federation creation verification: administrator action, dedicated form,
  acronym normalization, desktop/mobile layouts, and permission enforcement
  passed without browser errors or horizontal overflow.
- Federation edit verification: profile action, prefilled shared form, and
  desktop/mobile layouts passed without browser errors or horizontal overflow.

## September 29 - Interview requirements and integration

- Extracted functional requirements for the three interviews with source codes
  and timestamps in `docs/REQUIREMENTS_INTERVIEWS.md`. Technical nonfunctional
  requirements are explicitly distinguished from interview statements.
- Applied the additive migration to local PostgreSQL: optional athlete
  identification/provenance, optional federation Olympic classification,
  annual reports/performance records and private document metadata.
- Updated creation/editing forms with the requested Shadcn Dashboard layout
  and Cover Image upload style, unknown/yes/no choices, yearly history and
  validation. Added an edit action to the federation profile.
- Private attachments require authentication, module update permission and
  matching ownership. Replacement preserves the old file until commit;
  persistence failure rolls back both domain records and staged files.
- Calendar requirements remain documented for a subsequent block under the
  stated scope assumption. Institutional verification workflows, medical and
  antidoping requirements, retention and ambiguous terms await confirmation.
- Validation: 29 relevant tests passed with 247 assertions; `pnpm lint`,
  `pnpm build`, Pint and `git diff --check` passed. Full suite: 71 passed,
  one existing logout redirect failure (`/login` returned instead of `/`).
- Browser validation through agent-browser in Laradock passed at desktop and
  390 px mobile widths, including dark mode and no horizontal overflow or
  console/page errors. Verified creation/editing of both entities, two yearly
  records with retrieval of the earlier year, invalid file rejection, saved
  replacement attachment and a byte-identical protected federation download.
- The in-app browser runtime could not initialize from the WSL workspace;
  agent-browser provided the browser verification. All temporary fictional
  browser records and their private attachments were removed after validation.
- Existing unrelated working-tree changes were preserved; no commits created.

## September 30 - Calendar and competitions continuation

- Reviewed IMPLEMENTATION_PLAN, PROGRESS and interview evidence against the
  current routes, models, forms and tests. Interview fields for athletes and
  federations remain integrated; calendar registration was the missing module.
- Added Competition migration/model, optional execution data and private photo
  and payment evidence using the existing transactional document service.
- Added protected create/edit/show, annual/monthly consultation with database
  pagination, technical permission catalog, sidebar and federation profile link.
- Applied the migration to local PostgreSQL and added only the new permissions
  to the existing administrator role, preserving other permissions.
- Verified 40 relevant tests (402 assertions). Full suite: 77 passed and the
  existing logout redirect failure. Lint, TypeScript/build, Pint and diff check
  passed. React review covered labels, disabled submissions, errors, stable
  list keys, responsive fields and no unnecessary dependencies.
- Browser verification passed at desktop and 390 px mobile, including dark
  upload cards, create with photo, edit with payment evidence, persisted zero
  attendance, unknown amounts, and monthly results after moving a date.
  Temporary fictional competition and two private files removed afterward.
- RF-C03 remains open: requested confirmation of requester/approver and
  behavior before approval. No official approval or effectiveness calculation
  has been invented. Broader Boneyard/profile/directory phases remain pending.
- No commits or pushes. Existing unrelated modifications preserved.

## September 30 - Athlete consultation and remaining integration audit

- Added an athletes.view protected profile with sports information and annual
  history in descending year order. Unknown values remain explicit; identity
  numbers/documents are only delivered with athletes.update. Nested binding
  prevents consulting an athlete through a different federation.
- Added a server-paginated athlete directory (20 records), search and
  federation/state consultation. It includes inactive athletes and enables the
  main menu entry. Federation athlete names link to their individual profiles.
- Five new tests cover read-only permissions, identification isolation,
  download access, cross-federation binding, inactive discovery, pagination
  and filter validation. Relevant suite: 45 passed, 515 assertions. Full suite:
  82 passed, one known logout redirect failure (710 assertions).
- Lint, production build, Pint and diff check passed. Browser verified two
  annual records, unknown values, false/true distinctions, desktop/mobile and
  dark mode without horizontal overflow. Directory filter submission located
  the inactive fixture and its link opened the profile. No page errors.
- Removed the temporary fictional athlete and both yearly records after
  verification. No real records changed, no commits or pushes.
- Completion remains unproven for RF-C03 and official registry verification
  RF-F05: the source does not define the institutional procedures. Calendar
  requester/approver/publication rules were requested and remain unanswered.
  Broader phases in the roadmap are not represented as complete by these tests.

## Integration waiting for institutional definitions

The third consecutive goal review reconfirmed the unresolved institutional
procedures against the current implementation and interview evidence (A03 and
A11 in entrevistas/TRAZABILIDAD.md). Independent athlete consultation and
inactive discovery gaps were addressed in the preceding review. The remaining
institutional behavior cannot be implemented faithfully without these inputs:

- RF-C03: who requests calendar changes, which account/role approves them,
  and whether the existing calendar date remains effective before approval.
- RF-F05: which official registries are checked, who records verification,
  and what evidence/procedure establishes that verification.

No new institutional workflow has been assumed. Existing module implementation
and validation remain as recorded above. Integration must not be marked
complete until the missing rules are provided and implemented/verified.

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


## Controlled signed commits — September 30, 2026

At the user's explicit request, pending changes were grouped into signed
Conventional Commits for permission definitions, private sports records and
achievements, athlete consultation, competitions, dashboard, and documentation.
Shared files were staged selectively so each group includes its own routes,
Wayfinder helpers, permissions, interface and tests. Existing history was not
rewritten. Local interview sources are excluded through .gitignore.

Validation for this commit review: php artisan test returned 87 passed and the
known logout redirect failure (757 assertions); pnpm lint and pnpm build passed.
TypeScript also passed for the isolated staged sports-record, athlete-directory
and competition versions. Pint's --dirty option could not detect Git inside
Laradock, so the modified PHP files were supplied explicitly. Backend commands
ran inside /var/www/ind-sports-hub in the workspace container.

GPG_TTY was configured before signing. Signing initially required the user to
unlock the configured key through GPG; commits then used git commit -S and their
signatures were verified. No credentials, raw interviews, local environment
files, generated build output or temporary verification copies were committed.
No push was requested or performed.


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


## Perfiles, permisos y cuentas — 2026-10-04

Revisados los tres DOCX y TRAZABILIDAD.md. Se añadieron perfiles Encargado, Moderador, Responsable financiero IND, Planificación IND y Codirección IND además de Administrador. Se crearon las cuentas locales mediante UseCaseUserSeeder sin reseedear los datos deportivos. El dashboard y la navegación están acotados por federación; finanzas consulta documentos de pago sin editar competencias. Validación y credenciales de demostración: [ROLES_Y_USUARIOS.md](ROLES_Y_USUARIOS.md).

El menú «Informes anuales» abre una vista por año con las federaciones autorizadas y enlaces a sus informes; reemplaza el antiguo botón deshabilitado de reportes.

## Validación realizada

- Pint, `pnpm lint` y `pnpm build` (TypeScript y Vite): correctos.
- Pruebas nuevas de perfiles y aislamiento: 13 correctas, 358 aserciones.
- Suite completa final: 119 correctas, 1 fallo preexistente, 1352 aserciones. El fallo está en `tests/Feature/Auth/AuthenticationTest.php`, prueba `users can logout`: espera `/` y el controlador redirige a `/login`.
- Navegador: inicio de sesión como Finanzas, Moderador FDA y Encargado FDA; menú financiero sin módulo Atletas; botón de nueva asignación; informe e importación propios del moderador; federación ajena rechazada con 403; configuración bancaria disponible para el encargado; vista de informes a 390 px sin desbordamiento horizontal. Sin errores de JavaScript observados.
- Se conservan los cambios anteriores del repositorio. No se crearon commits.


## Correcciones de atletas y asignaciones — 2026-10-04

Las imágenes adjuntas se pudieron leer desde la ruta WSL. Se comprobó que FDA tiene una cuenta activa USD; el selector anterior la excluía al filtrar NIO. No se alteraron cuentas existentes ni se inventaron destinos. Se oculta el filtro de federación para perfiles federativos, se bloquean letras en los cuatro campos monetarios editables y se aplica la misma validación en Laravel. Se cargan cuentas por contexto federativo con moneda de destino y resumen anual separado.

Validación final: Pint, lint, TypeScript y Vite correctos. Suite completa: 129 pruebas correctas y 1 fallo previo en `users can logout` (espera `/`, recibe `/login`), 1460 aserciones. Pruebas focalizadas de formularios y bancos: 13 correctas, 145 aserciones. En navegador, la cuenta USD existente de FDA aparece; cambiar a FDB limpia el destino y muestra que no hay cuentas. El monto rechaza letras y acepta `1500.50`; la unidad cambia a US$ al seleccionar una cuenta USD. No se enviaron movimientos en la base local durante la comprobación.

Comprobación visual adicional: el Encargado FDA ve en Atletas solo búsqueda por nombre/disciplina y estado, sin selector de federación. Sin errores de JavaScript observados.

## Actualización automática de cuentas — 2026-10-04

Eliminado el botón «Actualizar cuentas» en nuevas asignaciones. Las cuentas se consultan al cambiar de federación y antes de abrir el selector, incluso cuando la lista previa está vacía. La apertura espera la respuesta y conserva una cuenta seleccionada si sigue disponible. Se evita duplicar consultas simultáneas. Validación: lint, TypeScript y Vite correctos; navegador confirma carga, selección de cuenta USD, conservación de la cuenta y de la referencia al reabrir el listado. Sin errores de JavaScript ni movimientos enviados.

## Navegación y acciones federativas — 2026-10-04

Para usuarios de una sola federación sin acceso institucional global, «Mi federación» abre directamente su ficha y `/federations` redirige al mismo destino. El encabezado lateral conserva el logo IND e incorpora el nombre de la federación. El listado permanece para perfiles globales, múltiples federaciones y cuentas sin asignación. Las acciones de informe anual, calendario, bancos, edición y redes sociales se agrupan en un menú de tres puntos junto a los enlaces sociales, respetando sus permisos.

Validación: Pint, lint, TypeScript y Vite correctos. Suite: 130 pruebas correctas, 1472 aserciones y el fallo previo de cierre de sesión (espera `/`, recibe `/login`). Navegador con Encargado FDA: redirección a ficha, identidad lateral, opciones y diálogo de redes correctos; ancho móvil 390 px sin desbordamiento ni errores de JavaScript. No se modificaron datos locales ni se crearon commits.
## PDF e impresión de asignaciones — 2026-10-04

El detalle presupuestario incorpora «Descargar PDF» e «Imprimir». Laravel genera un PDF A4 con logo IND, datos administrativos, responsables, estado e historial; la impresión utiliza el mismo documento sin sidebar y abre el diálogo del navegador. Ambas rutas aplican la Policy de consulta, sin modificar estado, datos ni notificaciones. Se añadió Dompdf 3.1.6 y se regeneró Wayfinder.

Validación: Pint, lint, TypeScript y Vite correctos. Suite completa: 134 pruebas correctas, 1558 aserciones y el fallo previo de cierre de sesión (espera `/`, recibe `/login`). Comprobada descarga real desde `/budget/3`, contenido visual de sus dos páginas A4 y apertura de la vista imprimible; sin errores de JavaScript. No se crearon commits.
## Selector de años en reportes — 2026-10-04

Reemplazadas las entradas numéricas de año del listado de reportes y del informe anual por un selector compartido con icono de calendario, cuadrícula de doce años y navegación entre períodos. Mantiene el rango 1900–2100 y el envío con «Consultar», sin introducir día o mes en un informe anual. Lint, TypeScript y Vite correctos; navegador confirma consulta de 2025 desde el listado, cambio a 2026 en la ficha y selector móvil a 390 px sin desbordamiento ni errores de JavaScript.
## Exportaciones anuales, filtro institucional y registro PDF del atleta — 2026-10-04

El informe anual ofrece Excel y PDF por federación y año consultado. Ambos se generan desde `FederationAnnualReport::build`, con resumen, categorías, todos los logros y resultados, criterios de lectura y datos legados cuando existen. Excel separa las secciones en hojas y conserva texto literal, datos desconocidos y totales por moneda. Los perfiles institucionales pueden filtrar el directorio de informes por federación; los usuarios federativos mantienen su alcance. El detalle del atleta agrupa a la derecha regreso a la federación, edición y descarga PDF, con iconos. La descarga usa el mismo contenido autorizado que la consulta; identificación y documentos siguen dependiendo del permiso de edición.

Validación: Pint, lint, TypeScript y Vite correctos. Suite completa: 141 correctas y el fallo previo en cierre de sesión (espera `/`, recibe `/login`), 1659 aserciones. Pruebas finales focalizadas: 7 correctas, 101 aserciones; cubren archivos reales, resultados más allá de la página visible, texto que inicia con fórmula, año, permisos e identificación. Navegador: filtro FDA del administrador, Excel y PDF FDA 2026, acciones alineadas y PDF de Andrea Aguilar, vista móvil a 390 px sin desbordamiento ni errores de JavaScript. No se alteraron registros ni se crearon commits.

## Diseño uniforme de selectores — 2026-10-04

Se tomó como referencia Language de Form 07 de Shadcn Dashboard. Los cinco selectores nativos de Atletas y Competencias ahora usan Select; selección simple y múltiple comparten estilos de campo compacto de 32 px, borde, flecha y opciones con marca a la derecha. MultiSelect de bancos conserva búsqueda y selección múltiple, con navegación por flechas, Inicio/Fin y activación con teclado. Eliminadas las alturas diferentes en los selectores de la ficha federativa.

Validación: lint, TypeScript y Vite correctos; sin selectores HTML nativos en el código de la aplicación. Navegador confirma filtros FDA/activo en Atletas, FDA/enero en Competencias, selección federativa del formulario, bancos múltiples, búsqueda sin resultados y activación con teclado. Comprobados escritorio y móvil de 390 px con tema oscuro, sin desbordamiento ni errores de JavaScript; el selector de cuenta presupuestaria sigue cargando automáticamente la cuenta USD de FDA. No se guardaron cambios en registros ni se crearon commits.

## Alineación de filtros — 2026-10-04

Los grupos de filtros usan flex-col con gap en lugar de space-y: los controles ocultos de Radix dejan de añadir separación a sus contenedores. FilterActions reserva la línea de etiqueta para alinear los botones de consulta sin depender de la altura de los mensajes de error. Los selectores de fecha/año y el buscador de atletas de la ficha federativa ahora comparten los 32 px de inputs, Select y botones. Ajustadas las barras de Atletas, Competencias, Informes, informe anual y Asignaciones.

Validación visual y mediciones DOM: todos los controles de cada fila de Atletas y Competencias comienzan en y=206 y tienen 32 px; Informes en y=188 e informe anual en y=326, también 32 px. En móvil a 390 px no hay desbordamiento y el informe anual conserva alineación en la misma fila. Sin errores de JavaScript ni cambios en los registros.

Comprobación final: lint, TypeScript y Vite correctos. Los filtros de atletas de la ficha federativa también comparten y=649 y 32 px de alto.

## Año del calendario limitado al presente — 2026-10-04

El calendario reutiliza YearPicker de Reportes en lugar del input numérico. YearPicker admite un máximo configurable y la última cuadrícula termina en ese año, con navegación futura desactivada. Laravel proporciona el año actual y valida el rango 1900–año actual en el índice; el formulario presenta los errores del filtro. Este límite afecta a la consulta del calendario, sin cambiar fechas de planificación.

Validación: Pint, lint, TypeScript y Vite correctos. Competencias: 7 pruebas correctas, 175 aserciones, incluyendo reloj simulado en 2031, año actual, años anteriores y rechazo del siguiente año. Navegador confirma selector hasta 2026 y consulta de 2025.

Selector comprobado en móvil de 390 px sin desbordamiento, años futuros ni errores de JavaScript.

## Preparación de commits organizados — 2026-10-04

Revisado el árbol completo y separados cambios por dependencias, idioma, controles compartidos, autorización, presupuesto y bancos, historial anual, exportaciones, navegación, filtros, límites de precarga y documentación. Las partes de archivos compartidos se preparan por separado sin alterar el contenido final. La nueva contraseña inicial de usuarios de demostración se lee de DEMO_USER_PASSWORD y no se versiona; sin configuración se crean los roles y se omiten usuarios nuevos.

Validación final: Pint, lint, TypeScript y Vite correctos; suite completa con 143 pruebas correctas, 1714 aserciones y el fallo previo de logout (espera /, recibe /login). Se conserva ese comportamiento ajeno a los cambios solicitados.

## Límite de años en informes anuales — 2026-10-04

El listado de informes y el informe anual por federación pasan currentYear desde Laravel a YearPicker. Se permite consultar desde 1900 hasta el año actual; la validación del servidor aplica también a las descargas Excel/PDF y rechaza consultas futuras por URL. El máximo se actualiza automáticamente con el año del servidor.

Validación: Pint, 15 pruebas de informes correctas (260 aserciones), lint, TypeScript y Vite. La prueba con reloj en 2031 verifica el año predeterminado, consultas anteriores y rechazo de años fuera del rango en ambas vistas y exportaciones.

## Revisión de avance y validación para commits — 2026-10-07

Revisados código, documentación, árbol de trabajo e historial. Están implementados
la base Laravel/Inertia/React/Wayfinder, shell responsive y temas, autenticación,
administración de usuarios y roles, seis perfiles operativos y aislamiento por
federación; gestión de federaciones y atletas, historial anual y documentos
privados; calendario, importación Excel, informes y exportaciones; bancos,
asignaciones NIO/USD, recepción, cancelación y auditoría de movimientos.

El dashboard tiene consultas persistidas y gráficos, pero conserva indicadores
explícitamente demostrativos. La fase 7 no está completa: falta sustituir esas
series y completar el alcance de indicadores previsto. También siguen pendientes
Boneyard y su primer skeleton real, paginación del directorio federativo,
secciones adicionales del expediente y reglas institucionales RF-C03/RF-F05.
Los módulos operativos implementados no equivalen a completar todas las fases.

Validación actual en Laradock: Pint, pnpm lint y pnpm build (TypeScript/Vite)
correctos. Suite completa: 144 pruebas correctas, 1 fallo preexistente y 1790
aserciones. El fallo de users can logout espera / y recibe /login, en
tests/Feature/Auth/AuthenticationTest.php:49. Las pruebas de límite anual pasan.
Revisión React: currentYear tipado, YearPicker compartido, etiquetas y errores
asociados y validación independiente del servidor; sin nuevos efectos ni consultas.

Pint --dirty necesitó una excepción safe.directory temporal para este repositorio
en el contenedor por diferencia de propietarios; no se modificó la configuración
global. Se separan la corrección anual con sus pruebas y la documentación de
avance en commits firmados. No se incluyen archivos generados ni datos locales.

## Federaciones, selecciones, resultados y datos de 2026 — 2026-10-08

Implementados grupos nacionales con historial, convocatoria independiente,
personal IND/federativo sin cuenta, pruebas y participaciones con nómina conservada,
resultados por fase/intento y reconocimientos colectivos/individuales. Integrados
expedientes e informes, con conciliación explícita del legado sin doble conteo.
Gastos por concepto/naturaleza/moneda y permisos específicos también sobre campos
antiguos. Exportaciones calendario Excel/PDF completas por período, anexos
autorizados, logos opcionales y protección de datos personales/fórmulas.

Aplicada migración y actualización incremental de permisos en el entorno local.
Seeder privado explícito ejecutado: 183 registros; repetición 0 creados,
183 omitidos, 0 pendientes. Incluye dos federaciones, veinte expedientes,
62 actividades, veinte grupos, 21 membresías y once declaraciones. Nueve gastos
ejecutados de Copa Kime suman exactamente NIO 92.300, verificados en la base.
Conservadas 27 incidencias documentales y totales declarados 1.500/200 separados
de los veinte expedientes. No se importaron años anteriores ni asociaciones
inventadas de resultados ambiguos. Fuentes y datos reales ignorados por Git.

Validación: Pint, pnpm lint y pnpm build correctos. Suite completa: 162 pruebas
correctas y el mismo fallo preexistente de logout (1998 aserciones): espera `/`
y recibe `/login`, AuthenticationTest.php:49. Pruebas ficticias cubren aislamiento,
finanzas antiguas, grupos/nóminas, medallas, fases, fechas, logos, exportación,
idempotencia, conflictos y rollback. Revisados React y accesibilidad de formularios.

Revisión con Edge/Playwright: convocatoria de atleta y técnico sin cuenta,
creación de prueba/participación/resultado final, preselección y gasto;
descargas PDF/Excel HTTP 200; escritorio y móvil de 390 px sin desbordamiento ni
solapamiento de pestañas. El navegador integrado no pudo iniciar por `sandboxCwd`
en WSL; se usó Edge local. Las cuentas y datos ficticios de revisión se retiraron.
No se crearon commits ni se hizo push. Instrucciones operativas en FEDERATION_IMPORT.md.

Ajustadas tarjetas y formularios de competencias con fondo blanco en modo claro.
Categorías de actividad convertidas a selección múltiple del catálogo y relación
persistida; validación de pertenencia federativa, limpieza explícita de selección
y preservación del texto importado. Organizador vacío usa las siglas en formulario,
detalle y exportaciones; los nombres indicados se conservan.

Validación de estos ajustes: 21 pruebas del módulo pasan (375 aserciones), Pint,
pnpm lint y build correctos. Suite completa: 163 pruebas correctas y únicamente
el fallo preexistente de logout (2017 aserciones). Verificados en Edge los fondos
blancos del formulario y del editor de personal, siglas predeterminadas y ausencia
de desbordamiento móvil; la revisión no modificó datos deportivos.

## Copa de Pesas 2026 de demostración

Cargado evento local 66 de FEDELEPNI: «DEMOSTRACIÓN · Copa de Pesas 2026»,
realizado el 26/09/2026. Cinco atletas existentes, cuatro categorías controladas,
tres modalidades, doce pruebas, quince participaciones y 45 resultados (intentos,
mejores marcas y totales). Tres acompañantes ficticios y cinco pasos auditados.
Quince premios finales: doce oros y tres platas; intentos sin medallas. Los datos
se identifican como simulados y aparecen directamente en expedientes e informe
anual, sin alterar identidad, membresías ni historial legado.

Seis conceptos por naturaleza: NIO 50.000 presupuestados, 48.000 ejecutados.
Repetición del seeder: 119 referencias omitidas, sin duplicados ni sobrescritura.
El seeder es explícito, atómico, limitado a local/testing y usa referencias de
procedencia; seis pruebas ficticias cubren carga, historial, totales, repetición,
reutilización de modalidades, referencias faltantes/ajenas, borrados y rollback.

Pint correcto. Suite completa: 169 pruebas pasan y persiste el único fallo conocido
de logout (2079 aserciones). Revisión Edge en escritorio y móvil sin desbordamientos:
evento realizado, auditoría, convocatoria, doce pruebas, diez mejores marcas,
cinco totales, desglose financiero e historial del atleta con nueve resultados.
Excel/PDF descargados con HTTP 200 y anexos de participantes/resultados/gastos;
Excel incluye las 45 filas de resultados y PDF contiene los cinco participantes
y ambos totales. Retirada la cuenta temporal de revisión. No hubo cambios de
interfaz que requirieran nuevo lint/build; no se crearon commits ni se hizo push.

## Convocatoria e inscripción rápida — 2026-10-08

Implementado el panel compartido desde Convocatoria y Pruebas/resultados. Selección
por tarjetas blancas, filtros en servidor y páginas de 12, conservación entre
búsquedas/páginas y límite de 100. Asignaciones por categoría con ajustes por
atleta, convocatoria sola y equipos con nómina explícita. Resumen antes de guardar,
confirmación al cerrar con selección y conservación del borrador ante errores.
La convocatoria y las pruebas usan tarjetas paginadas y un solo editor contextual;
personal plegable, finales resumidos e intentos/fases consultados bajo demanda.

Backend sin migraciones: referencias federativas y tipos validados dos veces,
transacción bajo bloqueo del evento, reutilización de participantes/inscripciones,
reactivación explícita de retirados, nóminas con resultados protegidas y auditoría
con UUID/huella/cantidades para doble envío. UUID generado por Laravel: funciona
sobre HTTP local. Las exportaciones siguen consultando la totalidad de registros.

Validación: 10 pruebas nuevas con fixtures ficticias, incluidas 200 personas,
12 registros por página, ausencia de datos personales en candidatos, fases diferidas,
permisos/ámbito, categorías desconocidas, convocatoria sola, reactivación, equipos,
reintentos y rollback. Bloque de convocatoria/resultados/exportaciones: 24 pruebas,
308 aserciones. Suite completa: 179 pasan, 1 fallo previo de logout, 2187 aserciones;
el fallo conserva la diferencia documentada entre redirección `/` y `/login`.
Pint, pnpm lint, TypeScript/build y git diff --check correctos.

Revisión en Edge local (navegador integrado bloqueado por conexión WSL): cinco atletas
de cuatro categorías, quince inscripciones, un solo POST; selección persistente
entre página y búsquedas, checkbox por teclado, aviso al cerrar y resultados de la
copa de pesas consultados progresivamente. Móvil de 390 px: panel de 390×844, tarjetas
blancas y ausencia de desbordamiento. Dos POST simultáneos sobre PostgreSQL generan
una sola auditoría para el envío y cinco convocatorias, sin duplicados. Borrador
conservado al rechazar un retirado y guardado posterior a reactivación explícita.
Nómina editada con diez candidatos paginados; Excel/PDF de pesas con anexos responden
HTTP 200. Referencia visual: competición local 66. El caso antes requería veinte
guardados (cinco llamadas y quince inscripciones); ahora requiere uno, con asignación
de modalidades por cuatro categorías y sin desplegar las 45 fases en la ficha.

Retiradas la cuenta, la federación y los 200 atletas temporales de revisión al
cerrar la validación. Los registros reales y la copa de demostración se conservan.
No se crearon commits ni se hizo push.

### Filtro por nombre del calendario

Añadido campo «Nombre de la competencia», combinado con año, mes y federación.
La búsqueda parcial no distingue mayúsculas, omite espacios exteriores y trata
los caracteres `%` y `_` literalmente. Se aplica a eventos con fecha y «Por
confirmar», conserva el filtro al paginar y lo envía a las exportaciones Excel/PDF.

Validación del filtro: 12 pruebas de calendario/exportaciones correctas (264
aserciones), Pint, pnpm lint y build correctos. Sin commits ni push.

### Ficha federativa con pestañas y catálogo central — 2026-10-08

Integradas Atletas, Selección nacional y Catálogos en la ficha, conservando hero,
acciones y contadores compactos bajo el logo. La pestaña vive en la URL, admite
recarga, atrás/adelante y teclado; `/federations/{id}/teams` redirige al mismo perfil.
Grupos usan tarjetas blancas, filtros alineados, un editor contextual y consultas
seguras de 12 atletas; no se entrega el directorio completo al abrir la pestaña.

Aplicada migración incremental de categorías base. Se preservan IDs, claves y
relaciones de los tipos anteriores; 69 kg concentra sus tipos Sub 17 y Juvenil,
sin edades deducidas. El nombre `65` conserva su estado pendiente. Se registran,
editan y desactivan bases, tipos y modalidades desde Catálogos, con alcance y
permisos backend. Los selectores separan base/tipo y los importadores resuelven
catálogos manuales sin duplicarlos. Elementos inactivos quedan disponibles para
conservar referencias existentes, pero no para nuevas asignaciones.

Unificado `form-modal` para grupos, membresías, convocatoria, pruebas, resultados,
gastos, logros, estados anuales, catálogos, redes, carga histórica y presupuesto.
Encabezado y acciones están fuera del cuerpo desplazable; botón externo asociado
al formulario mediante `form`, cierre visible y controles desplegables portados.
Reserva de resumen y placeholders de integrantes; búsquedas conservan las tarjetas
anteriores durante carga, selección y borrador ante errores.

Validación: suite PHP en Laradock, **189 pruebas correctas y 1 fallo previo de
logout, 2348 aserciones**. El fallo sigue esperando `/` frente a `/login`.
Pint, pnpm lint, TypeScript/build y git diff --check correctos. Previsualización de
carga real: 0 creados, 183 omitidos, 0 pendientes. Repetición local de la copa de
pesas: 119 referencias omitidas, sin sobrescritura, conservando 5 atletas,
12 pruebas, 45 resultados y NIO 50.000/48.000 de presupuesto/ejecución.

Revisión Edge en escritorio y móvil de 390 px: pestañas y enlaces antiguos,
Catálogos de pesas y formularios; creación ficticia de una base con dos tipos,
modalidad, grupo e integrante. Error de edades conserva borrador; selección persiste
entre páginas, máximo 12 tarjetas. Seleccionar integrante produjo desplazamiento
vertical de **0 px**; filtros de grupo tienen la misma coordenada vertical.
Modales móviles de 390×844 con acciones y cierre visibles; logros, selector,
redes y carga histórica sin desbordamiento. Excel/PDF del calendario 2026 con
participantes, resultados y gastos responden HTTP 200 tras conciliación.

Retirados la cuenta temporal pendiente de tarjetas, sus sesiones, la federación
ficticia y sus 25 atletas, grupos y catálogos de revisión. Datos reales y copa de
demostración conservados. Artefactos visuales permanecen locales fuera de Git.
No se crearon commits ni se hizo push.

### Ajuste visual de contadores, pestañas y paneles federativos — 2026-10-08

Contadores compactos con iconos centrados sobre los números. Pestañas con iconos,
separador superior y subrayado activo; «Selección nacional» se llama «Selecciones».
Selecciones muestra cantidad filtrada junto al título, acción principal arriba a
la derecha, filtro de tipo y búsqueda a la derecha del encabezado, como Atletas.
Catálogos también reúne acciones arriba a la derecha, cantidad y búsqueda junto
al encabezado; modalidades se administran desde esa barra.

pnpm lint y build correctos (incluye TypeScript); git diff --check correcto.
Revisión Edge: dos iconos de contadores y tres de pestañas, cantidad de 11 grupos
coincidente con el servidor, contador a cero al buscar sin coincidencias, botón
sobre encabezado y filtros alineados. Móvil de 390 px: tres pestañas en una fila,
navegación funcional y Selecciones/Catálogos sin desbordamiento horizontal.
Cuenta y sesiones temporales de revisión retiradas. Sin commits ni push.

### Cabecera compacta y selección múltiple estable — 2026-10-08

Contrastada la referencia pública y las cuatro capturas recibidas. Contadores y
pestañas comparten fila en escritorio, con separador e iconos de 16 px; se elimina
la fila adicional que aumentaba el blanco de la ficha. Añadir integrantes admite
checkboxes, selección de visibles y limpieza, preservando selección entre páginas
y búsquedas. El resumen muestra solamente cantidad; se elimina la tarjeta superior.

Nuevo POST de membresías en lote: máximo 100 atletas, permisos y ámbito federativo,
validación repetida bajo bloqueo del grupo, transacción y conteos creados/omitidos.
No modifica membresías abiertas; conserva cerradas y referencias históricas.
Rutas individuales compatibles. Se mantienen borrador y errores de selección.

Tarjetas con alturas uniformes, nombre/categoría de dos líneas, estado reservado,
placeholders de fechas y observaciones. Los datos cargados permanecen al recargar;
los placeholders iniciales reservan las dimensiones del listado. Convocatoria de
competiciones adopta el mismo patrón y conserva sus permisos y flujo de lote.

Validación Laradock: 15 pruebas específicas correctas (207 aserciones); suite
completa, 192 correctas y el único fallo previo de logout (2370 aserciones).
Pint correcto, pnpm lint y build correctos. Edge: cabecera en una fila, candidatos
208 px, integrantes 320 px y convocatoria 240 px, todas las tarjetas con el mismo
alto en su listado. Desplazamiento al seleccionar: 0 px. Tres atletas seleccionados
entre dos páginas, guardados en un POST y consultados desde integrantes. Móvil de
390 px sin desbordamiento horizontal. Eliminados cuenta, sesiones y fixture de
25 atletas de revisión; registros reales y evento 66 conservados. Sin commits
ni push; documentos privados y artefactos locales fuera de Git.

### Ajuste de pestañas al borde inferior (2026-10-08)

La fila de contadores y pestañas alinea sus elementos al borde inferior de la
cabecera federativa. La línea activa queda en el borde del bloque, manteniendo
los tamaños y la distribución adaptable existentes.

### Contadores compactos de federación (2026-10-08)

Icono, cantidad y etiqueta de cada contador se presentan en una línea. Se reduce
la altura del pie de cabecera conservando las pestañas en su borde inferior y
el ajuste de los contadores en pantallas estrechas.

Tipografía del pie federativo unificada a 14 px para cantidades, etiquetas y
pestañas, también en móvil; se conservan los pesos y colores de cada elemento.

### Revisión y commits firmados (2026-10-08)

Por autorización del usuario, los cambios se agrupan en siete commits: dominio
deportivo y catálogos; reportes y exportaciones; importación privada; evento de
demostración; modales; integración de interfaz; documentación. Firma GPG activada
y verificada con la clave ya configurada. No se ejecuta push.

Revisión de 140 archivos del lote sin credenciales ni datos personales reales
versionados. Documentos fuente, datos privados, logs y salida de build permanecen
ignorados. Validación previa en Laradock: Pint correcto; suite completa con
192 pruebas correctas y el fallo de logout previamente documentado (la prueba
espera `/`, la aplicación redirige a `/login`), 2370 aserciones. Lint y build
correctos. No se modifican los archivos de autenticación.

### Catálogo compacto y checkbox uniformes (2026-10-08)

Se aclara la disponibilidad de categorías, tipos y modalidades con el texto
“Disponible para nuevos registros” y la conservación del historial al desactivar.
Solo las tarjetas de tipos se compactan: padding de 12 px, texto de 14 px,
badge de estado, edición pequeña y dos columnas en escritorio. Su listado usa
la variante compacta del modal compartido (máximo 672 px), con “Añadir tipo”
arriba a la izquierda y una columna en móvil.

Se sustituyen los doce checkbox nativos deportivos por el componente Radix
compartido de 16 px, corrigiendo selectores `data-state` y mostrando un signo
menos para el estado indeterminado. MultiSelect conserva búsqueda y teclado,
con controles etiquetados sin botones anidados. Los menús conservan sus
primitivas y armonizan indicadores. Roles y permisos convierten explícitamente
los booleanos; se elimina el wrapper legado sin usos. La biblioteca de referencia
queda documentada como requisito para componentes nuevos.

Validación en Laradock: `pnpm lint` y `pnpm build` correctos. Revisión en Edge con
componentes compilados reales y respuestas Inertia ficticias interceptadas:
modal de 672 px, etiquetas largas, escritorio y móvil de 390 px, temas claro y
oscuro, checkbox de 16 px, un cambio por clic en etiqueta y barra espaciadora.
MultiSelect conserva selecciones al buscar, admite Home/End y Escape y mantiene
los valores elegidos. Sin errores JavaScript. El navegador integrado falló al
conectar desde WSL; se utilizó Edge como alternativa. No se escribieron datos ni
se cambiaron backend, dependencias o autenticación. No se ejecutan pruebas PHP
porque este bloque modifica exclusivamente interfaz y documentación; el fallo
previo de logout no se reevalúa en esta entrega. Sin commits ni push.

### Contraste de checkbox en modo oscuro (2026-10-08)

La clase `dark:bg-input/30` prevalecía sobre el fondo del estado marcado.
Se añaden variantes explícitas de fondo primario para marcado e indeterminado
en modo oscuro. Los indicadores de menú utilizan las mismas variantes y dejan
de forzar el color de todos los descendientes al recibir foco, preservando el
contraste del icono sobre el fondo seleccionado.

Lint y build correctos dentro de Laradock. Revisión con respuestas ficticias:
el checkbox marcado oscuro conserva fondo y borde `primary`, texto/icono
`primary-foreground` con contraste, y responde una vez por pulsación de espacio.
Se repiten las verificaciones de selector múltiple, temas y móvil de 390 px.
Sin modificaciones de datos ni commits.

### Revisión estructural de base de datos (2026-10-08)

Se inspeccionó la estructura de PostgreSQL desde Laradock y se contrastó con
migraciones y modelos: 43 tablas, 400 columnas, 63 claves foráneas y las
17 migraciones aplicadas. `docs/DATABASE_SCHEMA.mmd` incluye el Mermaid completo;
`docs/DATABASE_SCHEMA.md` presenta siete módulos, referencias polimórficas,
restricciones únicas, acciones de FK y puntos de análisis del esquema legado.
Cobertura completa verificada y nueve diagramas validados con el parser Mermaid.
Consulta exclusivamente de metadatos; sin cambios de base, filas personales,
migraciones o commits. No se ejecutan lint/build ni suite PHP porque la entrega
consiste en documentación de estructura, sin cambios de código de aplicación.

### Financiación y registro rápido de gastos (2026-10-08)

Migración aplicada localmente: las asignaciones y actividades tienen indicador
de simulación; los gastos conservan financiación, versión y anulación. El saldo
se calcula con una bitácora de cargos y reversiones. Los ejecutados pendientes
siguen en la ejecución sin consumir fondos; no se resta `rendered_amount`.
Las correcciones y anulaciones requieren motivo y preservan los valores previos.

Rutas de lote e individuales comparten validación y transacción, aislamiento,
bloqueo ordenado y clave idempotente. La cancelación de una asignación con cargos
netos se rechaza. Las asignaciones simuladas se muestran identificadas, pero se
excluyen de los totales reales. Las exportaciones y el informe anual distinguen
el origen presupuestario del año de ejecución de la actividad.

El listado editable muestra doce registros por página y permite cien filas
modificadas. Conserva borradores entre páginas y pestañas; avisa al abandonar.
Las acciones de pruebas están a la derecha, los tres filtros en una fila y
la región accesible de estado no ocupa espacio vacío. Se corrigió la generación
de UUID en HTTP local mediante `crypto.getRandomValues` cuando no está disponible
`crypto.randomUUID`, manteniendo claves aleatorias para idempotencia.

El seeder explícito `WeightliftingDemoBudgetSeeder` se ejecutó y repitió sin
sobrescritura: asignación ficticia #5, NIO 50.000 originales, seis gastos
ejecutados con NIO 48.000 consumidos y NIO 2.000 disponibles. Evento #66.
No se crearon usuarios ni cuentas bancarias.

Validación en Laradock: suite completa con 204 pruebas correctas y el fallo
previo de logout (espera `/`, obtiene `/login`); 32 pruebas específicas con
329 aserciones correctas tras los ajustes y diez pruebas financieras correctas
tras completar los totales. La última verificación de presupuesto y financiación
pasó 19 pruebas / 219 aserciones. Pint, pnpm lint y pnpm build correctos. La prueba
concurrente en un esquema PostgreSQL aislado confirmó que dos eventos no
sobregiran una asignación y que el doble envío genera un cargo. El esquema
de prueba fue eliminado.

Revisión del evento y asignación con Edge/Playwright: escritorio, móvil de
390 px, tema oscuro, dos filas de borrador conservadas al cambiar de pestaña,
modal sin hueco de estado, exportaciones Excel/PDF reales y ausencia de errores
JavaScript. Se utilizó una sesión temporal de un administrador existente,
revocada al terminar; no se guardaron gastos de revisión en datos reales.

Diagrama actualizado: 44 tablas, 419 columnas, 68 FK y 18 migraciones aplicadas.
Los nueve diagramas Mermaid se validaron. Sin commits ni push.

### Pestañas presupuestarias y etiquetas opcionales (2026-10-08)

Asignación #5 revisada con Documento como entrada, Historial institucional y
financiero separados, Desglose de seis gastos vinculados y saldos persistentes.
Pestaña en URL; gastos y movimientos paginados independientemente a doce filas.
Sin permisos financieros, el backend omite ambos conjuntos y normaliza Desglose
a Documento. Los cargos anteriores usan sus instantáneas de concepto.

Se centralizó `(opcional)` mediante `fieldLabel` y declaraciones explícitas en
formularios. Se contrastaron reglas backend para atletas, grupos, pruebas,
resultados, gastos, presupuestos, catálogos, cuentas bancarias, usuarios y perfil.
Autenticación conserva campos obligatorios y controles con valores predeterminados.
Se retiró “si se conoce”; filtros no se etiquetan como opcionales. Unidad de
marca, fechas y período rendido ajustan la etiqueta según sus condiciones.

Suite completa en Laradock: 207 pruebas correctas / 2541 aserciones totales y
un fallo previo de logout (espera `/`, obtiene `/login`). Las tres nuevas pruebas
de presupuesto pasaron: valores predeterminados/permisos, paginación y
reasignación/anulación sin doble conteo. Pint, pnpm lint y pnpm build correctos.

Edge/Playwright confirmó pestañas, enlaces directos, recarga, atrás/adelante,
seis gastos, teclado, escritorio y móvil de 390 px, ambos temas sin errores JS.
PDF e impresión completos; etiquetas opcionales y período rendido condicional
verificados en formularios reales sin guardarlos. La sesión temporal de revisión
fue revocada. Sin migraciones, seeders, cambios de datos de negocio, commits o push.

### Números legibles en tarjetas (2026-10-08)

Se unificaron contadores, importes y marcas visibles en tarjetas mediante
`formatCount`, `formatAmount` y `formatMark`: formato es-NI, importes con dos
decimales y marcas con hasta cuatro decimales sin ceros finales. Las cifras de
cadenas decimales se procesan con BigInt para conservar precisión. Se mantienen
cero, unidades, monedas y estados de información ausente.

Se revisaron dashboard, presupuesto/documento/desglose, gastos, federaciones,
selecciones, pruebas, expedientes/logros e informes anuales, además de tarjetas
de usuarios y roles. Se conservan años, fechas, referencias, categorías, textos
libres, valores de inputs, opciones de selectores y series de gráficos.

Lint y build correctos dentro de Laradock. Verificación directa de utilidades:
separadores, contadores grandes, centavos, números negativos, ausencia de valor
y marcas como `99999999999999.1234` sin pérdida de cifras.
Edge/Playwright confirmó presupuesto #5 con 50,000.00 / 48,000.00 / 2,000.00,
desglose, escritorio y móvil de 390 px, ambos temas sin errores JavaScript ni
desbordamiento. Los inputs de gastos conservaron `12000.00` y `11500.00`,
incluso al cambiar de pestaña. Se revocó la sesión temporal de revisión.
No se ejecutó suite PHP: no hubo cambios de backend. No hay migraciones, seeders,
cambios de datos de negocio, modificaciones de exportaciones, commits o push.

### Entrega mediante commits firmados (2026-10-08)

A petición del usuario, se separó la entrega en financiación y auditoría,
controles y etiquetas, vistas de presupuesto y gastos, formato numérico y
documentación. Todos los commits se crean con la firma GPG configurada.
La firma inicialmente falló; se retomó tras desbloquear el agente de firma.

Validación previa a la entrega en Laradock: Pint, pnpm lint y pnpm build
correctos; suite PHP con 207 pruebas aprobadas y el fallo conocido de logout
(espera `/`, recibe `/login`), con 2541 aserciones totales. No se hizo push
ni se incluyeron documentos privados, datos reales o artefactos generados.

### Casos de uso y accesos por rol (2026-10-08)

Se añadió `CASOS_DE_USO_Y_ACCESOS.md`: un diagrama general y seis por perfil
predeterminado, con actores, óvalos y referencias a una matriz de 34 casos.
Se contrastaron catálogo de roles/permisos, seeders, rutas, middleware,
Form Requests, controladores y política presupuestaria. La documentación
distingue consulta, escritura, exportación, alcance federativo y condiciones
financieras; no representa aprobación de calendario ni transferencias bancarias.

Se actualizaron Roles y usuarios y Arquitectura para incluir gastos, selecciones,
catálogos y modalidades, aceptación presupuestaria con vinculación federativa,
cancelación sin consumo neto y acceso a datos privados. Se aclaró el comportamiento
real del formulario administrativo de usuarios: asigna accesos bajo permisos
de creación/edición de usuarios, sin aplicar permisos adicionales del catálogo.
El bootstrap de un único rol y la validación anterior se conservan como historia.

Validación: los siete bloques pasaron `mermaid.parse` y `mermaid.render` con
Mermaid 11 en Edge headless. Se inspeccionó el renderizado de perfiles y se
redujo la anchura del resumen general. Una comprobación estática cruzó los
perfiles de los 34 casos con `RoleCatalog` y los códigos de cada diagrama:
Administrador 34, Encargado 27, Moderador 18, Finanzas 14, Planificación 15 y
Codirección 11. Los enlaces locales y `git diff --check` fueron correctos.

Solo se modificó documentación; no se ejecutaron pruebas PHP, Pint, lint o
build porque no cambió código, permisos, dependencias ni datos. Sin commits
ni push en esta entrega. Los scripts y capturas de validación quedaron fuera
del repositorio.

### Casos de uso con notación UML en Mermaid (2026-10-09)

Se sustituyeron los siete diagramas agrupados por 19 láminas: resumen general
con seis actores y nueve casos representativos, y tres láminas por cada uno
de los seis perfiles. Los 34 códigos UC y su matriz se conservaron. Cada caso
tiene un óvalo independiente; actores humanos externos al Sistema IND, sin
recuadro y con nombre debajo; asociaciones continuas sin flechas. Las condiciones
se muestran como notas, sin inventar relaciones include/extend.

Se añadieron 19 fuentes Mermaid, un paquete local de icono humano UML, manifiesto,
generador documental y 19 parejas SVG/PNG. El generador utiliza Mermaid 11.17.2,
normaliza elipses y texto a SVG puro, distribuye casos y actores sin modificar
asociaciones y limita la composición a A4. El resumen es horizontal y las
18 láminas por perfil, verticales. Los PNG incluyen resolución física de 300 ppp.
Los SVG no requieren Mermaid, iconos externos o conexión para visualizarse.

Validación: Node --check correcto; los 19 bloques pasaron parse y render de
Mermaid; matriz y fuentes coinciden por perfil sin duplicar casos. Se verificó
la igualdad de asociaciones entre fuente y SVG, actores externos sin recuadro,
casos sin superposición y tipografía efectiva entre 9.3 y 12 pt en A4. Las
19 imágenes PNG se generaron con la red deshabilitada; dimensiones, resolución
física y CRC correctos. SVG sin scripts, imágenes externas o foreignObject;
enlaces locales y git diff --check correctos. Inspección visual del resumen,
láminas extensas y notas financieras confirmó textos dentro de sus figuras.

Se actualizaron Casos de uso y accesos, Roles y usuarios, Arquitectura y Plan.
Solo documentación y herramientas de sus diagramas: sin modificaciones de la
aplicación, permisos, base de datos, usuarios o dependencias del proyecto. No
se ejecutaron PHP, Pint, lint/build de la aplicación, commits ni push.
