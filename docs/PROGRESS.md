# Progress

## Rediseño del 404 — 2026-11-03

- Sustituida la ilustración de página no encontrada por el SVG de la referencia
  Shadcn Dashboard, con el naranja de marca y los neutros originales. Se conserva
  intacta la ilustración compartida por los estados de acceso bloqueado.
- Composición centrada con «¡Ups!», mensaje en español, tamaños y espacios
  adaptables. Se mantienen el título de página, menú, encabezado, temas y destino
  del botón existente; los otros estados y las respuestas HTTP no cambian.
- Validación en Laradock: `php artisan test --compact --filter=StatusPagesTest`
  (14 pruebas, 217 aserciones), ESLint sin `--fix` y `pnpm build` correctos.
  Prettier aplicado únicamente al componente modificado. Sin cambios PHP propios.
- Chrome: 375/1440 px, claro/oscuro y visitante/sesión simulada en Inertia
  (ocho combinaciones), sin desbordamientos ni errores JavaScript. Verificados
  carga de ilustración, encabezado, menú en escritorio, destino y acceso por
  teclado al botón; navegación real del visitante a login. El 404 real se
  comprobó como visitante; la sesión real está cubierta por las pruebas PHP.
- El navegador integrado falló al resolver el directorio WSL; la comprobación
  visual se realizó con Chrome en un perfil temporal aislado. No se alteraron
  usuarios, sesiones reales ni datos de aplicación. No se ejecutó la suite PHP
  completa para este cambio visual ni se crearon commits.

## Home page authentication redirect — 2026-11-03

- Replaced the Welcome response at `/` with HTTP 302 redirects to the named
  login route for guests and dashboard route for authenticated users.
- Kept dashboard middleware and login/logout behavior unchanged.
- Added guest and authenticated home-page redirect coverage.
- Laradock validation: `php artisan test tests/Feature/ExampleTest.php
  tests/Feature/DashboardTest.php tests/Feature/Auth/AuthenticationTest.php`:
  13 passed, 1 pre-existing logout redirect failure (265 assertions); logout
  expects `/` but receives `/login` at AuthenticationTest.php:49.
- Pint passes on both changed PHP files. `--dirty --format agent` could not
  access Git inside the workspace container, so explicit paths were used:
  `vendor/bin/pint routes/web.php tests/Feature/ExampleTest.php --format agent`.
- Frontend checks were not run because no frontend files changed.

## Dashboard from stored records — 2026-11-02

- Removed demo props, labels, fixed trends, percentages and illustrative counts.
- Calendar indicators now use authorized operational events: monthly overlap,
  upcoming starts over 30 days, annual counts and latest registration dates.
- Athlete chart shows twelve months of actual system registrations with zero
  months; discipline totals include the top six plus Others.
- Independently gate modules and user totals; restricted data never enters props.
- Read-only local controller verification: 10 federations, 151 active athletes,
  5 monthly activities; 2026 calendar: 85 registered, 22 completed, 2 undated;
  5 upcoming starts. Twelve registration months and discipline sum 151 verified.
- Validation: Pint on changed PHP files passes (`--dirty` cannot access Git from
  the workspace container); pnpm lint/build pass. Full suite: 471 passed,
  1 pre-existing logout redirect failure (`AuthenticationTest.php:49`, expects
  `/`, receives `/login`), 6530 assertions. Browser checks with production assets
  and synthetic Inertia props pass at 375/768/1440 px in light/dark, covering
  empty states, zero bars, month/year labels, module permissions and no demo
  labels or JS errors. The existing federation-directory browser regression
  also passes after allowing the sidebar inset to shrink at tablet widths.
- No application records, seeders, migrations or dependencies were changed.


## Federation directory summary and filters — 2026-11-02

- Added four calendar-style indicators over the authorized filtered catalog:
  total, Olympic, non-Olympic, and unclassified; nullable classifications remain
  distinct and always sum to the total.
- Added validated case-insensitive search across name/acronym/headquarters/
  description, literal wildcard handling, classification selection, apply/reset,
  URL persistence, classification badges, and distinct empty states.
- Kept existing detail/create permissions and the single-assignment redirect.
  Queries keep results visible with disabled controls and an accessible busy
  indicator; no artificial skeleton or new dependencies are introduced.
- Validation: Pint, pnpm lint/build, and 48 targeted tests (758 assertions) pass.
  Browser checks with production assets and synthetic responses pass at
  375/768/1440 px in light/dark, covering counts, badges, keyboard filters,
  loading, URL reload, reset, empty states, and create permission.
  Full Laravel suite: 440 passed, 1 pre-existing logout redirect failure
  (`AuthenticationTest.php:49`, expects `/`, receives `/login`), 6022 assertions.

## FENIKA-DO rank demo — 2026-11-02

- Added an explicit local/testing-only seeder for the existing FENIKA-DO and
  active Senior -67 kg category, with an existing administrator as author.
- Loaded PRUEBA Bronce/Plata/Oro FENIKA in the local database with 20/60/120
  points, respectively; only the 120-point athlete qualifies as elite.
- Created exactly three athletes, three current seasons, three fictional
  historical records, and ten provenance references. Existing competitions,
  categories, and users are unchanged.
- Repeated loads preserve manual edits and historical years; incomplete
  references and failed score verification stop the transaction.
- Pint and 24 seeder/scoring tests pass (159 assertions). Local persisted
  scores and record counts were verified after the explicit load.

## Athlete card ranks — 2026-11-02

- Moved state badges to the top right and grouped federation, discipline, and
  optional category beside the score medallion, preserving profile links.
- Added directory-only visual ranks: unranked 0, bronze 1–49, silver 50–99,
  gold 100+. Rank labels, exact scores, and keyboard/hover tooltips clarify
  that these are score ranks, not medals earned in competitions.
- Kept the elite badge separate and dependent only on `is_elite`; unknown-age
  help and the shared points display in other views remain available.
- This presentation change does not alter backend responses or scoring rules.
- Validation: pnpm lint/build and Chromium directory checks pass, including
  0/1/49/50/99/100 boundaries, gold without elite status, names/category
  variations, top-right status alignment, keyboard/hover tooltips, and
  375/768/1440 layouts in both themes. No PHP rerun for this visual adjustment.

## Athlete directory — 2026-11-02

- Added compact total/active/inactive/elite indicators over all filtered pages.
- Reused existing elite scoring in batches of 500, independently of the stored
  high-performance flag; preserved points, medal, and unknown-age help.
- Added optional paired registration dates with inclusive boundaries, reset,
  validation feedback, and filter-preserving pagination.
- Added active/inactive badges and aligned the responsive directory grid.
- Kept authorization and profile data boundaries unchanged.
- Validation: Pint, pnpm lint/build, 29 targeted athlete/profile/scoring tests,
  and Chromium checks at 375/768/1440 in light/dark pass. Browser checks use
  synthetic responses and cover badges, elite medal, unknown-age help, date
  truncation, filtering, pagination, reset, keyboard, and empty results.
  Full Laravel suite: 413 passed, 1 pre-existing logout redirect failure
  (`AuthenticationTest.php:49`, expects `/`, receives `/login`), 5672 assertions.

## Budget consultation — 2026-11-02

- Updated both budget indexes to follow the calendar/competition design.
- Added compact summaries by status with exact NIO/USD totals and record counts;
  state filters affect only listings, as explained in the interface.
- Added validated search, authorized federation selection, inclusive date ranges,
  current-year defaults, reset actions, and filter-preserving pagination.
- Replaced full-width result cards with responsive one/two/three-column grids.
- Added feature coverage for combined/individual filters, literal wildcard
  searches, exact totals across pages, boundaries, empty results, and access.
- Added browser coverage using production assets and synthetic Inertia responses;
  no application records or workflows are changed by browser checks.
- Validation: Pint, pnpm lint, TypeScript/Vite build, budget-listings browser
  checks (375/768/1440, light/dark, filters/reset/pagination/keyboard/empty
  states), and the existing event-budget-requests browser regression pass.
  Full Laravel suite: 406 passed, 1 pre-existing logout redirect failure
  (`AuthenticationTest.php:49`, expects `/`, receives `/login`), 5470 assertions.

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

### Puntaje interno integrado con logros (2026-10-09)

Se implementó el cálculo derivado en `AthletePoints` y un indicador compacto en
las tarjetas del directorio general y la ficha federativa. Usa valores fijos por
alcance, mejor podio final por evento, efectivos de nóminas colectivas y medallas
del historial con alcance conocido. Los vínculos explícitos con resultados se
excluyen del histórico para evitar duplicados. No interpreta narraciones.

Se aplican porcentajes por antigüedad anual y edad, con enteros y un solo
redondeo al final. La medalla de élite requiere 100 puntos, edad conocida y podio
nacional/internacional del año actual o anterior. Los antecedentes manuales
permanecen independientes. Las consultas son por lotes para la página visible;
no se guardan puntajes ni se crean módulos, rutas, permisos o tareas periódicas.

Se ejecutó en Laradock la única migración: alcance nullable en logros históricos.
El formulario existente permite indicarlo, mantiene su etiqueta opcional y
explica que los totales mixtos deben separarse manualmente. Los registros
anteriores conservaron su información y alcance desconocido; no se cargaron
seeders ni datos adicionales.

Validación: Pint correcto; suite completa con 221 pruebas correctas y 2594
aserciones, más el fallo previo de logout (espera `/`, recibe `/login`). Las pruebas
nuevas cubren edades y años, fuentes, podios, colectivos, desconocidos,
conciliación, alcance, permisos y consultas por lotes. Lint, TypeScript y build
correctos. Edge comprobó tarjetas en 1440/390 px y oscuro, el selector de alcance
y navegación por teclado en el modal, sin desbordamientos ni errores JavaScript.
El navegador integrado no pudo conectar por la resolución del directorio WSL.

Se actualizaron Arquitectura, Decisiones, Plan y diagramas físicos: 44 tablas,
420 columnas y 68 FK. `ATHLETE_POINTS.md` documenta cálculo, limitaciones y uso.
Sin commits ni push.

### Datos de prueba del flujo de puntaje (2026-10-09)

Se añadió y ejecutó `AthletePointsDemoSeeder`: federación ficticia TEST-PTS,
ocho atletas, dos categorías, una modalidad, dieciséis temporadas, una selección
con dos integrantes, seis eventos y cinco históricos. Se conserva la trayectoria
de planificación, convocatoria, nómina, resultados y cierre en la bitácora,
con un Administrador existente como autor. No se crearon cuentas ni gastos.

Cinco eventos de prueba recorren el cálculo normal y uno se marca simulado para
comprobar su exclusión. Todos usan etiquetas PRUEBA y pertenecen a la federación
ficticia; no se alteraron los atletas o eventos existentes. Se muestran Ana con
100 puntos y Hugo con 110 y medalla de élite; Carlos 95 por edad, Lucía 100 solo
municipales, Diego 160 sin edad, Elena 144 sin podio reciente, Fabio 40 colectivo
y Gabriela 0 por retirada. El histórico conciliado de Ana no duplica resultados.

Pint correcto. Las 16 pruebas de puntaje y seeder pasaron con 108 aserciones,
incluyendo inscripción anterior a retirada y auditoría de cierre. Se alineó
la cronología de los fixtures recién cargados sin cambiar puntajes. La carga local se repitió sin duplicados y preserva cambios
manuales; referencias incompletas o falta de Administrador detienen la carga.
Edge comprobó las dos medallas visibles, historial y temporadas de Ana, evento
realizado, 1440/390 px y claro/oscuro, sin overflow ni errores JavaScript.

No hubo cambios de interfaz en esta entrega, por lo que no fue necesario
reconstruir frontend ni repetir la suite completa ya ejecutada para el cálculo.
Se actualizaron guía, Arquitectura y Plan. Sin commits ni push.

## Estados de página y disponibilidad — 2026-10-11

Implementados estados reutilizables 404, mantenimiento, funcionalidad deshabilitada,
acceso denegado y sin conexión. Ilustraciones SVG originales locales, español,
temas claro/oscuro, vistas de desarrollo y presentaciones página/bloque.

Laravel aplica disponibilidad después de autenticación, alcance federativo y
permisos específicos. Calendario y exportaciones pueden bloquearse por separado,
incluyendo operaciones y URLs directas; ambos permanecen habilitados. El 404 de
rutas desconocidas conserva la sesión y el shell. Mantenimiento global compatible
con `artisan down/up` y renderizado previo sin sesiones/base de datos; Inertia
recupera una página GET segura sin repetir escrituras.

La capa sin conexión conserva los formularios montados, atrapa y restaura el foco,
comprueba conectividad sin caché y no reenvía POST. Las respuestas HTTP 503 no se
confunden con desconexión. Sin service worker ni persistencia tras cerrar/recargar.

Validación específica: 14 pruebas backend, 217 aserciones. Pint, pnpm lint,
TypeScript/Vite y git diff --check correctos. Prueba reproducible en Chromium:
cinco vistas, bloque, 404 real, móvil y tema oscuro sin desbordamiento, campos
conservados, Escape/foco, reconexión, distinción HTTP 503, recuperación de
mantenimiento pre-renderizado y ausencia de errores JavaScript o POST repetidos.
El navegador integrado falló por su contexto de ruta; se utilizó Chromium de
pruebas independiente y también se verificaron las referencias empty-3/empty-4.

Se preservaron los cambios anteriores de atletas y documentación. No se crearon
commits. Guía de operación y extensión: [STATUS_PAGES.md](STATUS_PAGES.md).

Suite completa final: 237 pruebas correctas y 1 fallo previo de logout
(2866 aserciones): `AuthenticationTest` espera `/`, pero la aplicación redirige a
`/login`. El mismo fallo se confirmó antes de esta implementación; no se modificó
ese comportamiento.

### Ajuste de imágenes de estados a las referencias

Reemplazado el dibujo de mantenimiento por el SVG de Shadcn Dashboard a 200 px
en páginas y 144 px en bloques; Blade global usa 200 px. Bloqueos usan el SVG
compacto de referencia a 160 × 58 px; desconexión usa WifiOff de 16 px sobre un
contenedor de 32 px. Títulos: mantenimiento 24 px; bloqueo/desconexión 16 px.
Eliminados los dos SVG originales sustituidos sin referencias. No cambia la
página 404 independiente ni el comportamiento de permisos o desconexión.
Lint y build (TypeScript/Vite) correctos; sin nuevas dependencias ni commits.
Verificación visual: 32 combinaciones de página/bloque, escritorio/móvil y temas;
medidas de recursos y títulos correctas, sin desbordamiento ni errores JS. Diálogo
offline conserva los campos y la vista Blade mantiene las mismas proporciones.
El SVG de mantenimiento aplica inversión y rotación de tono solo en tema oscuro
para conservar visibles los trazos sin modificar el archivo de referencia.

## Formulario de actividades simplificado — 2026-10-15

Aplicado el feedback de calendario en creación y edición: una fecha obligatoria,
organizador automático de la federación, Pendiente en el catálogo de estados,
alcance obligatorio solo para Nacional, Notas y motivo obligatorio solo cuando
está Cancelado. Retirada la sección de seguimiento y las cantidades previstas.
Laravel deriva los campos automáticos, limpia los condicionales ocultos y
rechaza la presencia de campos retirados. Se conservan columnas y valores
históricos, permisos, carga documental y auditoría. Sin migraciones ni borrado
masivo; los rangos se unifican al guardar cada actividad.

Verificación: Pint sobre PHP modificado, pnpm lint y pnpm build correctos.
Suite completa: 247 pruebas correctas (2957 aserciones), un fallo preexistente
en AuthenticationTest: logout espera `/` y el controlador ya devuelve `/login`.
Regresiones relacionadas: 54 pruebas correctas (779 aserciones), incluyendo
actividades, participación, gastos, formularios y exportación. Se verificó en
Playwright con Chrome instalado: edición de la actividad 5, creación y edición
de una actividad ficticia, errores de fecha/alcance/motivo, alternancia por
teclado, envío multipart sin campos retirados y persistencia al desmarcar todos
los tipos. La comprobación en PostgreSQL confirmó fecha única y limpieza de
alcance/motivo. El registro temporal y su historial se eliminaron después.
Browser integrado no inicia por incompatibilidad del directorio WSL; se utilizó
el navegador instalado sin agregar dependencias. Revisado escritorio y móvil
en tema oscuro; cuadrículas de una columna explícita evitan el recorte de
controles con nombres largos de federación.

## Adjuntos de actividades en Documentos — 2026-10-15

Retiradas fotografía y documentación de pagos del formulario principal; los
endpoints de creación/edición rechazan `documents`. La pestaña Documentos permite
agregar archivos independientes sin clasificación (PDF/JPG/PNG/WEBP hasta 10 MB)
y lista nombres originales, tamaño y descarga privada. Se reutiliza el cargador
existente con etiqueta obligatoria en este envío; sus demás usos siguen siendo
opcionales. Wayfinder incorpora el nuevo POST documental.

La migración `2026_10_15_010000_allow_unclassified_sports_documents` se aplicó en
PostgreSQL local. Conserva el índice único y permite múltiples tipos nulos.
Las cargas no reemplazan archivos previos; el almacenamiento y auditoría
manejan rollback y limpieza del nuevo archivo ante fallos. Se conserva el
control federativo, disponibilidad técnica y permisos, incluida la privacidad
de los nombres dentro del historial.

Pruebas iniciales relacionadas: 24 correctas. Suite completa: 256 correctas,
3088 aserciones, y el fallo preexistente de logout (espera `/`, devuelve `/login`).
Lint, TypeScript y Vite correctos. Playwright con Chrome instalado verificó
cargas repetidas del mismo nombre, descarga autenticada con contenido idéntico,
rechazo cliente/servidor, pestaña conservada, selección limpiada y ausencia de
cargadores en creación/edición. Escritorio y móvil oscuro sin desbordamiento ni
errores JavaScript. Se usa este navegador porque Browser integrado no inicia
con el directorio WSL de esta sesión. Sin nuevas dependencias ni commits.

Comprobación final en PostgreSQL: ambos adjuntos mantuvieron `type = null` y
sus dos entradas de auditoría. Eliminados la actividad temporal, su historial,
los registros documentales y ambos archivos de prueba. Revisión React aplicada
a composición, estado del formulario, permisos de UI, accesibilidad y tipos;
el cargador obligatorio no altera la opcionalidad de los formularios existentes.

## Distribución del formulario de actividades — 2026-10-15

Organizador se presenta debajo de la descripción superior, fuera de Planificación
y del formulario, como información derivada de la federación seleccionada. Se
actualiza al cambiar de federación y muestra «Selecciona una federación» antes
de elegirla. El bloque Categorías ocupa las dos columnas de Planificación en
escritorio, incluidos categoría base, selección múltiple, errores y notas de
origen; conserva una columna en móvil y ajusta textos largos.

Lint, TypeScript y build correctos. Verificado con Playwright/Chrome instalado:
encabezado informativo fuera del formulario, actualización del organizador,
anchos de Categorías en escritorio y móvil, selección múltiple mediante teclado,
creación y edición conservando dos categorías y notas. Tema oscuro sin
desbordamientos ni errores JavaScript. Confirmada la persistencia en PostgreSQL
y eliminada la actividad temporal con sus asociaciones e historial. Cambio
exclusivamente visual, sin cambios en APIs, validaciones, esquema ni permisos.

## Categorías, convocatoria y pestañas en URL — 2026-10-15

Categoría base y Tipos de categoría (opcional) tienen etiquetas individuales y
dos columnas en escritorio, manteniendo el bloque completo, errores y notas.
En móvil se apilan. Solo el modal Convocar e inscribir atletas usa el tamaño
amplio (1280 px / 95dvh); conserva pantalla completa móvil, foco y pie de acciones.

Seleccionar todos es un checkbox alineado a la derecha, con estado parcial,
que añade o quita candidatos elegibles de la página visible y conserva otras
páginas/filtros. Respeta máximo 100 y excluye retirados; se deshabilita en carga,
error, vacío o falta de capacidad, permitiendo desmarcar una página completa.
Las tarjetas del modal usan Seleccionar/Seleccionado con `aria-pressed`. Se
retiró Ver y quitar seleccionados, sin cambiar pasos ni confirmación de descarte.

La ficha controla `activeTab` validado por Laravel desde la URL. Inertia conserva
estado, scroll y parámetros adicionales. La navegación admite enlaces directos,
recarga y Atrás/Adelante. Guardar convocatoria conserva `tab=participants` y la
carga documental vuelve a `tab=documents`; los demás retornos `back()` mantienen
su URL. No cambiaron definiciones de rutas, esquema ni permisos.

Verificación: 31 pruebas específicas correctas (386 aserciones). Suite completa:
268 correctas (3237 aserciones) y el fallo preexistente de logout (`/` esperado,
`/login` actual). Pint, lint, TypeScript y Vite correctos. Revisión React de
estado derivado, hooks, controles accesibles y tipos aplicada.

Playwright/Chrome verificó la actividad 4, etiquetas alineadas, modal 1280 px,
móvil oscuro sin desbordamiento, selección con teclado, estados parcial/marcado,
retirados, límite 100, conservación entre páginas/filtros y estados vacío/error/
carga mediante candidatos simulados. Con una actividad temporal se comprobó el
guardado real de convocatoria y documento, sus pestañas de retorno, recarga e
historial. Eliminados actividad, participante, auditoría y archivo temporales.

## Tarjetas de filtros y skeletons de actividades — 2026-10-16

Los filtros de Pruebas y resultados y los filtros sin tarjeta de sus modales
usan `FiltersCard`, blanca y opaca en tema claro, `dark:bg-card` en oscuro, con
borde y espaciado. Se reutilizan los contenedores de Convocatoria para evitar
anidamientos. Se conservan resultados durante búsquedas/paginación; vacíos se
muestran solo al terminar una consulta correcta.

Instalado Boneyard 1.10.0 con pnpm e integrado el plugin Vite bajo un CDP
explícito, sin sustituir Laravel/React/Tailwind. Generados cinco skeletons a
375, 768 y 1280 px desde los componentes reales y datos ficticios limitados al
capturador. Los 15 resultados tienen altura y bones válidos. Registro único en
`app.tsx`. No se editan manualmente los archivos generados. La documentación de
arquitectura describe cómo regenerarlos con un perfil temporal autenticado,
sin rutas públicas, credenciales versionadas ni escrituras de fixtures.

El GET de pestaña muestra inmediatamente el destino y reserva la altura previa.
Convocatoria, Pruebas y resultados y Gastos esperan su primera respuesta; errores
liberan el skeleton y mantienen Reintentar. La reserva se elimina al terminar.
Se conservan URL, historial, permisos y los formularios durante procesamiento.
Incluidos `aria-busy`, anuncio de carga y respeto a movimiento reducido.

Verificación: 79 pruebas PHP relacionadas, 1119 aserciones, correctas dentro de
Laradock. Lint y build (TypeScript/Vite) correctos. Revisión React aplicada a
hooks, cancelación, estado derivado, accesibilidad y conservación de formularios.
Playwright con Chrome instalado comprobó las cinco pestañas, consultas y GET
lentos, conservación de filas/paginación, errores/reintento/vacío, navegación
rápida, historial y recarga, tarjetas y skeletons en los tres tamaños y ambos
temas, y animación desactivada con movimiento reducido. Prueba reproducible:
`tests/Browser/competition-panel-loading.cjs`, usando un CDP autenticado local
(`IND_TEST_CDP`) y Chrome instalado (`CHROMIUM_EXECUTABLE_PATH`), con sesiones
copiadas solo en memoria y capturas fuera del repositorio (`IND_SCREENSHOT_DIR`).
La prueba ampliada también verificó primera consulta lenta en Convocatoria y
Gastos, reserva/liberación de altura, navegación cancelada, preservación del
borrador de gastos al rechazar y aceptar cambios de pestaña, validación real de
un archivo con contenido inválido sin sustituir el formulario por skeleton,
y filtros del modal mediante teclado sin desbordamientos en los tres tamaños.
No se guardaron datos de prueba. Al terminar se cerró la sesión de captura y
se eliminó su perfil temporal y el relay CDP.

La herramienta Browser integrada no pudo iniciar por un error de configuración
WSL; se usó Playwright/Chrome como alternativa.

Sin cambios de esquema, permisos o contratos del backend, ni commits. Se
preservan los cambios previos del repositorio.

## Tarjetas compactas en selección de atletas — 2026-10-16

El modal Convocar e inscribir atletas usa la variante `compact` de `PersonCard`,
con altura según contenido, padding de 12 px y separación de 8 px. Se retiraron
los 240 px fijos, la altura mínima y las alturas reservadas de nombre/categoría.
Se mantienen dos líneas máximas, ajuste de textos largos, nombre completo en
`title` y en el nombre accesible del botón. Se eliminó Disponible para selección;
solo los retirados conservan su indicación de reactivación. Los placeholders
iniciales también son compactos. Las tarjetas de Convocatoria y Personal
acompañante conservan su variante anterior; no cambian los paneles capturados
por Boneyard ni requieren regeneración.

Verificación: lint y build (TypeScript/Vite) correctos. Revisión React aplicada:
variante opcional con valor predeterminado anterior, claves estables, sin cambios
en estado de selección, controles o atributos accesibles. Playwright/Chrome
verificó nombres y categorías largos/cortos/ausentes, selección con teclado,
estados parcial/marcado, retirados, máximo 100, conservación entre páginas y
filtros, carga inicial compacta, estados vacío/error y descarte del borrador.
Comprobados 375, 768 y 1280 px en temas claro/oscuro, sin desbordamiento, con
padding/separación medidos y tarjetas por debajo de la altura anterior. Capturas
fuera del repositorio; sin escrituras de datos de prueba. Cerrada la sesión de
prueba. Sin cambios de backend, esquema, permisos o commits.


## Categorías múltiples y etiquetas simplificadas — 2026-10-16

El formulario de actividades permite seleccionar varias Categorías para filtrar
Tipos (opcional), también múltiples. Decisión confirmada: los tipos se eligen
después, no se agregan automáticamente; cambiar categorías conserva los tipos
ya elegidos. Al editar, el filtro se inicializa desde sus tipos guardados. Al
cambiar federación se limpian ambos controles. Se reutiliza MultiSelect y se
conserva el envío de `category_ids`, sin cambios de esquema, API o permisos.

Se quitaron «base», el título Categorías redundante y la disciplina repetida en
las opciones; se mantiene cuando distingue nombres de categoría coincidentes.
La nota histórica se presenta como Fuente. Los dos controles conservan sus
etiquetas, columnas en escritorio y disposición apilada en móvil. No cambia la
selección individual de categorías en atletas ni otros módulos.

Verificación: lint y build (TypeScript/Vite) correctos. Prueba PHP del catálogo de
actividades correcta dentro de Laradock (19 aserciones). Playwright/Chrome
comprobó dos categorías y dos tipos simultáneos, teclado, conservación al cambiar
filtros, inicialización de una edición con tipos existentes, creación y limpieza
al cambiar federación. Se inspeccionó el envío de los mismos IDs de tipo mediante
un POST interceptado, sin escrituras de datos. Verificados 375/768/1280 px,
alineación y ausencia de desbordamientos en temas claro/oscuro. Revisados estado
local, etiquetas accesibles y conservación de selecciones. Capturas fuera del
repositorio y sesión de prueba cerrada. Sin commits.


## Alcance territorial integrado en Tipo de competencia — 2026-10-16

Retirado Alcance territorial de creación/edición, del estado y del envío del
formulario. Nacional ya no muestra, limpia ni exige otro campo. El catálogo
compartido incluye Municipal, Departamental, Regional, Nacional, Internacional,
Abierto, Clasificatorio y Oficial; conserva selección múltiple y validación
Laravel de valores únicos/conocidos y tamaño del catálogo.

Los alcances existentes se presentan entre los tipos sin alterar registros al
consultar. `scope` se conserva como proyección calculada por el servidor para
puntajes y datos legados; no se acepta como selección editable. La prioridad y
conservación del valor previo se documentan en ARCHITECTURE.md. Se mantienen
columnas, importaciones e historial, sin borrado general ni migración. El
calendario exporta todos los tipos territoriales y el informe anual consulta
Internacional tanto en el legado como en los tipos unificados.

Playwright/Chrome verificó las ocho opciones, selección simultánea y teclado,
creación/edición, ausencia del campo y de saltos al alternar Nacional, envío sin
`scope` y 375/768/1280 px en temas claro/oscuro. El POST se interceptó sin
escrituras de datos; capturas fuera del repositorio y sesión cerrada. Lint,
TypeScript y build correctos. Revisión React de estado controlado, ausencia de
lógica condicional anterior, etiquetas y conservación de los demás campos.
Sin cambios de rutas, permisos, dependencias ni commits.

Verificación backend final: Pint correcto en los archivos PHP modificados;
87 pruebas relacionadas correctas (1243 aserciones) dentro de Laradock,
incluyendo actividades, valores territoriales unificados, datos legados,
auditoría, formatos inválidos, exportaciones, informe anual y puntajes.

## 2026-10-18 — Calendarios unificados

Implementadas las configuraciones combinables Calendar-01/05/06/09/10 sobre el
`Calendar` existente. Se revisaron la página y los archivos públicos del registro
Shadcn Dashboard; el diseño se adaptó a Radix, react-day-picker y los tokens del
proyecto. Mes/año y flechas derechas son predeterminados. Las fechas de
nacimiento, competencia e ingreso heredan el diseño a través de `DatePicker`.
Los filtros de año comparten cabecera y botones sin perder límites actuales.

La edición de membresías usa `DateRangePicker`: Inicio/Fin independientes,
limpieza por extremo, errores asociados, extremos vacíos, rango del mismo día y
bloqueo de fechas invertidas. Se preservan `joined_on`/`left_on` y su opcionalidad;
el alta conserva solo ingreso. No se modificaron backend, esquema ni
contratos, ni se agregaron dependencias.

Validación: TypeScript, ESLint sin `--fix`, build y `git diff --check` correctos.
Pruebas Chrome/Playwright con fixture de componentes reales y datos ficticios:
escritorio claro (1280×900, America/Guatemala) y móvil oscuro (390×844,
Pacific/Auckland). Cubren navegación de mes/año sin recortes ni solapamientos,
rangos completos/abiertos/de un día, limpieza independiente, restricciones
combinadas, errores accesibles, límites anuales, teclado, retorno de foco dentro
de modales y ausencia de desbordamiento horizontal o errores de ejecución.
Capturas fuera del código versionado. La fixture no crea rutas de aplicación.

La suite Laravel en Laradock finalizó con 269 pruebas correctas y una falla
preexistente (3264 aserciones): `AuthenticationTest > users can logout` espera
`/`, mientras `AuthenticatedSessionController::destroy` redirige a `/login`.
Ambos archivos están sin modificaciones respecto de HEAD. No se alteró ese flujo
para este cambio visual. No se ejecutó Pint porque no se modificó PHP.

La conexión al navegador integrado falló por `sandboxCwd is not a local file URI`;
se usó Chrome aislado mediante el runtime de pruebas ya disponible. La página
externa no permitió una captura fiable de todas sus vistas dinámicas; el código
público de las cinco referencias sí pudo inspeccionarse. La apariencia local se
revisó con capturas claro/oscuro. No se crearon commits.

Build y lint finales correctos después de los ajustes visuales; servidores Vite
de prueba detenidos. Las capturas de muestra se conservan en
`storage/app/calendar-unified-light.png` y `storage/app/calendar-unified-dark.png`
(archivos ignorados por Git).

## 2026-10-18 — Límites de fechas y años ajustados

Implementada DateLimits como fuente de los límites calculados desde Laravel:
2016–2026 para historial en 2026, 2016–2028 para competencias y 1946–hoy para
nacimiento. Inertia comparte los tres perfiles y AppLayout los proporciona a
los calendarios y selectores anuales. RecordField admite `type="year"`; logros,
estados y presupuesto usan la cuadrícula acotada en lugar de entrada numérica.
Los días fuera del rango quedan ocultos o deshabilitados, incluidos los días
adyacentes de otros meses.

Se alinearon peticiones, consultas, informes, exportaciones e importaciones.
La planificación puede encontrarse y exportarse hasta dos años futuros. Los
informes terminan en el año actual; XLSX termina en el anterior y la carga
documental conserva su año fijo. Los valores históricos fuera de ventana pueden
verse y conservarse al editar otros campos, pero solo si coinciden con el valor
persistido y vinculado al registro. No amplían los selectores. La edición de
una competencia con inicio sin cambios conserva su fecha de fin original.

Validación en Laradock: Pint limitado a los archivos PHP de esta tarea,
TypeScript, ESLint sin `--fix`, build y `git diff --check` correctos. La suite
completa finalizó con 290 pruebas correctas y una falla preexistente (3374
aserciones): `AuthenticationTest > users can logout` espera `/`, pero la respuesta
redirige a `/login`. No se modificaron el controlador ni esa prueba de logout.

Las pruebas nuevas cubren extremos inclusivos y días inmediatamente fuera,
cambio de 2026 a 2027 con reloj congelado, límites compartidos con React,
nacimiento, competencias futuras y exportaciones, membresías y registros anuales
antiguos, años presupuestarios e importaciones. Chrome/Playwright verificó
escritorio claro y móvil oscuro en zonas horarias de Guatemala y Nueva Zelanda:
listas de años acotadas, días no seleccionables, nacimiento hasta hoy,
planificación máxima 2028, valores antiguos visibles sin ampliar opciones,
limpieza, rangos abiertos, teclado y foco en modales. No hubo errores de ejecución.

Se reutilizaron las skills y dependencias disponibles. No se instalaron paquetes,
no hubo migraciones ni cambios de datos reales, y no se crearon commits. Los
cambios previos del repositorio se conservaron.

Servidor de pruebas detenido al finalizar; la aplicación vuelve a servir el
build validado. Revisión React completada: perfiles compartidos, valores
controlados, ausencia de efectos para sincronizar límites, errores asociados y
conservación de foco y navegación por teclado.

## 2026-10-18 — Período único en calendario y competencias

Reemplazados los controles separados de año y mes por `DateRangePicker` con
Desde/Hasta. Se inicia en el año actual completo y consulta con dos fechas
obligatorias dentro del perfil de planificación. El rango puede cruzar meses y
años o abarcar un solo día. El resumen muestra las fechas aplicadas y el control
ocupa el espacio anterior de Año/Mes en escritorio, con ancho completo en móvil.

CalendarPeriod normaliza los parámetros de listado y descargas; conserva enlaces
antiguos de año/mes y da prioridad a `from`/`to` cuando se proporciona alguno.
La consulta de Competition considera cualquier intersección inclusiva y usa el
inicio cuando falta fin. Los pendientes conservan su bloque por los años del
rango; `inPeriod` delega en la nueva consulta. Ambos paginadores conservan los
filtros normalizados y la página del otro bloque. Los anexos seleccionados y el
borrador de filtros se conservan con navegación Inertia. Exportar utiliza las
fechas aplicadas, incluyendo encabezados, período y nombres de PDF/Excel.

Validación en Laradock: Pint limitado a los archivos PHP de este cambio,
TypeScript, ESLint sin `--fix`, build y `git diff --check` correctos. Once pruebas
nuevas comprueban normalización, bisiestos, prioridad del contrato nuevo,
fechas incompletas/inválidas/invertidas/fuera de rango, cruces entre años,
extremos inclusivos, fin ausente, búsqueda, federación, pendientes y paginación
independiente. Se comprobó la igualdad de filas entre consulta, servicio de
exportación, hoja Excel y plantilla PDF, además de sus descargas HTTP.

Suite completa: 301 pruebas correctas, una falla preexistente y 3652 aserciones.
La única falla es `AuthenticationTest > users can logout`: espera `/` y obtiene
`/login`; esos archivos no se modificaron. Se adaptaron las pruebas anteriores
al nuevo contrato de filtros y del servicio de exportación.

Chrome/Playwright verificó la página real Competitions/Index con props y respuestas
Inertia ficticias: selección entre diciembre de 2026 y enero de 2027, límites
2016–2028, aplicación con nombre y federación, descargas según filtros aplicados,
anexos conservados en ambas paginaciones, extremo vacío con error independiente,
teclado y retorno de foco. Escritorio claro 1280×900 y móvil oscuro 390×844 sin
desbordamiento horizontal ni errores de ejecución. La fixture no crea rutas de
aplicación ni utiliza datos reales; las capturas se guardan fuera del código.

No se instalaron dependencias, no se alteraron permisos ni esquema, y no se
crearon commits. Se conservaron los cambios previos del repositorio.

Revisión React completada: selección controlada, estado aplicado separado del
borrador, permisos conservados, etiquetas y errores accesibles, navegación con
estado preservado y ausencia de efectos nuevos para sincronización. Servidor de
fixtures detenido; la aplicación vuelve a servir el build validado.


### Ajuste visual del filtro Período — 2026-10-18

Se retiró el bloque superior Desde/Hasta del popover de competencias mediante
el modo compacto del selector compartido. El primer clic inicia un rango nuevo
y el segundo lo completa; «Limpiar período» borra ambos extremos. Membresías
conserva sus controles independientes. Se mantienen límites, errores y teclado.

Validación: ESLint sin corrección, TypeScript y build correctos dentro de Laradock.
Las pruebas de navegador del filtro comprueban escritorio claro y móvil oscuro,
selección, limpieza, mismo día, errores y foco. No se modificó PHP.


## 2026-10-18 — Organización de cambios en commits firmados

A solicitud explícita, se revisó el árbol completo y se dividieron los archivos
compartidos mediante staging selectivo, conservando su contenido final. Orden:

1. Puntaje derivado y datos ficticios de atletas.
2. Dependencia, configuración y capturas fuente de Boneyard.
3. Formulario, documentos y navegación/carga de la ficha de actividades.
4. Calendarios comunes y ventanas dinámicas de fechas y años.
5. Consulta y exportaciones por rango, con selector compacto.
6. Estados de aplicación, disponibilidad y recuperación de conexión.
7. Documentación consolidada y resultados de validación.

Se utiliza la firma GPG ya configurada. No se incluyen `.env`, credenciales,
sesiones, datos reales, dependencias instaladas ni build de producción. Las
capturas `.bones.json` y el registro de Boneyard son fuentes necesarias para
los skeletons, no archivos temporales de la ejecución. No se realiza push.

Validación antes de los commits dentro de Laradock: Pint en modo comprobación
sobre todo el PHP modificado/nuevo, ESLint sin corrección automática, TypeScript
y build correctos. `php artisan test`: 301 correctas, 1 falla preexistente y
3652 aserciones. `AuthenticationTest > users can logout` sigue esperando `/`
mientras el controlador redirige a `/login`; no se alteraron esos archivos.
`git diff --check` correcto. Las pruebas de interacción de calendarios y del
filtro, ejecutadas en el ajuste previo sobre el mismo código final, pasaron
en escritorio claro y móvil oscuro.


## 2026-10-19 — Formulario de atletas e identificación

Implementado el cálculo inmediato de edad desde nacimiento con fecha Laravel,
campo derivado de solo lectura y conservación independiente de edad manual.
El servidor ignora edades enviadas con nacimiento. Las acciones Cancelar y
Crear/Guardar quedan a la derecha. Federación sustituye a disciplina editable;
las categorías siguen su catálogo y la disciplina técnica se deriva en servidor.

El select de identificación admite Cédula, Pasaporte y Partida de nacimiento,
además de Sin registrar. Tipo/archivo opcionales, número exigido solo en Cédula,
carga condicional y aval independiente. Cambiar el tipo limpia archivos nuevos
pendientes, conserva adjuntos guardados y el número anterior, y no cambia
`has_passport`. Ficha y PDF respetan los tipos y permisos privados existentes.
Los imports identifican cédulas con número sin alterar el contrato de origen.

Traslado disponible en edición para edición de atletas + acceso global. Modal
con destino, observación y explicación de efectos; requiere guardar/descartar
el borrador y restaura foco al cerrar. El servidor bloquea el atleta y realiza
un movimiento transaccional con cierre de membresías, estados anuales por
federación y registro de auditoría. Se conservan documentos, ID, estado, alto
rendimiento y procedencia de resultados/logros; la categoría se limpia.
Historial de otra federación se presenta sin edición. Se rechazan origen
obsoleto, destino idéntico, conflictos históricos e ingresos futuros.

Migración aditiva `2026_10_19_010000_add_athlete_identification_and_transfers`
aplicada dentro de Laradock a la base local; reconoce cédulas preexistentes sin
borrar archivos ni inferir pasaporte desde el booleano antiguo. No se ejecutaron
seeders ni se crearon registros ficticios en la base de la aplicación.

Validación: Pint limitado al PHP modificado/nuevo, ESLint sin corrección,
TypeScript y build correctos dentro de Laradock. Suite completa: 322 pruebas
correctas, 1 falla preexistente, 3813 aserciones. La falla continúa siendo logout
(`AuthenticationTest:49`, espera `/`, recibe `/login`); esos archivos no se tocaron.
Las pruebas nuevas cubren cumpleaños/bisiestos, edad manual, identificación,
archivos, migración, permisos, procedencia y rollback de transferencias.

Chrome/Playwright sobre las páginas reales Create/Edit con props ficticias:
escritorio claro 1280×900 en Guatemala y móvil oscuro 390×844 en Auckland.
Verificados edad inmediata/limpieza, número condicional, cambio de archivo,
acciones derechas, bloqueo/descarte de borrador, foco inicial/Escape/retorno,
payload de traslado y ausencia de desbordamiento y errores JS. Capturas fuera
del repositorio. El navegador no escribe registros reales. Revisión React:
estado controlado, edad derivada sin efectos, componentes estables y permisos
en Laravel. Servidor de fixtures detenido y build de producción disponible.

Documentación y diagrama actualizados. Sin dependencias nuevas, commits ni push.

## 2026-10-20 — Guía de mantenimiento de Graphify

Se añadió `docs/GRAPHIFY.md` con preparación de WSL, comandos locales sin modelo,
actualización incremental mediante el agente, consultas, comprobaciones de vigencia
y revisión de exclusiones. Se distingue la extracción del código de la interpretación
semántica de documentos e imágenes; reagrupar o exportar no actualiza esa interpretación.

La carpeta `graphify-out/` se conserva localmente y queda excluida de Git por contener
artefactos regenerables, cachés y rutas del entorno. La guía se enlaza desde
`BUILD_AND_VALIDATION.md`. No se instalaron herramientas ni se ejecutó otra extracción
semántica para preparar esta documentación; la nueva guía queda pendiente de esa
actualización. No se instalaron hooks ni se modificó la configuración global.


## Convocatoria con etiquetas — 2026-10-24

Reemplazado el asistente de tres pasos por Convocar atletas, con selección
persistente entre páginas y límite de 100. Los convocados aparecen en filas
con pruebas individuales editables como etiquetas, selector remoto buscable
y Guardar/Cancelar por atleta. Borradores persisten al filtrar o paginar;
se avisa al salir. Las pruebas con resultados quedan protegidas. Equipos se
crean desde su prueba utilizando el editor de nómina paginado existente.

Nuevo endpoint de diferencias con transacción, bloqueo de competencia,
validación dentro del bloqueo y auditoría. Reintentos no duplican inscripciones;
quitar pruebas no retira al atleta ni afecta equipos o resultados. Tipos y
rutas Wayfinder actualizados. Fixtures y prueba de carga del panel adaptados.

Validación: lint, TypeScript y build correctos. Chrome/Playwright verificó
componentes reales con datos ficticios: altas/bajas, recarga, cancelación, error
con borrador conservado, navegación, paginación, convocatoria simple, creación
de equipos, solo lectura, teclado y anchos 375/768/1280. La suite Laravel
completa dio 326 aprobadas y un fallo preexistente: AuthenticationTest espera
logout a `/`, mientras el controlador existente redirige a `/login`.

Boneyard recapturado desde el DOM del panel real con `snapshotBones` oficial
a 375, 768 y 1280 px. El harness `tests/Browser/convocation-tags.cjs` puede
generar capturas con `IND_CAPTURE_BONES=1` en `IND_SCREENSHOT_DIR` (por defecto,
el directorio temporal del sistema); no necesita credenciales ni modifica datos.
El navegador integrado no pudo conectarse por la ruta WSL; se utilizó Chrome
local aislado. Pint pasó con rutas explícitas porque `--dirty` no detecta Git
dentro del contenedor.

Tras la revisión final, las pruebas del módulo pasaron: 25 pruebas y 294
aserciones (convocatoria por lote, pruebas por atleta y participaciones).

Ajuste visual de convocatoria: Editar participación usa el botón principal
oscuro y Agregar prueba se alinea debajo, en la columna de acciones de cada
atleta en escritorio. Se redujo el relleno y la separación vertical de las
filas; en móvil los controles se apilan sin desbordamiento.

Lint, TypeScript y build correctos; Chrome verificó los flujos existentes y
la distribución a 375/768/1280 px. Boneyard recapturado en esos tres tamaños.


## Solicitudes presupuestarias de actividades — 2026-10-24

Gastos incorpora Solicitar presupuesto: requiere guardar borradores e incluye
las previsiones pendientes de financiación por moneda, en todas las páginas.
El detalle queda guardado y el IND lo revisa desde Solicitudes de actividades
en Asignaciones presupuestarias. Aprobar abre el formulario existente con
federación y monto fijos, filtrando cuentas por moneda; rechazar exige motivo.
La asignación conserva recepción federativa y vincula previsiones al aceptarse,
sin cargos. Nuevas filas de gastos empiezan como Presupuestado.

Añadidos auditoría, notificación interna, control de reenvíos, exclusión de
gastos ya solicitados, verificación del total y permisos por federación. Los
eventos financieros no se muestran a lectores deportivos sin acceso a gastos.
Migración aditiva 2026_10_24_000000 aplicada en Laradock; conserva registros
existentes. No se generaron solicitudes ni asignaciones reales al verificar.

Validación final: 30 pruebas y 458 aserciones de solicitudes, asignaciones,
financiación y pestañas presupuestarias aprobadas. Incluye detalle de todas
las páginas, precisión decimal, rechazo, reenvíos, ámbito, simulaciones,
privacidad, aceptación sin consumo y ejecución posterior con cargo explícito.
La suite completa aprobó 332 pruebas y conservó el fallo previo de logout
(AuthenticationTest espera `/`, mientras el controlador redirige a `/login`).
Chrome comprobó componentes reales con respuestas ficticias: envío, separación
de monedas, lectura de detalle, aprobación, rechazo, bloqueo de borradores y
cuentas por moneda; tamaños 375/768/1280. Pint, lint, TypeScript y build
correctos. Captura Boneyard de Gastos actualizada mediante snapshotBones oficial.

Ajuste visual: Solicitar presupuesto se integra junto a Aplicar a filas
compatibles. Se retira la tarjeta introductoria y el resumen duplicado; las
solicitudes existentes y su consulta se mantienen debajo de los controles.

Ajuste visual de presupuestos: acciones Solicitudes de actividades/Nueva
asignación agrupadas, listado y detalle de solicitudes ampliados al ancho
del módulo y botones de volver con flecha en solicitudes y asignaciones.

El formulario de creación y aprobación de asignaciones también utiliza el
ancho max-w-7xl del módulo para reducir sus márgenes laterales.

Conversión de solicitudes implementada en ambos sentidos NIO/USD a
1 USD = C$ 36.6243. El formulario ofrece ambas monedas y muestra equivalencias;
el servidor valida el monto convertido y persiste la tasa. La aceptación
vincula las previsiones originales y su ejecución carga la moneda de la
asignación, distribuyendo el redondeo; las anulaciones revierten el cargo exacto.
Migración de tasa aplicada en el entorno local.

Validación de conversión: 38 pruebas específicas y 410 aserciones correctas;
Chrome comprobó selección NIO/USD y actualización de 150.00 NIO a 4.10 USD
antes de aprobar. Pint, lint, TypeScript y build correctos. Suite completa:
345 aprobadas, 4031 aserciones y el mismo fallo previo de logout (espera `/`,
recibe `/login`), ajeno al cambio financiero.

Tarjetas de Gastos agrupadas por concepto con ambas monedas, ceros por moneda
presente y totales globales. Estados financieros compartidos mediante Badge
pastel amarillo/rojo/verde en solicitudes, asignaciones e historial. Gastos
sin asignación e insuficiencia se distinguen; un borrador muestra sus cambios
pendientes sin reemplazar el estado guardado y permite descartarlos.
Guía de colores en docs/UI_STATUS_COLORS.md.

Validación de tarjetas y estados: Chrome con respuestas ficticias comprobó las
cuatro tarjetas, NIO/USD separados, ceros, evento vacío, totales independientes
de paginación, borradores y descarte, colores de solicitudes/asignaciones y
transiciones del historial. Sin desbordamiento en 375/768/1280; contraste de
etiquetas >= 4.5:1 en claro y oscuro. Captura Boneyard de Gastos regenerada
con snapshotBones oficial en esos tres tamaños. Lint, TypeScript y build
correctos. Esta entrega no cambia PHP ni reglas de cálculo financiero.

Estados de actividades — 2026-10-24: etiquetas pastel compartidas en calendario,
Por confirmar y detalle. Pendiente/Planificado amarillo, Realizado verde y
Suspendido/Cancelado rojo. La tabla se incorpora a UI_STATUS_COLORS.md.

Validación de estados de actividades: lint, TypeScript y build correctos.
Chrome verificó los cinco estados en calendario, Por confirmar y detalle con
respuestas ficticias, escritorio claro y móvil oscuro; colores conservados al
filtrar y paginar, fechas tentativas neutrales y sin desbordamiento. También
pasaron las comprobaciones existentes de período, exportaciones, errores y teclado.

Descargas del calendario simplificadas: cuatro botones de contenido y diálogo
PDF/Excel con iconos y colores pastel. Gastos respeta permisos; las descargas
conservan federación y filtros aplicados, sin incluir borradores de filtros ni
mezclar secciones. Escape, Cancelar y elección de formato devuelven el foco al
botón de contenido de origen. No cambia el contenido ni el backend de exportación.

Validación de descargas: lint, TypeScript y build correctos. Chrome comprobó
las cuatro opciones en PDF y Excel mediante descargas nativas interceptadas
con archivos ficticios; URLs con filtros aplicados y una sola sección,
permisos de Gastos, disponibilidad y selección de federación. Pasaron Cancelar,
Escape, activación por teclado, retorno del foco y ausencia de desbordamiento
en escritorio claro y móvil oscuro. El diálogo usa el Dialog local compacto.

Descargas integradas en el filtro: menú de tres puntos junto a Consultar
calendario, sin tarjeta ni botones de contenido separados. Conserva la elección
PDF/Excel. Corregida la normalización de federation_id en la respuesta del
calendario: un parámetro de URL de texto impedía encontrar la federación
numérica y abrir el diálogo. Nueva regresión Laravel para ese contrato.

Validación del ajuste: Pint correcto; 16 pruebas Laravel de calendario y
exportaciones aprobadas, 350 aserciones, incluida normalización del filtro.
Lint, TypeScript y build correctos. Chrome verificó el menú de elipsis dentro
del filtro, apertura del diálogo, las ocho descargas por contenido/formato,
permisos, disponibilidad y teclado/foco en escritorio claro y móvil oscuro.

Corrección de encabezado y reporte del calendario: Brand elimina el display
block que interfería con line-clamp-2, ajusta el texto a dos líneas y conserva
title completo. Texto y logo caben en el encabezado de 64 px, incluida la barra
contraída. FederationCalendarExport convierte las categorías a colección base
antes de combinar textos de pruebas. La nueva regresión reprodujo getKey() on
string antes de corregirlo; cubre categorías directas vacías con pruebas,
respaldo por notas y nombres duplicados.

Validación backend: 20 pruebas y 402 aserciones aprobadas; PDF con cabecera/EOF,
Excel leído con PhpSpreadsheet, contenido y permisos de encargado federativo.
Verificación adicional de solo lectura del calendario 2026 de la federación
de la captura: PDF y Excel generados correctamente con 47 actividades, sin
modificar registros de la aplicación. Pint, lint, TypeScript y build correctos.

Chrome verificó nombres federativos cortos, largos y sin espacios: dos líneas,
atributo title íntegro, subtítulo y logo dentro del encabezado, versión móvil
y barra contraída. Revisión visual detectó además que la columna de acciones
del filtro podía recortar la elipsis; su ancho ahora se ajusta al contenido,
con comprobación de límites del botón en el formulario.

Calendario actualizado a las diez columnas del formulario: fecha unificada,
estado/tipo de actividad, sede/lugar, categorías y tipos, tipos de competencia
completos, notas y motivo del cambio. Retiradas columnas de precisión, inicio,
fin, organizador y alcance; los intervalos y datos históricos se conservan.
Descripciones de categorías con base, sexo, rama y edades; compatibilidad de
pruebas/notas históricas y alcance territorial anterior.

La prueba visual con textos largos detectó recorte de filas del PDF; se añadió
un detalle numerado para valores extensos. Extracción del PDF confirmó el final
de notas y motivos largos y la actividad siguiente, sin pérdida de contenido.
Excel mantiene texto literal, múltiples líneas y anchos ajustados.

Validación de columnas: 52 pruebas y 874 aserciones aprobadas de formulario,
calendario, exportaciones, participación y demo de halterofilia. Pint, lint,
TypeScript y build correctos. PDF de revisión sintético de dos páginas verificado
por renderizado y extracción: diez columnas dentro de márgenes, final de notas
y motivos extensos presente y siguiente actividad íntegra. Excel leído con
PhpSpreadsheet y encabezados/valores comparados con el formulario; texto y
anexos preservados. No se modifican registros históricos.

### Tarjetas de conteo del calendario — 2026-10-25

Cuatro tarjetas informativas sobre los filtros: total azul, realizadas verde,
pendientes y planificadas amarillo, suspendidas y canceladas rojo. Dos columnas
en móvil y cuatro en pantallas amplias, títulos multilínea, iconos y números
formateados, también para ceros. La guía visual documenta el azul informativo.

`activityCounts` agrupa todos los resultados autorizados por estado en una
consulta, con período, búsqueda y federación aplicados, antes de paginar.
Incluye actividades sin fecha del período. Los borradores de filtro conservan
los conteos previos. El resumen distingue actividades con fecha y por confirmar.

Validación Laravel: 32 pruebas y 728 aserciones correctas de calendario y
formularios, incluidos filtros combinados, intervalos históricos, actividades
sin fecha, ceros, paginación y aislamiento federativo. Pint, lint, TypeScript y
build correctos mediante Laradock. Prueba de navegador con respuestas Inertia
sintéticas para contrastar los números, filtros aplicados/borradores, paginación,
ceros, contraste y distribución adaptable, conservando los flujos existentes.
Navegador aprobado en escritorio claro (1280 px) y móvil oscuro (390 px):
cuatro tarjetas informativas, suma consistente, filtros sin consultar, cambio de
página, ceros, contraste mínimo 4.5:1 y ausencia de desbordamiento. Capturas
revisadas; sin errores de ejecución. La limpieza del harness no espera solicitudes
de recursos canceladas durante la última recarga.

### Tarjetas neutras del calendario — 2026-10-25

Las cuatro tarjetas usan ahora fondo neutro `bg-card` y texto normal del tema.
El color se limita a un borde izquierdo de 3 px y al icono: azul para el total,
verde para realizadas, amarillo para pendientes/planificadas y rojo para
suspendidas/canceladas. Tonos 600 en claro y 400 en oscuro, sin fondo de color
en el contenedor del icono. Se conservan tamaños, conteos, filtros y distribución.
Las etiquetas de estado mantienen su paleta pastel. Guía visual actualizada.

Validación: lint y TypeScript/build correctos con pnpm mediante Laradock.
Pruebas de navegador aprobadas en escritorio y móvil, ambos en claro y oscuro:
fondos y texto neutros, borde izquierdo de 3 px coincidente con el icono,
contenedor del icono transparente, contraste de texto mínimo 4.5:1 y sin
desbordamientos. Conservadas las comprobaciones de conteos, filtros, ceros,
paginación y descargas. Capturas de escritorio y móvil revisadas visualmente.
Sin cambios de backend ni commits.

### Tarjetas compactas de actividades — 2026-10-25

Calendario y «Por confirmar» reutilizan la misma tarjeta: fecha/federación a la
izquierda y estado en la esquina superior derecha, nombre enlazado debajo y
cada tipo de competencia en una etiqueta azul `info`. Se mantienen los colores
semánticos del estado y el texto neutro «Tipo sin registrar» cuando corresponda.
Las notas de actividades sin fecha siguen visibles. Espaciado vertical de 8 px,
con ajuste de textos y etiquetas para pantallas estrechas. La guía visual explica
que azul identifica información, sin representar aprobación.

Validación: lint y TypeScript/build correctos con pnpm mediante Laradock.
Pruebas de navegador aprobadas en escritorio y móvil, ambos en claro y oscuro:
estado alineado arriba a la derecha, separación de 8 px, tipos azules en ambas
listas, múltiples tipos, nombres extensos, intervalos y ausencia de tipos;
notas preservadas y sin desbordamiento. Capturas revisadas visualmente.
El harness reintenta hasta dos veces conexiones reiniciadas al cargar recursos.
Sin cambios de backend, dependencias nuevas ni commits.

### Resumen interanual de actividades — 2026-10-25

Las cuatro métricas usan un panel neutro con divisores, iconos en encabezados,
números destacados y variación debajo, siguiendo la referencia Logistics sin
gráficos. La comparación desplaza ambos extremos del filtro aplicado un año
atrás (2026 frente a 2025 para años completos), ajustando días bisiestos.
Muestra el conteo anterior junto a sus fechas, con porcentajes sobre la suma
de cada grupo, no sobre porcentajes individuales. Aumento verde, disminución
roja y cero neutro indican dirección numérica, no aprobación ni mejoría.
Con base cero se distingue «Sin base de comparación» de ambos conteos cero.

Backend: `activityComparison` añade rango y conteos por estado, usando la misma
consulta autorizada, búsqueda y federación que `activityCounts`. Dos consultas
agrupadas incluyen todas las páginas, intervalos históricos y actividades sin
fecha del rango. Los borradores y la paginación no alteran la comparación.
No se extrapolan períodos incompletos ni se reconstruyen estados históricos.

Validación Laravel: 34 pruebas y 852 aserciones aprobadas de calendario y
formularios; cubren aislamiento, filtros combinados, intervalos, actividades sin
fecha, cambio de año, bisiestos y período anterior al mínimo del selector.
Pint, lint y TypeScript/build correctos mediante Laradock.

Navegador aprobado en escritorio y móvil, ambos en claro y oscuro, con datos
Inertia sintéticos: porcentajes positivos/negativos, igualdad, caída a cero,
ambos períodos en cero y base anterior cero; conteos/filtros/paginación estables,
encabezados neutros con divisores, sin gráficos ni desbordamientos. Capturas de
escritorio y móvil revisadas visualmente. Se conservan las verificaciones de
estados, tipos y descargas. Sin migraciones, dependencias nuevas ni commits.

### Colores sutiles y etiquetas neutras — 2026-10-25

Nacional, Internacional y demás tipos usan Badge secondary gris, en ambas listas.
Los estados conservan amarillo, verde y rojo como foco visual de la actividad.
El resumen mantiene fondos, divisores, títulos y números neutros; sus iconos de
encabezado usan azul, verde, amarillo y rojo, tonos 600 en claro y 400 en oscuro.
Cuando el período anterior tiene cero y el actual es positivo se muestra `0`
neutro sin `%`, manteniendo período/conteo anterior. Ambos cero siguen como `0%`.
Los cálculos y los colores de variación con base válida permanecen iguales.
Guía visual y documentación de avance actualizadas. Lint y TypeScript/build
correctos con pnpm mediante Laradock. Sin cambios de backend ni commits.

Pruebas de navegador aprobadas en escritorio y móvil, en claro y oscuro:
etiquetas secondary grises, cuatro iconos con sus tonos 600/400, fondos y textos
neutros, estados conservados, cero literal sin porcentaje con base ausente y
`0%` con ambos períodos vacíos. Se conservan las comprobaciones de porcentajes
válidos, filtros, paginación y descargas. Sin errores de ejecución ni
desbordamientos; captura de escritorio revisada visualmente.

### Métricas compactas con iconos en recuadros — 2026-10-25

El resumen conserva el panel neutro y los tipos grises. Cada icono de encabezado
usa un recuadro pastel redondeado de 28 × 28 px, con color azul/verde/amarillo/rojo
y texto oscuro contrastante según el tema. Se elimina la altura mínima de 64 px,
con padding vertical de 8 px y 12 px arriba del número, admitiendo títulos largos.
Base anterior cero o conteos iguales se muestran como `0%` gris con ArrowRight.
La base cero usa una convención visual, manteniendo los conteos reales y el
período anterior. Las variaciones con base válida conservan cálculo y flechas.
Guía visual actualizada; lint y TypeScript/build correctos mediante Laradock.
Sin cambios de backend, dependencias nuevas ni commits.

La revisión móvil detectó desnivel entre métricas por títulos de varias líneas;
se usan filas compartidas de CSS Grid para alinear encabezados, divisores y
números sin fijar alturas. El harness comprueba esa alineación y permite ejecutar
por separado escritorio o móvil mediante `IND_TEST_LAYOUT`.

Pruebas de navegador aprobadas en escritorio y móvil, ambos en claro y oscuro:
recuadros pastel de 28 px, padding de 8/12 px, alineación con títulos multilínea,
`0%` con flecha horizontal gris para base cero o igualdad y variaciones válidas
con flechas diagonales. Se conservan las verificaciones de etiquetas grises,
estados, filtros, paginación y descargas; sin errores de ejecución ni desbordes.
Capturas de escritorio y móvil revisadas visualmente.

### Filtro de estado y federación según permisos — 2026-10-25

Se añadió Estado con Todos y los cinco estados existentes. Al consultar afecta
actividades fechadas, Por confirmar, conteos y comparación anterior; se conserva
en ambas paginaciones y PDF/Excel, incluidos sus anexos. Editar el selector no
cambia resultados ni descargas hasta aplicar. Se valida en ambos endpoints.

El filtro federativo solo aparece con el permiso efectivo federations.access-all.
Sin él, federation_id se ignora y se devuelve null: consultas limitadas a todas
las federaciones asignadas. Una federación se elige automáticamente al descargar;
con varias y sin acceso global el diálogo exige elegir una autorizada antes de
mostrar formatos. Globales conservan la selección mediante filtro aplicado.
La autorización del backend y el permiso de Gastos permanecen vigentes.

Validación Laravel: 50 pruebas y 1347 aserciones correctas de calendario,
formularios y exportaciones: cinco estados, todos, filtros combinados, ambas
paginaciones, comparación, múltiples federaciones, URL manipulada, estados
inválidos, PDF válido, Excel legible y anexos filtrados. Pint, lint y build
correctos mediante Laradock. Sin migraciones, dependencias nuevas ni commits.

Navegador aprobado en escritorio y móvil, claro y oscuro: cinco opciones de estado
y Todos, borradores sin efecto hasta consultar, métricas y descargas filtradas,
conservación al paginar y limpieza al volver a Todos. Filtro federativo ausente
para usuarios limitados, descarga automática con una federación y elección
obligatoria entre las autorizadas con varias; enlaces nativos y permisos de
Gastos conservados. Se amplió el ancho mínimo de Estado para mostrar «Todos los
estados» completo en escritorio; capturas revisadas y sin desbordamientos.

### Revisión para commits firmados — 2026-10-25

Se organizaron los cambios por funcionalidad y dependencias, separando contratos
backend, interfaces, conversión monetaria, privacidad, reportes y documentación.
Las pruebas de UseCaseAccess se ajustaron al filtro federativo ignorado para
encargados y moderadores, comprobando que los registros siguen siendo propios.
Se corrigió el diagrama para ubicar exchange_rate en budget_allocations.

Validación final mediante Laradock: suite completa con 361 pruebas aprobadas y
4708 aserciones; queda un único fallo preexistente en AuthenticationTest,
«users can logout», que espera / mientras la aplicación redirige a /login.
No se modificó ese flujo. UseCaseAccess: 15 pruebas y 384 aserciones correctas.
Pint de todos los archivos PHP modificados, ESLint sin correcciones automáticas,
TypeScript y Vite build correctos. JSON de fixtures/capturas válido y revisión
de archivos sin credenciales ni material de claves privadas detectado.
Los commits se crean con firma GPG; no se realiza push ni se incluyen artefactos
de compilación, dependencias instaladas, logs o archivos temporales.


## Convocatoria compacta y resultados directos — 2026-10-27

Convocatoria usa tarjetas cuadradas de hasta 300 px, con nombre en una línea,
categoría, disciplina, estado dentro del evento y número de pruebas distintas,
incluidas las colectivas. El único botón de la tarjeta es el menú de acciones:
Pruebas y Editar participación. Acompañantes conservan la edición de su
participación, sin opciones de pruebas. Personal acompañante se abre junto a
Convocar atletas en un modal con listado, búsqueda, registro, edición y
convocatoria. Las acciones de alta y guardado quedan alineadas a la derecha.

El modal de pruebas reemplaza las etiquetas y el popover anteriores: lista de
inscripciones, búsqueda paginada y guardado de diferencias. Mantiene selección
al buscar o paginar pruebas, protege resultados existentes y restricciones de
retirados, y confirma antes de descartar cambios. Las inscripciones nuevas deben
guardarse antes de registrar resultados.

Se llega a ResultForm desde la tarjeta en tres clics: menú → Pruebas → Registrar
resultado. El formulario, consulta paginada y edición reemplazan el contenido
del mismo modal. Los equipos se identifican explícitamente como participaciones
compartidas. Tras guardar se actualizan los resultados y el conteo de pruebas;
se conservan búsqueda y página de convocatoria. El formulario permanece montado
al recargar detalles para conservar datos y errores de validación. Se restaura
el foco al activador de acciones al cerrar. No cambian las rutas, permisos,
reglas de inscripción, conciliación ni gestión global de equipos.

El JSON de participantes añade discipline desde el atleta ya precargado. Nueva
prueba funcional verifica disciplina y acompañantes sin datos de atleta. El
harness de convocatoria valida altas/bajas, error con borrador conservado,
captura en tres clics, edición, filtros conservados, confirmación de descarte,
resultado colectivo, retirados, acompañantes y solo lectura. También comprueba
nombre largo truncado, categoría/disciplina ausentes, diez pruebas, tarjetas
cuadradas, teclado y anchos 375/768/1280 en ambos temas. Usa componentes reales
con datos ficticios y escrituras interceptadas, sin modificar datos productivos.

Validación: 26 pruebas del módulo aprobadas (298 aserciones); suite general
con 361 aprobadas y un fallo preexistente de logout (AuthenticationTest espera
`/`, pero se redirige a `/login`). Pint pasó con rutas explícitas: `--dirty`
no detecta Git dentro del contenedor. pnpm lint, TypeScript y build correctos.
El navegador integrado falló por sandboxCwd WSL; se utilizó Chrome local aislado.
Boneyard recapturado con snapshotBones oficial a 375/768/1280; capturas de tarjetas,
modal y formulario disponibles en el directorio temporal del harness.

Sin dependencias, migraciones, commits ni cambios a datos reales.


### Ajuste de densidad e inscripción inmediata — 2026-10-27

Las tarjetas de convocatoria ahora tienen ancho de 240–280 px y altura según
contenido, sin proporción cuadrada ni espacio flexible antes del conteo de
pruebas. Categoría, disciplina y estado se presentan en filas compactas. El
menú de acciones tiene borde, fondo sutil, área de 36 px e icono de 20 px.

Se sustituyó la búsqueda con checkboxes exteriores por un selector múltiple al
inicio del modal. Carga opciones remotas al abrirse, conserva búsqueda y
paginación dentro del desplegable y admite selección mediante clic o teclado
con indicador de selección, sin checkboxes. Reutiliza Popover, Input y estilos
de los selectores locales; no cambia los MultiSelect de bancos ni formularios.

Seleccionar una opción o quitar una inscripción guarda inmediatamente una
sola diferencia mediante el endpoint existente. La selección y el conteo se
actualizan desde los datos confirmados del servidor; nuevas operaciones quedan
bloqueadas durante envío y refresco. Los errores de escritura conservan la
selección anterior. Si falla la lectura posterior a un guardado, se permite
reintentar dentro del desplegable o del modal, sin mostrar una selección falsa.
El selector permanece abierto tras seleccionar; se evita el cierre por foco
incidental durante la recarga. Se eliminaron los borradores de inscripción y
sus botones Guardar pruebas/Cancelar cambios. La protección de resultados sin
guardar y los bloqueos de pruebas con resultados, retirados y equipos se
conservan, junto con la captura directa de resultados en tres clics.

Validación: 26 pruebas del módulo aprobadas (298 aserciones), Pint con rutas
explícitas dentro de Laradock, pnpm lint, TypeScript y build. El harness de
Chrome aislado validó altas y bajas consecutivas sin cerrar, bloqueo durante
escritura retenida, selección confirmada después del guardado, paginación,
rechazo de escritura sin cambios falsos, recuperación de un error 503 simulado
al refrescar, baja directa desde la lista, resultados, equipos, retirados,
solo lectura, teclado y tamaños 375/768/1280 en claro/oscuro. Comprobó altura
menor de 200 px en tarjetas de atleta, ancho máximo de 280 px y ausencia de
desbordamiento. Boneyard recapturado desde el DOM real con snapshotBones oficial
en los tres breakpoints. Las capturas quedan en el directorio temporal del
harness. No se repitió la suite general: se conserva el fallo de logout ya
registrado en la validación anterior.

Sin cambios de endpoints, migraciones, dependencias, datos reales ni commits.


### Hoja de resultados por atleta y guardado conjunto — 2026-10-27

Por confirmación del usuario se reemplazó el guardado inmediato por un borrador
local. El selector múltiple conserva su búsqueda y paginación, pero seleccionar
y deseleccionar ya no envía escrituras ni espera una confirmación remota.
Pruebas y resultados se presentan en una sola tabla: una fila por resultado,
filas vacías para inscripciones sin resultados y nuevas filas para fases o
intentos adicionales. Los campos comunes se editan directamente; puntuaciones,
rival, desenlace, observaciones y reconocimiento colectivo viven en detalles
expandibles de cada fila. La columna Prueba queda fija y la tabla se desplaza
horizontalmente dentro del modal, con ancho reducido de esa columna en móvil.

El borrador conserva selección y celdas al cambiar de página, buscar,
deseleccionar/reseleccionar y recibir errores. Las nuevas inscripciones se
marcan pendientes. Guardar cambios envía solo diferencias y resultados nuevos
o modificados; omite filas vacías. Durante el envío se bloquean ediciones y
cierre. El éxito cierra la hoja y refresca convocatoria; cerrar o navegar con
pendientes confirma el descarte. Resultados guardados no tienen acción de
eliminación. Equipos siguen identificados como resultados compartidos y su
nómina permanece en la pestaña general.

Nuevo GET/PATCH participants/{participant}/worksheet con rutas Wayfinder y
permisos existentes. El GET pagina filas reales de resultados mediante LEFT
JOIN y devuelve los integrantes necesarios para seleccionar participaciones.
El PATCH bloquea competencia, revisa una clave de solicitud y huella en la
auditoría existente, aplica diferencias de inscripciones y guarda filas en una
transacción. Una fila inválida revierte todas las modificaciones. Las reglas
de resultados se comparten con CompetitionRecordRequest; se comprueba la
unicidad de medallas contra el lote final, sin depender del orden de filas.
Cada fila nueva se vincula a la inscripción creada dentro de la transacción.
Las claves de reintento reutilizan operationKey del editor de gastos, extraída
sin alterar su algoritmo y compatible con HTTP local sin crypto.randomUUID.
Se eliminaron callbacks y exportaciones del formulario anterior que dejaron
de tener consumidores. No se modifican los endpoints previos ni su flujo.

Validación: siete pruebas nuevas de worksheet cubren altas e intentos conjuntos,
repetición sin duplicados, clave reutilizada con contenido distinto, reversión
por una fila posterior, campos indexados, medallas duplicadas y traslado de
premio, concurrencia de inscripciones, retirados, bajas con resultados, equipos,
aislamiento de filas, paginación y permisos. La suite general terminó con 369
aprobadas, 4766 aserciones y el fallo preexistente de logout: espera `/` y el
controlador redirige a `/login`. Pint pasó con rutas explícitas dentro de Laradock.

El harness usa componentes reales y datos ficticios con escrituras interceptadas:
comprueba cero escrituras al seleccionar y escribir, selección múltiple local,
filas adicionales, borradores entre páginas y deselecciones, un único envío,
bloqueo durante guardado, errores por celda sin pérdida, clave estable al
reintentar, edición existente, inscripción vacía, baja diferida, equipos,
retirados, solo lectura y Tab entre celdas. Revisión a 375/768/1280 en ambos
temas, con capturas worksheet-*.png en el directorio temporal del harness.
Boneyard del panel de convocatoria se recaptura desde el DOM real; lint,
TypeScript y build correctos. No hubo migraciones, dependencias, datos reales,
commits ni push.


### Tabla compacta tipo hoja de cálculo e iconos — 2026-10-27

Estilos de densidad acotados a ParticipantTrials/WorksheetRow: padding de 4 px,
controles rectangulares de 28 px, columnas con mínimos menores y líneas finas
entre todas las celdas. La tabla cabe completa en escritorio y conserva scroll
interno en móvil/tablet, sin desbordar la página. El nombre de prueba se trunca
en una línea y expone el texto completo mediante Tooltip en hover/foco; equipos
y pendientes mantienen sus indicaciones compactas. Los detalles reducen espacios
y alturas de controles, con observaciones de al menos 64 px y errores legibles.

Las acciones se presentan solo como iconos en una fila sin wrap: chevron para
abrir/cerrar detalles, papelera para quitar fila y lista con menos para quitar
prueba. Se conservan aria-label, aria-expanded, aria-controls, condiciones de
visibilidad y bloqueo. Botones de 28 px en escritorio y mínimo 36 px en móvil o
puntero grueso. Tooltips locales no interactivos evitan que una descripción
quede abierta al salir del activador y permiten recorrer los iconos rápidamente.
Agregar resultado, Cerrar y Guardar cambios conservan sus textos y funciones.
No se modifican Input, Select, Tooltip ni otros componentes compartidos.

Validación: pnpm lint, TypeScript y build correctos. El harness verificó controles
de 28 px, padding de 4 px, filas estándar menores de 40 px en escritorio con nombres largos,
iconos sin texto y en una misma línea, tooltip del nombre completo y descripciones
por hover y foco, detalles expandibles, guardado conjunto, errores por celda,
borradores, equipos, retirados y solo lectura. Revisión a 375/768/1280 en ambos
temas, con áreas de botones verificadas y navegación Tab entre celdas. Capturas
worksheet-*.png, worksheet-compact-actions-1280.png y
worksheet-details-icons-1280.png en el directorio temporal del harness.

No se regeneraron bones: cambió únicamente la tabla dentro del modal y el panel
de convocatoria capturado conserva su layout. No se repitieron pruebas PHP ni
Pint porque este ajuste no modifica backend. Sin dependencias, contratos,
migraciones, datos reales ni commits.

## Validación legible y alerta general de resultados — 2026-10-27

La validación backend de la hoja utiliza nombres en español para cada atributo,
incluidas las reglas anidadas de filas y las del servicio transaccional. Mantiene
las claves técnicas para asociar errores, sin incorporarlas a los mensajes.
La prueba nueva verifica campos inválidos bajo una clave UUID y confirma que
los mensajes no contienen rutas de filas ni identificadores.

Intento y posición filtran escritura/pegado a dígitos. Marca permite hasta 14
dígitos enteros y 4 decimales con punto, con estados transitorios durante la
edición. La validación local al salir y antes del envío comprueba enteros
positivos, fase obligatoria, formato de marca, unidad condicional, longitudes y
medalla final. Puntuaciones siguen admitiendo texto. Las observaciones conservan
el límite backend de 5000 caracteres. Se omiten filas nuevas vacías y se revisan
los borradores modificados de todas las páginas antes de escribir al servidor.

Un Alert semántico de error sobre la tabla muestra un resumen por prueba y campo,
además de los avisos junto a las celdas, con ajuste de texto para evitar solapes.
El resumen recibe foco al fallar el guardado. Corregir un campo mantiene los
errores de otros. Respuestas inesperadas y fallos de conexión muestran un mensaje
seguro sin mostrar contenido técnico; el borrador y la clave de reintento se
conservan. La validación al salir se omite al enfocar Guardar para que los errores
no muevan el botón entre pulsarlo y soltarlo; el guardado valida el lote completo.

Validación completada: 14 pruebas backend relevantes (116 aserciones), Pint de
los cuatro archivos PHP afectados, pnpm lint, TypeScript y build, ejecutados en
Laradock. El harness pasó filtros de entrada, pegado inválido, cero, negativos,
precisión decimal, fase obligatoria/excesiva, unidad condicional, ausencia de
escrituras inválidas, correcciones independientes, errores remotos, respuesta
503 simulada, reintentos, borradores entre páginas, equipos y permisos. Las
alertas y errores se revisaron a 375/768/1280 en ambos temas, sin desbordamiento.
Capturas worksheet-validation-{light,dark}-{375,768,1280}.png y
worksheet-validation-errors-1280.png en el directorio temporal del harness.

No se repitió la suite backend completa: se ejecutaron las suites afectadas.
No se regeneraron bones porque el layout capturado del panel no cambió.
Sin migraciones, dependencias, cambios deportivos, datos reales ni commits.

## Notificación temporal arriba a la derecha — 2026-10-27

El resumen de errores deja de ocupar espacio dentro de la hoja. Al fallar un
intento de guardado, aparece una única tarjeta Radix Toast arriba a la derecha,
con icono semántico, título, mensaje breve y cierre manual. Desaparece a los
6 segundos, pausa con hover/foco y se reemplaza con el contador reiniciado al
repetir el fallo. La validación al salir de una celda solo muestra los errores
del campo. Se conservan validaciones, borradores, reintentos y errores por celda.
Los errores generales de negocio se comunican por su mensaje legible; los fallos
de respuesta/conexión mantienen el aviso seguro existente.

Modal incorpora un slot opcional fuera del contenido desplazable. La
notificación usa el viewport de Radix Toast y un popover manual en top layer:
escapa del transform del Dialog para posicionarse respecto a la pantalla,
conservando su pertenencia al ámbito de foco del modal. Esto permite F8 y Tab,
pausa con foco y cierre sin descartar cambios. No se mueve el foco al anunciar
el error. El viewport no ocupa espacio y se adapta a móvil. Se retira el
componente Alert creado para el resumen anterior, que ya no tiene consumidores.

Validación: lint, TypeScript y build correctos. El harness comprueba ausencia
de notificaciones al validar en blur, posición exacta superior derecha en
375/768/1280 y ambos temas, errores por celda conservados, ausencia de movimiento
de la tabla, foco sin interrupción, pausa real durante más de 6 segundos por
hover y foco, acceso F8/Tab al cierre, cierre manual, contador reiniciado,
desaparición automática, respuesta 503 simulada y recuperación del guardado.
Las pruebas existentes de borradores, equipos, permisos y guardado conjunto se
conservan. Capturas worksheet-validation-{light,dark}-{375,768,1280}.png y
worksheet-validation-errors-1280.png en el directorio temporal del harness.

No se repitieron pruebas PHP ni Pint: no hay cambios backend en este ajuste.
No se regeneraron bones: el panel capturado de convocatoria mantiene su layout.
Sin dependencias, migraciones, cambios de contrato ni commits.

## Eliminar resultados guardados y placeholders — 2026-10-27

La hoja permite marcar resultados guardados para eliminar mediante papelera,
con confirmación que identifica prueba/fase y advierte el alcance compartido
si corresponde a un equipo. Si hay declaraciones históricas vinculadas, enumera
atleta/año y avisa que se eliminan completas, incluidos clasificación y medallas.
La fila muestra Eliminación pendiente, bloquea su edición y ofrece Deshacer;
conserva los datos originales y editados al paginar. Guardar cambios envía las
eliminaciones junto con el resto del lote. No se elimina la inscripción.

El PATCH añade delete_result_ids opcional, vacío por defecto, sin rutas nuevas.
La lectura paginada incorpora linked_history, can_delete_result y motivo de
bloqueo mediante consultas en lote. El backend valida IDs únicos, pertenencia
a la participación/competencia y federación, incompatibilidad entre edición y
eliminación, y athletes.update cuando existen históricos vinculados. Elimina
primero esos históricos y después los resultados dentro de la transacción
existente, mantiene la FK restrictiva y audita snapshots completos e IDs. Los
reintentos confirmados no vuelven a borrar ni duplican auditoría. Un fallo
posterior revierte también las eliminaciones. No se alteran históricos ajenos.
Los reportes y puntos consultan el estado persistido sin reactivar las
antiguas declaraciones como antecedentes independientes.

Fase, intento, marca, unidad y posición muestran ejemplos de entrada. Los campos
de detalles incluyen placeholders para puntuaciones, rival, representación y
observaciones. Los selectores vacíos orientan la elección de prueba, desenlace
e integrante. RecordField admite placeholder opcional conservando sus valores
predeterminados, etiquetas accesibles y reglas de opcionalidad.

Validación: 19 pruebas backend relevantes, 177 aserciones, y Pint correctos en
Laradock; pnpm lint, TypeScript y build correctos. El harness pasó cancelación
de la confirmación, advertencia histórica y colectiva, eliminación pendiente,
Deshacer conservando una edición inválida previa, paginación, protección ante
descarte, ausencia de escrituras antes de Guardar, borrado individual y del
último resultado colectivo, conservación de inscripción, permisos de eliminación
y placeholders. Conserva la revisión de teclado, tres tamaños y ambos temas,
notificaciones temporales, errores de servidor y demás flujos de la hoja.

No se repitió la suite backend completa; se ejecutaron las suites afectadas.
No se regeneraron bones porque el panel de convocatoria capturado no cambia.
Sin migraciones, dependencias ni commits. Las capturas del harness se conservan
solo como verificación interna y no se muestran al finalizar, según lo pedido.

## Modal de confirmación para eliminar resultados — 2026-10-27

La papelera abre un diálogo de confirmación de la aplicación con role=alertdialog,
reutilizando Dialog, DialogContent, título, descripción y botones locales.
Reemplaza exclusivamente el window.confirm del borrado. Mantiene prueba/fase,
la advertencia colectiva y la lista de atleta/año de históricos completos a
eliminar, así como la explicación del guardado diferido y la inscripción.
Cancelar o Escape mantienen los datos; confirmar marca la eliminación pendiente
y ofrece Deshacer, sin enviar solicitudes. Las acciones permanecen a la derecha.

El foco inicial queda en Cancelar, está contenido durante la confirmación y
regresa a Eliminar resultado o Deshacer eliminación al cerrar. El fondo no
confirma ni descarta la operación. El contenido tiene altura máxima y scroll
para móviles o listas largas. El editor y su borrador permanecen abiertos.

Validación: pnpm lint, TypeScript y build correctos, sin advertencias de tamaño
al reutilizar el diálogo local dentro del módulo existente. El harness pasó
confirmación individual/histórica y colectiva, Cancelar, Escape, clic en fondo,
foco inicial/restaurado y ajuste a 375/768/1280 en ambos temas, además de los
flujos de eliminación, deshacer, guardado y notificación ya cubiertos.
No se repitieron pruebas PHP ni Pint: el backend no cambia. No se regeneraron
bones porque el panel capturado no cambia. Sin dependencias ni commits.

## Placeholders que describen el dato esperado — 2026-10-27

Los placeholders de la hoja indican Fase, Intento, Marca, Unidad, Posición,
Puntuación propia y Puntuación rival. Se retiran los valores de ejemplo; rival,
representación y observaciones conservan sus indicaciones descriptivas.
No cambian los datos capturados, controles ni reglas de validación. Se ajustan
las expectativas existentes del harness. Lint, TypeScript y build correctos.
No se repitieron navegador ni pruebas PHP por tratarse únicamente de textos.
Sin commits ni capturas mostradas al finalizar.

## Validación y organización de commits — 2026-10-27

Se organizan los cambios en reglas compartidas de resultados, utilidad de claves
de solicitud, backend transaccional de la hoja, interfaz de convocatoria y
captura, y documentación. Se utilizan commits Conventional Commits firmados con
la clave GPG configurada, verificando cada firma. No se realiza push.

Validación previa: Pint --test de los siete archivos PHP afectados, 29 pruebas
backend relevantes con 322 aserciones (Worksheet, ParticipantTrials y
EventParticipation), pnpm lint, TypeScript y build correctos. El harness de
navegador pasó con los placeholders descriptivos y el modal de confirmación,
además de eliminación, permisos, borradores, errores, teclado y ambos temas en
tres tamaños. La respuesta 503 del harness es una simulación deliberada para
verificar la recuperación. No se ejecutó la suite backend completa en este paso.

## Hoja completa por prueba y varias inscripciones colectivas — 2026-10-28

Convocatoria usa la acción Editar conservando su icono. Pruebas y resultados
presenta tarjetas compactas con nombre truncado, categoría, modalidad, tipo y
conteos de equipos o atletas inscritos. El menú ellipsis abre directamente la
hoja de Inscripciones y resultados o Editar, sin pasar por una vista por cada
participación. Los botones de creación, inscripción y captura quedan a la derecha.

La hoja existente admite el contexto de prueba y conserva su captura local,
validación, placeholders descriptivos, múltiples intentos, eliminación pendiente,
Deshacer, diálogo de confirmación, avisos temporales y protección ante descarte.
La primera columna identifica Atleta o equipo. Los borradores sobreviven a
búsquedas y páginas, creación de nuevos equipos, edición de nómina y vinculación
histórica dentro del mismo modal. Los nombres y metadatos de las filas se
actualizan al regresar del editor sin sobrescribir las celdas pendientes.

Se añaden GET/PATCH de worksheet por prueba y sus rutas Wayfinder. La lectura
se comparte mediante CompetitionWorksheetRead; CompetitionWorksheet aplica
reglas, transacción, permisos, auditoría, eliminación de históricos y reintentos
a un ámbito explícito de participante o prueba. El contrato de la hoja del
atleta conserva sus huellas de reintento. La prueba exige entry_id por fila y
valida su pertenencia; los resultados colectivos no usan participantes ficticios.

Se verificó que el backend permite varios grupos por prueba. La nueva vista
mantiene Inscribir equipo disponible y refresca conteos e inscripciones tras
cada guardado. Varios equipos pueden compartir selección de referencia con
nombres y nóminas propios; sus resultados y medallas son independientes.
Inscribir atletas individualmente reutiliza el endpoint bulk y los convocados
existentes. Se mantienen el bloqueo de retirados y el de nóminas con resultados.
Las inscripciones se guardan por separado del borrador de resultados.

Validación: 34 pruebas backend relevantes, 376 aserciones, Pint, pnpm lint,
TypeScript y build correctos. La nueva suite cubre múltiples grupos, selección
compartida, paginación, búsquedas, filas vacías, aislamiento de prueba/federación,
permisos, medallas por grupo, reintentos y rollback incluyendo históricos.
El harness trial-worksheet pasó creación sucesiva de grupos, inscripción
individual múltiple, edición de nómina, reconciliación, errores y reintentos,
borradores entre páginas/filtros/editores, confirmaciones de descarte y borrado,
Deshacer, solo lectura, teclado y ambos temas a 375/768/1280. El harness de
convocatoria también pasó después de compartir la hoja. Su respuesta 503 es
una simulación deliberada para verificar recuperación.

Se regeneró competition-results.bones.json con snapshotBones desde las tres
pruebas de demostración y los tres breakpoints. No se modificaron manualmente
las geometrías. No se ejecutó la suite backend completa; se ejecutaron las
suites de ambas hojas, inscripciones por atleta y participación de eventos.
Sin migraciones, dependencias ni commits. No se muestran capturas al finalizar.


## Nómina compacta con multiselect y tags — 2026-11-01

La creación y edición de equipos usa el MultiSelect local con búsqueda y
paginación remotas dentro del desplegable. Admite selección consecutiva sin
cerrar, integrantes iniciales fuera de página, tags eliminables y contador.
Los tags con nombres largos se truncan y los grupos grandes se desplazan
dentro de un área acotada. Al quitar un tag se conserva el foco en el siguiente
integrante o en el selector. No hay escrituras hasta guardar la nómina.

El modal cambia a ancho compacto durante la nómina y recupera el ancho de la
hoja al volver. Se conserva el borrador de resultados y las restricciones de
retirados, límite de integrantes y permisos. El flujo individual y los
consumidores previos de MultiSelect mantienen sus valores predeterminados.

Validación: pnpm lint, TypeScript y build correctos. El harness trial-worksheet
pasó selección consecutiva, tags, búsqueda/paginación y errores remotos, nombres
largos, 21 integrantes iniciales, navegación por teclado, ambos temas y tamaños
375/768/1280, además del flujo completo de inscripciones/resultados. El harness
de convocatoria también pasó; su respuesta 503 es una simulación de recuperación.
No se modificó backend ni se ejecutaron pruebas PHP en este bloque. El editor
no forma parte de un layout registrado de Boneyard; los bones existentes no
requieren regeneración por este cambio. Sin dependencias, migraciones ni commits.


### Acciones horizontales de la hoja — 2026-11-01

Inscribir equipo/atletas y Agregar resultado comparten una fila alineada a la
derecha. La inscripción usa variante outline y Agregar resultado conserva
el estilo principal. Los botones permanecen juntos al adaptarse el encabezado.

Validación del ajuste: lint, TypeScript, build y harness trial-worksheet correctos.


## Detalles compactos y explicaciones — 2026-11-01

Los detalles de ambas hojas agrupan puntuaciones y rival/representación;
desenlace y reconocimiento colectivo disponen de más ancho. Observaciones
aparece al final a todo el ancho, con dos líneas y redimensionado solo vertical.
RecordField mantiene cuatro líneas por defecto en otros formularios.
Se quitó el card exterior en la búsqueda de inscripción individual y convocatoria
masiva, conservando etiquetas, filtros y paginación. TrialForm explica modalidad
y ReconcileForm mantiene Vincular declaración previa con ayuda sobre el mismo
logro histórico y su conteo. No se alteraron reglas, permisos ni endpoints.

Lint, TypeScript y build correctos. El harness de pruebas confirma el texto
de vinculación y el buscador sin card, además del flujo de inscripción/resultados.
No se modificaron layouts registrados de Boneyard: los detalles expandidos
y formularios de inscripción no requieren regenerar los bones de tarjetas.
Sin cambios backend, dependencias, migraciones ni commits.

El harness de convocatoria también pasó: altura inicial compacta de Observaciones,
redimensionado, conservación de texto largo al colapsar/expandir detalles, errores
y guardado conjunto, teclado y ambos temas/tamaños. Se fijó la fila de la respuesta
de error simulada en el fixture para no depender del orden de edición del borrador.
La respuesta 503 del harness es intencional para verificar recuperación.


## Retiro completo de declaraciones previas vinculadas — 2026-11-01

Se retiran la acción, formulario y editor de vinculación; endpoint y rutas
Wayfinder; legacyPerformances, can_reconcile y linked_history de las respuestas.
El historial manual y los resultados de competencias quedan independientes.
Se quitó competition_result_id del modelo y las exclusiones de reportes y
puntuaciones. Eliminar un resultado conserva todo el historial manual y la
inscripción, sin exigir athletes.update. Se mantienen permisos de competencia,
auditoría, reintentos, ámbitos y reversión transaccional del lote.

Se aplicó en Laradock la nueva migración 2026_11_01_000000, que inspecciona
todos los vínculos antes de borrar. Solo admite el duplicado original de la
fuente athlete-points-flow-demo-v1/history-1, con pertenencia y contenido
verificados; vínculos desconocidos o demos editados detienen la migración.
Se eliminó únicamente ese duplicado y su referencia de procedencia, actualizando
el manifiesto y creando una auditoría con snapshot completo y resultado
conservado. Comparación por hashes antes/después confirma resultados e historial
manual intactos, y una sola auditoría nueva. El manifiesto sigue consistente
y sin referencias huérfanas. Los seeders ya no crean el duplicado. down solo
restaura la columna vacía; no recrea el historial explícitamente eliminado.

Validación inicial: 100 pruebas backend seleccionadas (1150 aserciones), Pint,
lint, TypeScript y build correctos. Se añadieron pruebas de limpieza autorizada,
conservación de resultado/conteo/historial/auditoría, rechazo de vínculos ajenos
y datos editados, ausencia de endpoint y borrado sin permisos de atletas.
Ambos harness pasaron: ausencia de vinculación y advertencias de borrado de
históricos, captura, errores, reintentos, eliminación y borradores, permisos,
teclado, ambos temas y tres tamaños. El 503 de convocatoria es simulado.
No cambió un layout de skeleton registrado; no se regeneraron bones.
Sin dependencias nuevas ni commits; no se muestran capturas al finalizar.

Suite backend completa posterior: 384 pruebas correctas y 1 fallo previo en
Auth/AuthenticationTest (logout espera /, pero redirige a /login), 4907
aserciones. No se modificó autenticación. Incluye la protección adicional del
duplicado demo ante modificaciones de clasificación, además de logros/texto.


## Organización de commits firmados — 2026-11-01

Los cambios se separan por comportamiento: retiro de vínculos históricos,
hoja por prueba con inscripciones múltiples y nóminas por tags, detalles
compactos y documentación. Los archivos compartidos se prepararon parcialmente
en el índice sin sustituir la copia de trabajo. Los dos estados intermedios
pasaron TypeScript; las versiones PHP parciales pasaron comprobación de sintaxis
dentro de Laradock. Se conserva el resultado de la suite completa (384 correctas
y el fallo previo de redirección de logout), junto con ambos harness correctos.
No se incluyen credenciales, artefactos de build ni archivos temporales.

La comprobación final volvió a pasar Pint --test, pnpm lint, TypeScript y build.
El primer commit conserva separadores de línea escapados en su cuerpo; no se
reescribió el historial, conforme a la política de no modificar commits existentes.


## Enlace público temporal de pruebas — 2026-11-01

Se instaló cloudflared 2026.10.7 en ~/.local/bin con digest SHA-256 verificado
contra la publicación oficial. Quick Tunnel se ejecuta desacoplado de la terminal
y comparte Nginx; el vhost admite solo el dominio temporal exacto además de .test.
La utilidad local ind-sports-preview start|status|stop administra PID, URL,
configuración y restauración. Se probó detener/reiniciar: restaura los valores
originales, conserva login local HTTP y genera un nuevo enlace al iniciar.

La configuración pública desactiva debug y usa la IP explícita observada del
gateway Docker como proxy de confianza. Se añadió trustedproxy.php con lista
vacía por defecto; solo se aceptan protocolo/IP reenviados desde esa lista,
sin confiar en X-Forwarded-Host. Host, recursos, redirecciones y cookies HTTPS
se verificaron desde Internet. No se utiliza Vite ni se abrieron puertos nuevos.

Se creó una cuenta exclusiva de pruebas con siete permisos deportivos y una
única federación ficticia TEST-PTS, sin rol administrador, acceso global,
importación de historial ni gestión financiera. Las cuentas previas permanecen
intactas. Credenciales y ajustes privados se guardan fuera del repositorio con
permisos restrictivos; no se imprimieron contraseñas ni se añadieron a Git.

Pint y seis pruebas relevantes de proxies/login correctos (49 aserciones).
La prueba real de navegador por el enlace HTTPS pasó login, CSRF, sesión
autenticada, calendario, navegación a atletas, cookies Secure/HttpOnly, recursos
y petición Inertia con su versión. Se verificó que no hay recursos con dominio
.test filtrados al navegador público. Documentación de uso en LOCAL_PREVIEW.md.
No se modificó frontend ni se crearon commits. El túnel queda activo para
compartir; requiere equipo, Docker y WSL encendidos.


## Ayuda de reportes y encabezados Excel — 2026-11-01

El botón ellipsis del calendario usa Tooltip local, incluyendo un contenedor
enfocable cuando está deshabilitado. Explica brevemente si falta federación,
consulta de filtros, carga o disponibilidad. Los filtros editados bloquean
la descarga hasta consultarlos; las URLs usan los valores aplicados y se
conserva la selección de federación en el diálogo de usuarios limitados.
El tooltip habilitado usa el botón real; al cambiar disponibilidad se reinicia
su estado para no conservar un cierre/hover de la versión deshabilitada.

ReportBranding compone el encabezado Excel común en todas las hojas del
calendario e informe anual y sus anexos: IND primero y federación después,
centrados según los anchos de columnas, altura máxima 55 px y ancho 180 px
con proporciones conservadas. Debajo se muestran título 16 pt en negrita,
federación, período/año y nombre de sección, con alturas reservadas y textos
literales. Tabla en fila 7 y datos desde fila 8; se actualizan congelado,
autofiltro y rangos de impresión. Los logos ya no usan coordenadas E1/G1.

Pasaron 49 pruebas backend relevantes (1388 aserciones), incluidas exportaciones
completas, filtros, ámbitos, permisos, contenido literal, valores ausentes,
un logo, dos logos, imágenes horizontales/verticales, nombres largos y hojas
con 1/2/21 columnas. Se incluyó EventParticipationTest, que define los helpers
compartidos usados por las suites de calendario. Pint, lint, TypeScript y build
correctos. No se modificaron PDF ni plantilla de importación histórica.

Se generaron XLSX y PDF de referencia con datos ficticios, sin escribir modelos
en la base. Excel de Windows abrió los archivos y exportó sus hojas a PDF; se
compararon visualmente calendario, resultados y hojas anuales estrechas/anexos
con el encabezado de los PDF originales. Los artefactos de revisión quedan en
storage privado ignorado por Git; no se muestran capturas al finalizar.
No hay dependencias ni migraciones nuevas ni commits en este bloque.
Los cambios y el staging anteriores del túnel permanecen intactos.

El harness de calendario pasó a 390/768/1280 px en claro y oscuro. Comprueba
hover/foco del tooltip habilitado y deshabilitado, falta de federación,
indisponibilidad, bloqueo de filtros pendientes, consulta y recuperación del
menú, teclado, foco al cerrar, formatos/anexos, URLs de filtros y selección
de federación limitada. Las esperas de habilitación consultan el botón actual,
porque el control cambia de contenedor al habilitarse. No cambió un layout
registrado de Boneyard: el tooltip no ocupa espacio en el encabezado.


## Descargas independientes por tipo — 2026-11-01

Se elimina la inclusión automática de Calendario: sin include se exporta solo
el resumen; participants y results exportan únicamente sus datos. expenses
conserva listado, financiación y totales de gastos, sin otras secciones.
La validación HTTP y el servicio rechazan selecciones múltiples o inválidas.
Cada llamada crea secciones nuevas y precarga solo las relaciones necesarias
para el tipo elegido. Se mantienen filtros, rangos, ámbito y permiso financiero.

El payload incluye tipo, título y nota propios; Excel/PDF usan ese título
en encabezado, metadatos y pie. Los archivos tienen prefijos calendario,
participantes, resultados o gastos. El diálogo anuncia únicamente su contenido.
Se conserva el encabezado de logos y no se modifica informe anual ni plantilla
de importación histórica.

Pasaron 60 pruebas backend relevantes (1563 aserciones), Pint, lint, TypeScript
y build. Incluyen descargas reales consecutivas de tipos distintos, hojas
presentes/ausentes, títulos y archivos, HTML del PDF, datos únicos por reporte,
reportes vacíos, rechazo de combinaciones, filtros, permisos y aislamiento.
Las regresiones de demostración y filtros ahora consultan reportes separados.
No se crearon migraciones, dependencias ni commits. El staging previo del
túnel se conserva sin cambios; no se muestran capturas al finalizar.

El harness actualizado pasó a 390/768/1280 px en claro y oscuro: cada diálogo
describe solo su reporte, la URL contiene una sola selección, las descargas
usan el prefijo correcto y la selección siguiente no conserva la anterior.
También pasaron filtros, permisos, selección de federación limitada, teclado,
foco y tooltips existentes. No cambió ningún layout registrado de Boneyard.


## Commits firmados de vista previa y reportes — 2026-11-01

La firma GPG volvió a estar disponible. Se organizaron commits independientes
para proxies explícitos, encabezados Excel y ayuda de exportación, descargas
por tipo y documentación. Los archivos compartidos se prepararon parcialmente
en el índice, conservando la copia de trabajo. El estado intermedio pasó
TypeScript y el servicio PHP parcial pasó comprobación de sintaxis en Laradock.
La verificación final pasó Pint --test y 62 pruebas relevantes (1567 aserciones);
también pasaron las seis pruebas seleccionadas de proxies/login al iniciar
esta organización. Se conservan las validaciones previas de lint, TypeScript,
build, Excel nativo y harness en tres tamaños y ambos temas. No se incluyeron
credenciales, .env local, utilidades privadas ni artefactos de revisión/build.


## Identidad visual de reportes — 2026-11-02

El listado de informes y el informe deportivo anual adoptan las superficies
neutras, cards sin sombra, filtros separados y espaciado del calendario. El
listado identifica año aplicado y tipo de informe; el resumen anual conserva
sus cuatro métricas en un panel dividido con iconos pastel y cifras neutras.
Las categorías admiten varias líneas; Excel usa verde pastel y PDF rojo pastel.
Los estados vacíos mantienen sus aclaraciones y no representan aprobaciones.

Durante las consultas, los controles se deshabilitan y el botón muestra
«Consultando…». Los metadatos, enlaces y descargas conservan el año aplicado
hasta recibir la nueva consulta. No cambian backend, contratos Inertia/Wayfinder,
permisos, cálculos, paginación, importación ni contenido de los archivos exportados.
Se reutilizan los componentes existentes sin modificar su comportamiento global;
no hay cambios arquitectónicos, dependencias nuevas ni layouts Boneyard afectados.

Validación en Laradock: lint y build pasan. `php artisan test` termina con
440 pruebas aprobadas y un fallo previo en `AuthenticationTest`: el caso de
logout espera `/`, mientras el controlador ya versionado redirige a `/login`.
Las pruebas de reportes, exportaciones, aislamiento y permisos pasan. Se conserva
el fallo ajeno a esta tarea sin modificar autenticación.

La revisión de navegador utiliza un harness temporal con assets compilados y
props ficticias, sin rutas nuevas ni acceso a datos reales. Comprueba ambas
pantallas a 390/768/1280 px en claro y oscuro, consultas de año/federación,
metadatos aplicados frente a filtros sin consultar, controles durante la carga,
validación, ausencia de federaciones e historial, categorías y nombres largos,
ceros y apertura del diálogo de importación. Los archivos temporales y capturas
quedan fuera del repositorio. El navegador integrado no pudo conectarse por un
error de resolución del directorio WSL; se usó Chrome con Playwright disponible.


## Informe anual: resumen visual y pestañas — 2026-11-02

El informe deportivo anual ahora abre en Resumen: dona de atletas activos,
inactivos y sin estado registrado, barras de medallas de oro/plata/bronce e
indicadores federativos compactos. El detalle se distribuye en Atletas,
Resultados y Presupuesto. Se conservan indicadores principales y acciones
de consulta, importación y descarga fuera de las pestañas. Cambiar de año
vuelve a Resumen; el informe manual anterior permanece desplegable allí.

Los gráficos usan Recharts 3.10.1 y tokens del tema. Las cantidades y porcentajes
se muestran también como texto accesible. Sin registros se muestran explicaciones
en lugar de gráficos artificiales; se conserva la advertencia de medallas
incompletas. El total declarado queda separado de los expedientes, los valores
ausentes no se convierten en cero y las monedas no se suman. No se modifican
cálculos, contratos Inertia, permisos, backend ni archivos PDF/Excel.

Pasaron lint y build en Laradock. La suite backend volvió a terminar con
440 pruebas aprobadas (6022 aserciones) y el mismo fallo previo de logout:
`AuthenticationTest` espera `/`, mientras el controlador redirige a `/login`.
`pnpm peers check` señaló la incompatibilidad preexistente de `@types/node` 18
con Vite 8; no informó conflictos de Recharts. Se conserva la configuración
de Node sin ampliar el alcance del cambio.

La comprobación temporal de navegador usa assets compilados y datos ficticios:
390/768/1280 px, claro/oscuro, correspondencia de cifras y porcentajes, pestañas
por teclado, paginación de 21 logros, reinicio al cambiar de año, enlaces de
descarga, apertura de importación y datos legados. Incluye estados con una sola
serie, todos los estados desconocidos y valores cero; sin desbordamientos
horizontales. Capturas y harness permanecen fuera del repositorio.


## PDF anual: resumen ejecutivo y narrativa visual — 2026-11-02

El PDF anual abre con logos proporcionales, identificación de federación/año,
cuatro indicadores y dos gráficos: dona del estado anual de atletas y barras
de oro/plata/bronce. Incluye cantidades, porcentajes y una lectura descriptiva
de los registros, sin inferir éxito ni tendencias. Los estados vacíos conservan
la distinción entre falta de información y cero, y los avisos de medallas
incompletas y total declarado separado de expedientes.

Desde la segunda página, se presentan atletas/categorías, logros y resultados
completos, indicadores federativos, presupuesto, datos legados y criterios de
lectura. Se eliminó la repetición del desglose de medallas en el detalle porque
ya aparece completo en la portada. Hay secciones numeradas, tablas compactas,
pies con año/federación/página y continuidad de relatos largos. NIO y USD siguen
separados; no cambian cálculos, permisos, filtros, rutas, nombre de descarga,
Excel, interfaz web ni otros PDF.

Los SVG se generan en PHP sin bibliotecas nuevas ni archivos persistidos por
el flujo de descarga. Se mantiene Dompdf y sus opciones de seguridad. Todos
los consumidores de la plantilla proporcionan los gráficos.

Validación: Pint pasó usando la excepción `safe.directory` limitada al comando,
necesaria por la propiedad Git del montaje Laradock. Pasaron 14 pruebas enfocadas
en gráficos/exportaciones/Excel; la suite final completa terminó con 446 pruebas
aprobadas y 6088 aserciones, más el fallo previo de logout que espera `/` aunque
el controlador redirige a `/login`. No se modificó autenticación. No se repitieron
lint/build porque este bloque no cambia frontend ni dependencias.

Se generaron cuatro PDFs con datos ficticios: normal (5 páginas), extenso (10),
sin historial (3) y un único estado al 100 % (5). Se revisaron visualmente todos
los folios rasterizados con `pdftoppm`, el formato A4 con `pdfinfo` y el contenido
con `pdftotext`. El extenso conserva los 26 logros, ocho resultados por evento y
65 fragmentos del relato largo. Se comprobaron numeración, límites del texto y
separación del pie, logos ausentes/único/doble, sin páginas vacías ni recortes.
Los datos, scripts y artefactos de revisión están en storage ignorado y no se
incluyen en Git.

### Cards de resumen uniformes — 2026-11-02

Se extrajo el patrón compacto de presupuesto a `SummaryCards`/`SummaryCard`,
basados en el Card local. Lo usan federaciones, atletas, actividades, asignaciones,
solicitudes e informe anual. Mantiene títulos, colores, valores, montos en ambas
monedas, comparaciones, avisos, nombres accesibles y el hook `activity-count`.
Cabecera mínima de 45px, cuerpo mínimo de 76px, cifra de 18px, icono de 28px y
padding horizontal de 16px. Subgrid alinea cabeceras/cuerpos por fila; los textos
largos pueden aumentar la altura sin recorte. Dos columnas hasta `xl`, luego
cuatro. Dashboard y cards de contenido conservan su presentación. Ningún resumen
modificado está dentro de los paneles capturados por Boneyard.

Validación: `pnpm lint` y `pnpm build` correctos en workspace Laradock.
Revisión React de tipado, composición y accesibilidad sin hallazgos.
Pruebas de navegador con assets productivos y datos ficticios: seis vistas,
36 combinaciones de viewport (375/768/1440px) y tema (claro/oscuro), columnas,
alineación, medidas mínimas, cifras de 18px, ceros y montos grandes; sin
desbordamiento ni errores JS. En escritorio todas las cards miden 121px;
en móvil crecen según el texto y mantienen la alineación de cada fila.
También pasaron los scripts existentes de listados de presupuesto (ambos tipos)
y federaciones, incluidos filtros, teclado, paginación y estados vacíos.
También pasó el script de atletas: resumen, filtros, paginación, teclado,
visibilidad por federación, estados vacíos y presentación responsive.
La conexión al navegador integrado falló por `sandboxCwd`; se usó Chrome con
Playwright ya instalado. Capturas y script temporal fuera del repositorio, en
`C:/Users/USUARIO/AppData/Local/Temp/ind-summary-cards` y `/tmp/ind-summary-review.cjs`.

`php artisan test` dentro de Laradock: 446 aprobadas y una falla ajena a este
ajuste visual. `AuthenticationTest > users can logout` espera redirección a `/`,
pero el controlador devuelve `/login`; no se modificó autenticación.

### Información secundaria en resumen de atletas — 2026-11-02

Las cards de atletas conservan el tamaño compartido y ahora incluyen texto
secundario de 12px: Total indica si hay búsqueda, federación o fechas aplicadas,
o si corresponde al registro autorizado. Activos, Inactivos y Élite muestran su
porcentaje sobre `athleteCounts.total`, con formato español y hasta un decimal.
Sin atletas muestran «Sin atletas para calcular». El filtro de estado y la
paginación no alteran el denominador ni el contexto de Total. No cambia backend.

El script del directorio añade comprobaciones de porcentajes enteros y
fraccionarios, denominador estable, contexto por cada filtro, total cero,
tipografía de 12px y alturas alineadas en 375/768/1440px y claro/oscuro.

Validación completada: `pnpm lint`, `pnpm build`, `node --check` y
`tests/Browser/athlete-directory.cjs` correctos. Las seis combinaciones de
viewport/tema conservan texto completo y alturas alineadas; en escritorio
la altura sigue siendo 121px. Se comprobaron 50 %, 3,8 %, total cero y contexto
con búsqueda, federación, fechas, estado y paginación. No se repitió la suite
PHP porque esta ampliación solo afecta presentación y pruebas de navegador.

## 2026-11-02 — Rediseño del expediente de atletas

Expediente reorganizado con badges compartidos, timeline vertical por año,
logros agrupados, barras apiladas de medallas manuales y distribución de estados
anuales. Documentos conservan su visibilidad autorizada. Se distinguen ceros,
valores desconocidos y sumas parciales; los resultados por evento quedan aparte.

Validación: dos pruebas de agregación pasan; `pnpm lint` y `pnpm build` pasan
dentro de Laradock. La suite Laravel completa obtiene 446 pruebas correctas y
un fallo ajeno a este cambio: `AuthenticationTest` espera redirección a `/` al
cerrar sesión, mientras el controlador existente redirige a `/login`. No se
modificaron archivos PHP ni se cambió ese comportamiento.

El harness del formulario existente pasa en escritorio claro y móvil oscuro.
El nuevo harness usa datos ficticios y la página real de Inertia para revisar
expediente con datos, vacío y con identificación a 390/768/1280 px en ambos temas.
No se crearon estados de carga artificiales ni nuevos skeletons.

Resultado del harness nuevo: pasa en los tres tamaños y ambos temas, sin
desbordamiento horizontal ni errores JavaScript. Se verificó el modal del timeline
en móvil: solo se ofrece editar el registro de la federación actual, se carga
el estado guardado y Escape cierra el diálogo. Capturas revisadas en escritorio
claro y móvil oscuro. El navegador integrado no pudo conectarse por un error
de sandboxCwd; la revisión se hizo con Chromium y los fixtures del proyecto,
sin acceder a la ficha autenticada del atleta 37.

## 2026-11-02 — Informe PDF del atleta

Resumen visual con logos institucionales, badges, cobertura, indicadores y gráficos
SVG embebidos. Incluye barras apiladas de medallas manuales y dona de registros
anuales; el detalle conserva años, federaciones anteriores, rankings textuales,
selecciones, resultados colectivos e individuales y documentos autorizados.
Se mantienen ceros y valores desconocidos, con notas para totales parciales.

Pruebas específicas cubren agregaciones, bloques de ocho años, valores nulos,
ceros, dona de un solo estado, SVG válido, escape HTML, resultados colectivos,
autorización y descargas. Se generaron PDFs ficticios vacíos, de un año y de
18 años con logros de varias páginas para revisión visual y extracción de texto.
Lint y build pasan. La suite completa tuvo 452 pruebas correctas y el único fallo
conocido de logout (espera `/`, recibe `/login`). Pint pasó sobre los cuatro
archivos PHP afectados: `--dirty` no estuvo disponible porque Pint no detecta Git
en el workspace del contenedor. No se modificó la configuración Git.

La validación específica final obtiene 20 pruebas correctas (226 aserciones).
Se revisaron las páginas de los PDFs ficticios y se extrajo el texto para
confirmar que el resumen queda en la primera página, el detalle comienza en la
segunda y los logros extensos conservan su final. Se revisaron ejemplos vacíos, de un año y de 18 años con texto extenso.
Los archivos de preview quedan en storage/app/athlete-pdf-preview, fuera de Git.

### Administración: indicadores, filtros y bloqueo de cuentas — 2026-11-02

Usuarios y Roles mantienen sus vistas separadas y sus filas/tarjetas actuales.
Se añadieron cuatro SummaryCards encima de los filtros en cada vista con el
mismo tamaño, tipografía, iconos y temas de Calendario y competencias. Usuarios:
total, habilitados, bloqueados y sin rol. Roles: total, con usuarios, sin usuarios
y permisos disponibles; este último indica que corresponde al catálogo completo.

Filtros explícitos Consultar/Limpiar: Usuarios por nombre/correo, estado, rol y
federación; Roles por nombre, permiso y asignación. Consultas y conteos en Laravel,
paginación de 15, filtros en URL, indicadores independientes de la página y
estados vacíos diferenciados. Se mantienen permisos de creación/edición.

Nuevo users.block, delegado inicialmente a Administrador mediante seeder
aditivo. Diálogo de bloqueo con motivo obligatorio, reactivación manual e
historial paginado con responsable/fecha, acceso restringido y reintento de
lectura. Transiciones repetidas no duplican historial; se impide autobloqueo y
bloqueo del último Administrador habilitado. Las comprobaciones concurrentes
se serializan bajo bloqueo del rol. blocked_at queda fuera de mass assignment.
Login excluye bloqueados; el middleware verifica sesiones existentes antes de
autorizar; se eliminan sesiones de base de datos y se rotan tokens de recordarme.

Aplicadas localmente la migración de bloqueo y UserBlockingPermissionSeeder,
sin reinstalar roles ni modificar otras asignaciones. No se añadieron paquetes,
no se bloquearon cuentas reales y no se crearon commits. Los fixtures de
navegador son ficticios y sus escrituras se interceptan. Las capturas están en
C:/Users/USUARIO/AppData/Local/Temp/ind-admin-management.

Validación: 21 pruebas de Administración, 249 aserciones, correctas. Incluyen
filtros combinados, conteos entre páginas, permisos, validación, transiciones,
auditoría paginada/aislada, sesiones, cookie antigua tras reactivar y seeder
aditivo repetible. Suite completa ejecutada antes de las dos últimas pruebas
adicionales: 463 aprobadas y el único fallo ya documentado de logout (espera /,
recibe /login); no se alteró ese contrato. Las pruebas usan SQLite y no simulan
peticiones simultáneas sobre PostgreSQL.

Pint, pnpm lint, pnpm build, node --check y git diff --check correctos. Pint
--dirty no detecta Git dentro del contenedor; se formatearon rutas explícitas.
Revisión React de tipado, composición, efectos/cancelación y accesibilidad.
Chrome con assets productivos validó 12 combinaciones de vista, viewport
375/768/1440 y tema claro/oscuro: cuatro indicadores, altura base 121px,
alineación, sin desbordamientos ni errores JS. También filtros, paginación,
estados vacíos, confirmación/error de bloqueo, reactivación, historial con
reintento, permisos y Escape. El navegador integrado falló por sandboxCwd en WSL.


### Semáforo y acciones compactas de usuarios — 2026-11-02

Habilitado utiliza Badge success (verde) y Bloqueado utiliza danger (rojo),
conservando texto y las etiquetas neutras de roles/permisos. Editar, Bloquear,
Reactivar e Historial usan iconos Lucide en botones cuadrados icon-sm de 28px,
con aria-label y tooltips Radix. El bloqueo propio permanece deshabilitado;
el contenedor permite consultar su explicación con teclado. Los diálogos de
confirmación conservan sus textos y las reglas de acceso no cambian.

Validación: pnpm lint y pnpm build correctos dentro de Laradock; node --check
y git diff --check correctos. La prueba existente admin-management.cjs valida
ambos estados en 375/768/1440px y claro/oscuro (12 combinaciones de usuarios),
además de las seis combinaciones de roles. Comprobó variantes del semáforo,
etiquetas de rol intactas, seis acciones cuadradas con iconos/nombres accesibles,
tooltips de edición, bloqueo/reactivación e historial, Tab/Enter/Escape y los
diálogos existentes. Pasaron filtros, paginación, permisos, bloqueo, reactivación,
validación e historial con reintento; sin desbordamientos ni errores JS.
Capturas ficticias en C:/Users/USUARIO/AppData/Local/Temp/ind-admin-management.
No se modificó backend ni se repitieron pruebas PHP en este ajuste visual.

## 2026-11-02 — Corrección del proxy del entorno compartido

El túnel Cloudflare estaba conectado, pero Nginx recibía las peticiones desde
172.19.0.1 mientras TRUSTED_PROXIES solo permitía 172.18.0.1. Laravel generaba
redirecciones y URLs de recursos HTTP en el acceso público HTTPS. Se actualizó
la configuración local y se limpió su caché desde Laradock, conservando el
hostname activo. La utilidad externa ~/.local/bin/ind-sports-preview ahora
obtiene los gateways de las redes de Nginx con Docker Inspect antes de iniciar
un túnel, en lugar de usar una dirección fija.

Validación mediante solicitudes al enlace público: redirección de competitions
a login por HTTPS, login y recursos compilados HTTP 200, cookies Secure y POST
de login vacío con CSRF válido que redirige por HTTPS. El acceso local .test
sigue devolviendo HTTP 200. No se probó autenticación con credenciales ni se
modificó código PHP o React para esta corrección.

## 2026-11-02 — Visibilidad de contraseña en login

El campo de contraseña incluye un botón de ojo para mostrar u ocultar el
valor, inicialmente oculto. Reutiliza Input, Button e iconos Lucide, conserva
el autocompletado y la validación, y ofrece etiquetas accesibles y teclado.

Validación: ESLint sin --fix y pnpm build correctos dentro de Laradock.
Verificación automatizada con Chrome en 375/1440px y claro/oscuro: clic,
Tab/Enter/Espacio, valor conservado, cero POST al alternar, sin desbordamientos
ni errores JavaScript. Pruebas AuthenticationTest dentro de Laradock: cuatro
correctas y un fallo preexistente de logout; la prueba espera / y el
controlador redirige a /login. No se modificó backend ni se crearon commits.

## 2026-11-02 — Fechas civiles y calendario institucional

Implementada la separación entre fechas `YYYY-MM-DD` sin hora e instantes UTC.
Se corrigieron los payloads del perfil y edición del atleta y las membresías,
la presentación web/PDF, los filtros por fecha de registro y las agrupaciones
mensuales del dashboard. Horas, edades, años operativos, límites de calendario
y traslados usan Nicaragua. La configuración global sigue en UTC.

La inspección de la configuración activa y del esquema PostgreSQL confirmó
`DATE` para nacimiento y timestamps sin zona para instantes. Se reprodujo el
fallo de serialización con datos ficticios en memoria. No se ha certificado la
exactitud histórica de cada registro ni se han reescrito datos, creado
migraciones, añadido dependencias o generado commits.

Validación en Laradock: 105 pruebas focalizadas aprobadas; suite completa con
484 aprobadas (6673 aserciones) y el fallo preexistente `AuthenticationTest: users can logout`
(espera `/`, el controlador ya redirige a `/login`). Pasaron `pnpm lint`,
`pnpm build`, Pint y `node --test tests/Frontend/display-date.test.mjs`, que
comprueba formatos en UTC, Managua, Los Ángeles y Tokio. Consultas PostgreSQL
de solo lectura confirmaron los límites mensuales con timestamps ficticios.
No se hizo una inspección visual en navegador. Pint requirió una excepción
`safe.directory` temporal para el proceso dentro del contenedor; no se cambió
la configuración Git global.


## 2026-11-03 — Gráficos compartidos y analítica financiera

Implementados contenedor, tooltip y leyenda locales siguiendo patrones Shadcn
Charts sobre Recharts 3, sin añadir paquetes. Inicio usa área lineal para altas
y barras horizontales para disciplinas. Finanzas incorpora áreas apiladas por
mes/estado, dona de conteos y ranking de federaciones en inicio, asignaciones
y solicitudes. Los permisos siguen siendo la fuente de verdad en Laravel.

Las agregaciones usan consultas autorizadas, sumas exactas en centavos, lotes
de 500 registros y relaciones precargadas. Se envían solo agregados, separados
por moneda y simulación. Los selectores analíticos inician en NIO y reales,
sin afectar tarjetas/listados existentes. Inicio cubre doce meses; los listados
respetan búsqueda, federación y fechas, y mantienen el estado solo para filas.
Las solicitudes agrupan created_at en Managua y heredan simulación del evento.
Se muestran estados actuales, sin deducir transiciones ni ejecución del gasto.

Los gráficos del atleta y el informe anual usan la misma base visual. Se
conservan fuentes, tablas, ceros, nulos y avisos de totales parciales. Sin cambios
de esquema, rutas, PDFs, dependencias, datos reales ni commits.

Validación: 28 pruebas focalizadas iniciales y 34 finales (981 aserciones),
más dos pruebas frontend de agregaciones deportivas. Suite completa: 491
aprobadas (6878 aserciones) y el fallo preexistente de logout, que espera /
mientras el controlador redirige a /login. ESLint sin --fix, TypeScript, build
y Pint correctos. Pint --dirty no detecta Git en Laradock; se ejecutaron rutas
explícitas.

Chromium verificó inicio, ambos listados financieros, perfil del atleta e informe
anual con datos ficticios en 375/768/1440 px y ambos temas, sin desbordamientos
ni errores JS. Incluye selectores NIO/USD y reales/simuladas, tooltips con teclado,
filtros/paginación, vacíos, cero y desconocidos, y dona de un solo estado. Los
harness de inicio/finanzas usan assets productivos con props Inertia interceptadas;
el perfil y los gráficos anuales usan fixtures Vite. El navegador integrado
falló por sandboxCwd; se usó Chromium disponible y se detuvo Vite al terminar.
Capturas fuera de Git: /tmp/ind-dashboard, /tmp/ind-budget-listings,
/tmp/ind-athlete-profile y /tmp/ind-annual-charts.


## Formato de solvencia para firma — 2026-11-13

PDF e impresión de asignaciones comparten un formato A4 vertical de una hoja,
con datos bancarios, período rendido y espacios para tres firmas y analista.
Se identifica como pendiente de validación manual: aceptar registra recepción,
no certifica solvencia. Concepto y observaciones se resumen a 300 caracteres
con aviso; el texto íntegro, historial, consumo y saldo permanecen en pantalla.
Los botones distinguen PDF (rojo e icono de Reportes), impresión (borde)
y cancelación (destructivo con confirmación). No cambian permisos ni rutas.

Validación: 16 pruebas de asignaciones pasan (236 aserciones), incluida una
página con nombres/textos largos en NIO/USD y los tres estados. Pint sobre el
archivo PHP modificado, lint y build pasan. La suite general registra 496 pruebas
correctas y un fallo ajeno en AuthenticationTest: logout espera `/` y devuelve
`/login`. El navegador integrado no pudo iniciar por un error sandboxCwd;
queda pendiente la inspección visual móvil/escritorio y modo oscuro.
