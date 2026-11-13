# Decision Log

This file records architectural decisions that affect future agents. Do not use it for trivial implementation notes.

## ADR-0001 - Use a Laravel monolith with Inertia React

Decision: Build the application as a Laravel monolith with React and TypeScript rendered through Inertia.

Reason: The system needs secure server-side authorization, Laravel validation, session authentication, and a cohesive institutional workflow without the complexity of a separate SPA/backend split.

Alternatives considered: Separate React SPA with REST API; API-only Laravel backend. These were rejected because `SKILL.md` explicitly requires React to live inside Laravel and communicate through Inertia.

Consequences: Laravel routes remain the navigation contract. React Router must not become the primary router. Frontend work must respect Laravel/Inertia structure.

## ADR-0002 - Use Wayfinder for route references

Decision: Use Wayfinder-generated route/action helpers in React wherever available.

Reason: Typed route helpers reduce stringly typed URLs, improve refactor safety, and match the project specification.

Alternatives considered: Manually written URL strings in React; custom route helper wrappers. These increase drift from Laravel routes and are not needed at the foundation stage.

Consequences: Feature agents must generate or update Wayfinder artifacts when adding routes and avoid hard-coded URLs when helpers exist.

## ADR-0003 - Use server-side authorization as the source of truth

Decision: Enforce authorization in Laravel using policies, permissions, and request validation, with React checks used only for UX.

Reason: The system manages personal and institutional data, so hidden buttons cannot be treated as security.

Alternatives considered: Frontend-only permission checks; direct role checks scattered through controllers and components. These were rejected because they are fragile and violate the project security requirements.

Consequences: CRUD modules must include policies and authorization tests. UI can hide actions, but backend must still reject unauthorized requests.

## ADR-0004 - Avoid physical multi-tenancy for the first stage

Decision: Use one application and one database with multiple federations, protected by authorization and filtering.

Reason: `SKILL.md` explicitly says not to implement physical multi-tenancy yet. The Wednesday milestone needs a stable demo, not tenancy infrastructure.

Alternatives considered: Separate databases per federation; tenancy packages. These add operational complexity before institutional rules are validated.

Consequences: Federation-aware access must be modeled in policies/scopes. Future tenancy changes remain possible but are intentionally deferred.

## ADR-0005 - Use Boneyard for complex skeleton loading states

Decision: Integrate Boneyard through Vite and generate complex skeletons from real UI.

Reason: The specification requires Boneyard to prevent hand-maintained skeleton layouts from drifting away from the real interface.

Alternatives considered: Hand-built Tailwind pulse skeletons everywhere; shadcn/ui Skeleton for all states. These remain acceptable only for minimal static placeholders where Boneyard does not add value.

Consequences: Generated bones live in `resources/js/bones` and must not be manually edited. Authenticated capture must not weaken production security.

## ADR-0006 - Delay domain CRUD until the application shell is stable

Decision: Do not start federation or athlete CRUD until Laravel, Inertia, TypeScript, Wayfinder, dashboard shell, authorization foundation, and Boneyard integration are in place.

Reason: Multiple agents will work on this repository. A stable foundation prevents conflicting patterns across modules.

Alternatives considered: Building federation CRUD immediately. This may feel faster but risks establishing patterns before routing, layout, authorization, and loading state conventions are settled.

Consequences: Phase 0 and Phase 1 are prerequisites for feature work. Federation becomes the first reference module only after the base architecture is working.

## ADR-0007 - Treat current environment limitations as blockers, not project design choices

Decision: Record missing Docker, missing pnpm, and unavailable local database ports as environment blockers.

Reason: Project rules require PHP and Composer commands to run inside the Laradock workspace container. The current shell cannot access Docker, so installing Laravel from the host would violate repository instructions.

Alternatives considered: Run PHP/Composer directly on the host or hand-create Laravel files. Both were rejected because they would produce an unreliable foundation and conflict with the documented workflow.

Consequences: Bootstrap must resume after Docker/Laradock access is restored and pnpm is enabled. Documentation can proceed now.

## ADR-0008 - Use Breeze as the initial Inertia auth starter

Decision: Use Laravel Breeze's React, TypeScript, dark mode, ESLint, and Pest scaffold as the initial authentication and Inertia foundation.

Reason: The fresh Laravel 13 skeleton did not include a built-in starter-kit installer command. Breeze provides an official Laravel auth starter that creates the required Inertia request lifecycle, React pages, auth controllers, and Pest tests.

Alternatives considered: Hand-building auth and Inertia from scratch; using a separate React application; waiting for a different starter installer. Hand-building would slow the Wednesday milestone, a separate app violates the specification, and the available Laravel skeleton did not expose another starter command.

Consequences: Breeze's generated frontend needed alignment with the project stack: React 19, Tailwind CSS 4, Vite 8, pnpm, and Wayfinder. Future dashboard work should adapt or replace the starter UI with the shadcn dashboard shell.

## ADR-0009 - Prefer PostgreSQL for local application configuration

Decision: Configure `.env.example` for Laradock PostgreSQL using the local `postgres` service defaults.

Reason: `SKILL.md` prefers PostgreSQL, and Laradock PostgreSQL is available and accepting connections.

Alternatives considered: Keep Laravel's SQLite default. SQLite remains useful for tests through `phpunit.xml`, but it is not the target local application database.

Consequences: Developers should run the application against PostgreSQL in Laradock. Pest remains configured for in-memory SQLite until tests require database-specific behavior.

## ADR-0010 - Adapt Shadcn Dashboard through local shadcn/ui primitives

Decision: Build the application shell from locally generated shadcn/ui primitives and use the Shadcn Dashboard project as a visual reference only.

Reason: The reference project provides the desired sidebar, header, authentication, dashboard, theme, and responsive patterns, but its React Router and standalone API architecture conflict with the Laravel/Inertia requirements.

Alternatives considered: Copy the reference repository into the project; run it as a separate frontend; keep the Breeze starter interface. The first two violate the monolith routing architecture, while the Breeze interface does not satisfy the selected visual direction.

Consequences: Navigation uses Inertia and Wayfinder helpers. Shared primitives live in `resources/js/components/ui`, application components live in `resources/js/components/app`, and layouts live in `resources/js/layouts`. New modules must extend this shell instead of introducing another dashboard framework.

## ADR-0011 - Manage application roles with Spatie permissions

Decision: Use Spatie Laravel Permission for application roles and capabilities, beginning with temporary development roles and the `roles.manage` permission.

Reason: Role changes are security-sensitive and must be authorized by Laravel. A named permission provides a stable capability check while role names continue to evolve with the domain.

Alternatives considered: Trusting a disabled frontend selector; checking hard-coded administrator role names in controllers; storing one role string directly on the user. These approaches either fail to enforce authorization or couple behavior to temporary labels.

Consequences: The account form may expose role selection only when the current user has `roles.manage`, and the profile controller must independently enforce the same permission. Future role management screens should grant capabilities through Spatie permissions instead of scattering role-name comparisons through the application.

## ADR-0012 - Model user federation membership as many-to-many

Decision: Associate users and federations through a many-to-many relationship, with catalog visibility and assignment controlled by separate `federations.view` and `federations.assign` permissions.

Reason: A boolean membership flag cannot identify an organization and cannot represent users who work across multiple federations. Separate permissions also prevent the frontend from receiving federation data that the current user may not inspect.

Alternatives considered: Keep `belongs_to_federation`; store one `federation_id` on the user; send all federations and only disable the control. These options lose assignment detail, unnecessarily restrict valid administrative users, or expose protected catalog data.

Consequences: Administrator account settings use a multi-select backed by the `federation_user` pivot table. The federation directory is protected server-side, and non-administrators receive neither the directory nor its assignment options.

## ADR-0013 - Store federation media through a configurable Laravel disk

Decision: Store federation logos and cover images with Laravel Storage using the disk selected by `FEDERATION_MEDIA_DISK`, defaulting to the public local disk.

Reason: The current environment needs immediately usable local uploads, while the deployment can later move the same paths and controller behavior to Laravel's S3 disk without changing federation records or frontend contracts.

Alternatives considered: Save files directly under `public`; hard-code the public disk; store image binaries in PostgreSQL. These options couple media to one host, complicate S3 migration, or burden the application database.

Consequences: Local development requires `php artisan storage:link`. Uploads are validated and previous files are deleted when replaced. A future S3 migration changes environment and disk credentials rather than application URLs or domain models.

## ADR-0014 - Load active federation athletes incrementally

Decision: Render the first active-athlete page with Inertia and request subsequent pages from an authenticated, permission-protected JSON endpoint when an `IntersectionObserver` approaches the list boundary.

Reason: Federation profiles may contain many athletes, so rendering the entire roster would increase payload and browser work. The first page remains server-rendered with the profile while later pages load only when needed.

Alternatives considered: Return every athlete in the profile payload; add a manual page control; use a separate frontend router. The first does not scale, the second does not meet the requested infinite-scroll behavior, and the third conflicts with the Laravel/Inertia architecture.

Consequences: Only athletes with active status are returned, each request still passes Laravel authorization, and the interface exposes loading, completion, and retry states.

## ADR-0015 - Preserve interview uncertainty and annual sports history

Decision: Implement legible interview-backed federation/athlete data as nullable
fields and annual reports/performance records, while documenting unresolved
terms and rules separately. Keep rankings and reported budget as descriptive
text until units/scales/currency are confirmed. A year groups federation
statistics as a technical period marker, without asserting an institutional
annual reporting obligation for every metric.

Reason: The interviews explicitly mention unknown or incompletely defined
information. Required fields, medical data, automatic verification and inferred
financial rules would manufacture requirements. Annual athlete updates must
preserve previous years rather than overwrite all performance information.

Consequences: New fields and attachments are optional; unknown booleans/counts
remain null. A populated sports report requires a year. Existing general fields
retain their existing requirements. Federation-reported athlete totals remain
distinct from database roster totals. Historical records can be consulted and
edited; timestamps/recording users provide basic provenance, not immutable full
audit history. See `docs/REQUIREMENTS_INTERVIEWS.md` for source traceability.

## ADR-0016 - Keep institutional attachments private

Decision: Use a shared document model/service for federation legal/admin files
and athlete identity/endorsement files on the private Laravel local disk.
Downloads require module update permission, authentication and exact ownership.
Keep public branding media on its existing configurable disk.

Reason: Reusing public media URLs for identity and institutional documents would
expose files outside the edit authorization boundary. A common service handles
the repeated upload/replacement transaction and cleans staged files on failure.

Consequences: One current attachment per owner/type, optional PDF/JPG/PNG/WEBP
with provisional MIME/extension/10 MB validation, no public attachment URLs,
no official validity status implied by uploading, and no irreversible record
removal feature. Prior files are removed after successful replacement. Create
and edit use multipart POST plus method override, preserving Inertia/Wayfinder.
The requested Cover Image visual pattern is adapted with local components and
CSS, without importing the template's routing or upload libraries.

## ADR 17 - Register calendar evidence without inventing approval rules

Status: accepted for data registration; institutional approval workflow pending.

The third interview supports dated competition planning, annual updates and
monthly management, reported results, audience and payment evidence. It does
not define approval accounts, intermediate states, publication behavior,
monetary units or effectiveness formulas.

Store Competition independently of existing generic FederationActivity. Use
overlapping reported types and nullable execution fields; store financial
values as reported text, retaining units instead of assuming a currency.
Reuse private attachments and the shared upload cards. Global technical
permissions follow the current administrable catalog. Do not represent a
technical save as institutional authorization. Confirmation of RF-C03 is
required before implementing that workflow. Year/month/federation consultation
and minimum identifying fields are technical UI/model decisions.

## ADR-0018 - Save athlete achievements independently in editing

Date: September 30, 2026. Source: explicit user request for a modal, reliable
saving and visible annual history only when editing an existing athlete.

Decision: Add dedicated scoped POST/PATCH routes, an independent modal form and
an immediately refreshed history before the general athlete form. Each entry
has its own ID; adding preserves previous achievements even in the same year.
Creation omits these controls. Federation annual report uniqueness is unchanged.

Consequences: Existing records remain intact. The migration replaces athlete/year
uniqueness with an index; rollback aborts if repeated years would cause loss.
Rankings remain optional text; an entry requires a year and at least one reported
achievement/ranking. Main athlete drafts survive modal submission and are not
persisted by it. This refines ADR-0015 and does not invent interview requirements.


## ADR-0019 — Consolidate annual reports from sports history

Date: October 3, 2026. Source: explicit goal objective and supplied financial
solvency photograph. This supersedes the previous manual annual-form approach
and the earlier exclusion of Excel and budget implementation from this phase.

Reuse AthletePerformance for multiple individual achievements/results, adding
federation, category and structured medal counts. AthleteSeason captures one
athlete/federation/year state; SportsCategory supplies relational selections.
Historical XLSX imports populate these same entities only after row validation,
preview and explicit transactional confirmation. Stable references and scoped
athlete IDs/external keys prevent duplicate or ambiguous inserts. Do not infer
past state from today's profile or convert legacy textual totals into facts.

BudgetAllocation is an independent audited movement: pending -> accepted by
an authorized destination federation user, or cancelled by authorized IND.
Database notifications and separate reception/global permissions isolate the
flow. Sum only accepted NIO movements for the allocation year in exact cents.
Keep responsible names from the document as recorded metadata; do not fabricate
signatures or claim institutional solvency approval. Rejection remains deferred.

Consequence: annual reporting becomes a read view. Legacy manual reports are
preserved, categories are selectable, and unknown historical values remain
explicit. Current national event totals use the existing calendar; international
classification and current national-team counts remain unknown when no source
exists. Historic indicators can be imported without duplicating athlete totals.


## ADR-0020 — Federation accounts and preserved movement destinations

Date: October 4, 2026. Source: user's explicit bank multiselect, multiple federation
accounts and Publish Date reference request.

Keep the verified SIBOIF bank catalog in config/banks.php; persist federation bank
keys and relational accounts, retaining zero prefixes. A federation selects many
banks; a single allocation selects one active destination account in NIO. Settings
require federation update permission and membership or IND budget visibility.
Archive removed accounts; preserve the destination snapshot on every allocation.
Reject arbitrary bank/account text in new movements and recheck ownership under
transaction locks. Existing movement text stays readable without fabricating
verified accounts. This is account configuration, not bank API ownership checking.

Locale and fallback es cover validation globally; native browser constraints do
not replace Laravel's Spanish messages. Date-only strings use a localized
Calendar/Popover adapted from the requested dashboard reference. No new router,
external bank connection or signature workflow is introduced.


## ADR — Perfiles operativos y aislamiento por federación — 2026-10-04

La solicitud de usuarios por caso de uso sustituye la decisión previa de sembrar únicamente Administrador. Las entrevistas respaldan áreas de Planificación, Codirección y administrativa/financiera; no identifican dos cargos federativos. Se configuran Encargado y Moderador como nombres provisionales indicados por el usuario, distinguiendo mantenimiento deportivo de gestión bancaria y recepción de fondos. La autorización combina permisos de acción con membresía o alcance institucional; no compara nombres de roles. Codirección conserva consulta mientras se valida el flujo de aprobación. Las cuentas demo se limitan a local/testing y los seeders incrementales preservan cuentas y permisos editados. Véase [ROLES_Y_USUARIOS.md](ROLES_Y_USUARIOS.md).


## ADR — Cuentas USD y montos numéricos — 2026-10-04

La revisión del usuario detectó que una cuenta USD configurada estaba excluida del formulario porque solo se cargaban cuentas NIO. Se amplía la selección a NIO/USD y se deriva la moneda de la cuenta, evitando registrar una asignación USD como C$. Se separan los acumulados del informe anual por moneda, sin tipo de cambio implícito. Esta decisión sustituye la restricción NIO de la decisión bancaria anterior. Por solicitud del usuario, monto ejecutado y pago de árbitros dejan de admitir texto en nuevas escrituras; se mantiene el almacenamiento anterior para conservar datos existentes.
## Acceso directo a la federación propia — 2026-10-04

Se evita el listado intermedio para perfiles federativos con una única asignación: Laravel redirige el índice a su ficha y el sidebar ofrece «Mi federación». La identidad lateral conserva el logo del IND. Usuarios institucionales y quienes tienen varias asignaciones mantienen el listado. Se agrupan las acciones existentes en un menú de tres puntos junto a las redes sociales, manteniendo autorización y enlaces Wayfinder. No se elimina ningún módulo ni se amplía el acceso a información.
## PDF e impresión presupuestaria — 2026-10-04

Se incorpora [Dompdf](https://github.com/dompdf/dompdf) para una descarga PDF directa desde Laravel, pues no existía un generador PDF instalado. Una plantilla Blade compartida mantiene el contenido consistente con la vista imprimible, usando CSS compatible con papel A4. Las exportaciones conservan el mismo alcance y autorización que la consulta, sin nuevo permiso ni cambios de estado. Los enlaces del detalle usan Wayfinder; las marcas de tiempo del documento indican su zona horaria.
## Exportar el mismo consolidado que se consulta — 2026-10-04

Excel y PDF del informe anual reutilizan el servicio de consolidación y exportan todas las filas del año, independientemente de la paginación visual. Se mantienen los datos desconocidos y los presupuestos NIO/USD separados, con datos legados diferenciados del cálculo. Se reutilizan PhpSpreadsheet y Dompdf ya instalados. El registro PDF del atleta reutiliza el contenido autorizado de su ficha. No se crean permisos adicionales para descargar: se conserva el permiso de consulta y las restricciones de identificación existentes.

## ADR — Nóminas de eventos y premios estructurados — 2026-10-08

Una selección permanente no representa una participación histórica. Se separan
membresías y convocatorias, y se conserva la nómina de cada participación. Se
admiten equipos de evento sin selección y federaciones con pruebas individuales
y colectivas. Los resultados registran fases e intentos; los rivales externos
son texto, sin padrón ni gestor de llaves. Las medallas finales se cuentan por
participación/beneficiario, con reconocimiento individual opcional dentro de un
equipo. Los resultados nuevos se consultan directamente desde evento, expediente
e informe anual. Las declaraciones incompletas siguen como historial de 2026;
la conciliación explícita excluye un legado del doble conteo.

## ADR — Importación privada reproducible de 2026 — 2026-10-08

Se versionan importador, seeder y pruebas ficticias; documentos y JSON reales
permanecen fuera de Git. El seeder es explícito y no pertenece al sembrado demo.
La procedencia conserva edades declaradas y discrepancias sin corregir cédulas
ni inferir fechas, alto rendimiento o modalidades. Se conservan totales declarados
separados de expedientes. Las coincidencias ambiguas requieren conciliación;
repetir una fuente conocida omite su registro y preserva cambios manuales.
Copa Kime contiene únicamente nueve conceptos ejecutados, NIO 92.300; cálculos
auxiliares y costos de medallas no se convierten en gasto adicional o logros.

## ADR — Autorización de gastos y calendario exportable — 2026-10-08

Consulta y gestión de gastos son permisos independientes de editar actividades.
Administrador, Encargado y Finanzas gestionan dentro de su ámbito; Planificación
y Codirección también consultan. Los campos monetarios legados y anexos aplican
la misma restricción. Se agrupan importes por naturaleza/moneda, sin conversión
implícita ni suma a asignaciones IND. Los reportes comparten logos proporcionales,
filtrado por intersección y tratamiento de fechas desconocidas.

## Categorías controladas de actividades — 2026-10-08

Por solicitud del usuario, las categorías generales dejan de editarse como texto
libre y pasan a selección múltiple de registros federativos. No se infieren enlaces
desde títulos importados; el texto legado se conserva como referencia. El
organizador vacío utiliza las siglas federativas, sin sustituir un nombre indicado.

## Demostración con atletas existentes — 2026-10-08

El usuario eligió los atletas existentes de FEDELEPNI para revisar un evento
finalizado. Se crea un evento separado identificado DEMOSTRACIÓN, con observaciones
simuladas en cada resultado y gasto. Las medallas finales de arranque, envión y
total son premios distintos; los intentos intermedios no aportan medallas. El total
suma únicamente las mejores marcas válidas. La demostración aparece en los
expedientes e informe anual de 2026 mediante las consultas existentes, sin copiar
resultados al historial legado ni alterar expedientes o membresías. Mientras
permanezca cargada contribuye a los consolidados locales, según el plan aprobado.

## ADR: inscripción conjunta y consultas progresivas de competiciones

**Decisión:** combinar convocatoria y asignación de pruebas en un solo lote,
con tarjetas paginadas en servidor y selección explícita de los visibles. La
categoría agrupa y sugiere pruebas; no introduce una regla de elegibilidad. Una
selección permanente no se convierte implícitamente en equipo de evento.

**Motivo:** cinco atletas inscritos en tres modalidades exigían cinco guardados
de convocatoria y quince de participación, con repetición de selección y largos
formularios en la ficha. El flujo conjunto reduce este caso a un guardado y cuatro
asignaciones por categoría, preservando excepciones por atleta. Las fases dejan de
cargarse hasta que se solicite una participación concreta.

**Consecuencias:** se conservan rutas/relaciones y no se migran datos. El evento
actúa como punto de bloqueo compartido con las operaciones individuales. La
revalidación transaccional evita que cambios concurrentes de estado o nómina
invaliden lo comprobado antes de adquirir el bloqueo. Se audita la huella y un UUID
por envío para resolver doble envío sin duplicar la operación. El catálogo y las
exportaciones no dependen del estado del paginador de la interfaz.

## 2026-10-08 — Categoría base, tipos históricos y ficha con pestañas

**Decisión:** introducir una categoría base y conservar `SportsCategory` como tipo,
con sus identificadores y claves de importación. La categoría central administra
nombre y disciplina; el tipo almacena sexo, rama, etiqueta y edades opcionales.
Atletas, selección nacional y catálogos son paneles de la misma ficha federativa,
con la pestaña en la URL y redirección de los enlaces históricos.

**Motivo:** separar categorías como `53 kg` de sus tipos evita catálogos duplicados
por sexo y concentra mantenimiento, sin reescribir expedientes y resultados.
Retener los IDs protege nóminas históricas, medallas y exportaciones. La cabecera
compartida conserva el contexto institucional mientras cambia el contenido.

**Consecuencias:** las coincidencias inequívocas se concilian al migrar; Sub 17 y
Juvenil conservan etiquetas sin límites de edad inventados, y nombres numéricos
ambiguos siguen pendientes. Se desactivan catálogos utilizados, sin borrarlos;
se conservan referencias antiguas al editar, pero no se asignan a registros nuevos.
Los importadores resuelven claves originales y luego tipos equivalentes del
catálogo; una coincidencia ambigua requiere conciliación. Un modal compartido
mantiene acciones fuera del desplazamiento y asocia cada botón a su formulario.

## 2026-10-08 — Incorporación múltiple a grupos nacionales

**Decisión:** añadir una operación específica de lote para membresías, compatible
con la edición individual, con selección explícita de atletas y límite de 100.
El grupo es el punto de bloqueo compartido con la incorporación individual.

**Motivo:** reducir guardados repetidos y evitar que los resúmenes de selección
reemplacen tarjetas o desplacen filtros al elegir personas.

**Consecuencias:** lote atómico con validación de ámbito antes y bajo bloqueo;
las membresías abiertas se omiten, las cerradas se conservan y no se sobrescriben
cambios manuales. Las tarjetas mantienen alturas y espacios de datos faltantes;
el resumen se limita a cantidad y no presenta nombres seleccionados.

## Shared checkbox design reference (2026-10-08)

Decision: Consult the Shadcn Dashboard component library before adding UI, adapt the local Radix primitives, and use one standard 16 px checkbox across forms and multi-select options. Preserve native Radix menu checkbox semantics.

Reason: The previous shared checkbox used selectors for another primitive library, while sports forms used browser-native controls. Correct `data-state` selectors and shared theme tokens prevent inconsistent states without adding dependencies or changing business rules.

## 2026-10-08 — Financiación mediante cargos y reversiones

**Decisión:** vincular cada gasto ejecutado con una asignación aceptada concreta
y mantener movimientos financieros inmutables, separados del importe original
y de las rendiciones antiguas. Registrar correcciones mediante reversión y cargo;
anular sin borrar y exigir motivo en registros existentes.

**Motivo:** evitar descontar dos veces la ejecución, conservar auditoría y permitir
financiar actividades con asignaciones de cualquier año sin mezclar monedas o
federaciones. Los presupuestados no reservan saldo.

**Consecuencias:** la falta de fondos produce gastos pendientes, no sobregiros;
se bloquean asignaciones durante la operación y no se cancelan con consumo neto.
La clave de solicitud hace idempotentes los lotes y la versión detecta conflictos
de edición. Los datos simulados tienen indicadores explícitos y no financian
actividades reales. El saldo mostrado corresponde a cargos netos y no a
`rendered_amount`. No se modifica ni vincula automáticamente el gasto histórico.

## 2026-10-08 — Pestañas de presupuesto y opcionalidad explícita

**Decisión:** conservar Documento como entrada a la asignación y separar
Historial y Desglose, manteniendo acciones y saldos visibles. El desglose usa
referencias actuales; el historial financiero conserva instantáneas anteriores.

**Motivo:** reducir la longitud de la ficha y evitar confundir gastos actuales
con cargos o reversiones que explican su financiación.

**Consecuencias:** pestaña persistente en URL y paginaciones independientes,
con permisos financieros aplicados al contenido recibido. Las etiquetas
opcionales se declaran según backend mediante una utilidad compartida; permitir
una opción vacía no determina el texto de filtros. Las validaciones y los
cálculos financieros no cambian.

### Puntaje derivado de logros existentes (2026-10-09)

Decisión: mantener reglas institucionales fijas en código y calcular el puntaje
al consultar. Se añade solamente alcance nullable al historial; el resto usa
resultados deportivos y datos de edad existentes. No se introduce un módulo de
configuración, publicación, ajustes o evaluaciones persistidas.

Se distingue el alcance del evento, reduce el aporte por antigüedad y aplica
un descuento leve por edad. Élite exige 100 puntos y un podio nacional o
internacional reciente con edad conocida. Las categorías juveniles son válidas.
La clasificación es operativa; no acredita equivalencia científica entre
federaciones. Los estados declarados se conservan independientes.

Consecuencia: las tarjetas reflejan correcciones y paso del tiempo al recargar;
los históricos sin alcance requieren completarlo. Los totales anuales mixtos
se separan manualmente. El doble conteo solo puede resolverse mediante vínculos
explícitos existentes, sin interpretar narraciones. [Reglas](ATHLETE_POINTS.md).

## ADR: disponibilidad técnica y estados reutilizables — 2026-10-11

**Decisión:** controlar funcionalidades por configuración Laravel, con estados
`available`, `maintenance` y `disabled`; comprobar autorización antes de
disponibilidad. El módulo padre prevalece sobre los bloques. Sin panel, tablas
ni excepciones automáticas para administradores.

**Motivo:** permitir cerrar una sección sin interrumpir las demás y bloquear
también escrituras/descargas. Los permisos siguen siendo la fuente de acceso.

**Consecuencias:** actualizar la caché de configuración al cambiar estados. El
mantenimiento global sigue `artisan down/up` con vista Blade sin base de datos.
La desconexión preserva formularios en memoria con un modal Radix; no agrega
service worker, persistencia offline ni reenvío de operaciones. Véase
[STATUS_PAGES.md](STATUS_PAGES.md).

## ADR: una fecha y datos derivados en actividades — 2026-10-15

**Decisión:** simplificar creación y edición a una fecha obligatoria y derivar
su año, fin y precisión en Laravel. El organizador corresponde a las siglas de
la federación seleccionada y no es editable. Alcance obligatorio solo para el
tipo Nacional y motivo obligatorio solo para Cancelado.

**Motivo:** aplicar el feedback del calendario y evitar campos duplicados o
propios de convocatoria, resultados y gastos. Cambiar fecha u otro estado no
requiere motivo; el historial conserva los valores previos.

**Consecuencias:** se rechazan escrituras de público asistente, resultados
informados, montos informados y cantidades previstas desde este formulario.
Los datos históricos se conservan. Los rangos de prueba se convierten a una
fecha al guardar y las actividades sin fecha deben completarla al editarse.
Importación y reportes conservan sus contratos existentes. No hay borrado
masivo, nuevas dependencias ni cambios en autorización.

## ADR: adjuntos independientes desde Documentos — 2026-10-15

**Decisión:** cargar documentos de actividades desde su pestaña Documentos,
sin categorías y un archivo por envío. Cada carga agrega un registro nuevo,
incluso si el nombre coincide con otro. PDF, JPG, PNG y WEBP hasta 10 MB.

**Motivo:** evitar duplicar la gestión documental en el formulario principal y
permitir adjuntos generales, conservando el cargador visual existente.

**Consecuencias:** `sports_documents.type` admite nulos y mantiene el índice
único previo; los tipos clasificados de otros módulos siguen siendo únicos.
No se borran ni reclasifican archivos anteriores. No se añaden eliminación ni
reemplazo. Se conservan permisos y descargas privadas; la carga deja auditoría
sin exponer rutas de almacenamiento ni nombres a usuarios sin acceso documental.

## ADR: pestaña de actividad como estado navegable — 2026-10-15

**Decisión:** representar la pestaña de la ficha de actividad mediante `tab` en
la URL, validada por Laravel y los permisos de consulta. Reutilizar la navegación
Inertia GET de Asignaciones, conservando estado y scroll.

**Motivo:** restaurar la sección al recargar, compartir enlaces o usar el
historial del navegador, y mantener el contexto tras guardar.

**Consecuencias:** pestañas inexistentes o restringidas muestran Información
general. La carga de documentos vuelve explícitamente a `tab=documents`; los
retornos con `back()` mantienen la URL de origen. No se amplían permisos ni se
introduce persistencia local adicional.


## ADR - Skeletons generados para las pestañas de actividades (2026-10-16)

Decisión: aplicar Boneyard 1.10 a los cinco paneles de la ficha, con capturas
responsivas autenticadas por CDP y fixtures exclusivamente en el capturador.
Se conserva Laravel/Inertia y sus permisos. El plugin Vite requiere un CDP
explícito; la generación repetible usa la CLI oficial con adaptaciones de
captura para paneles ocultos y recursos locales. Los archivos generados no se
mantienen manualmente.

Motivo: evitar una segunda interfaz que diverja del panel real y cubrir tanto
la navegación GET como su primera consulta de datos. La altura anterior se
reserva solo durante la transición; las consultas posteriores conservan filas.
Los formularios pendientes mantienen su estado y sus indicadores de envío.

Alternativas descartadas: skeletons dibujados a mano para cada panel, rutas
públicas de captura y esperas artificiales en la aplicación.


## 2026-10-16 — Unificar alcance y tipo de competencia

Decisión: retirar Alcance territorial del formulario y sumar sus opciones al
catálogo compartido de tipos, manteniendo un único Nacional. Eliminar su
obligatoriedad y visibilidad condicionadas a ese checkbox. `types` es la entrada
editable; `scope` permanece como proyección calculada para consumidores legados,
con las reglas documentadas en ARCHITECTURE.md. Los alcances históricos aparecen
como tipos seleccionados y no se borran de forma general.

Motivo: simplificar la planificación y conservar importaciones, exportaciones,
auditoría y puntajes sin cambios de esquema ni nueva selección obligatoria.
Esta decisión sustituye la regla anterior de alcance obligatorio para Nacional.

## 2026-10-18 — Centralizar calendarios y períodos

Decisión: extender el `Calendar` existente con opciones combinables de las
referencias Calendar-01/05/06/09/10 de Shadcn Dashboard. Mes/año y flechas a la
derecha son el valor predeterminado; fines de semana siguen habilitados salvo
configuración explícita. Mantener react-day-picker, Radix y los tokens del tema,
sin dependencias nuevas ni cinco implementaciones separadas.

La edición de membresías usa un selector de período con extremos independientes
para conservar ingreso o salida desconocidos. El alta mantiene solo ingreso.
Los filtros anuales conservan su cuadrícula y límites con la misma cabecera.
No cambian esquema, formatos de envío ni reglas del servidor.

Motivo: mantener diseño y accesibilidad desde una base común y conservar la
semántica de los registros existentes. Los rangos se eligen manualmente, sin
atajos temporales. Las cinco configuraciones se documentan en ARCHITECTURE.md.

## 2026-10-18 — Acotar fechas y años según su uso

Decisión: sustituir los límites generales 1900–2100 por ventanas móviles
calculadas en Laravel y compartidas con React. Historial, membresías, informes,
logros, estados y presupuesto admiten desde enero del año actual menos diez
hasta diciembre del actual. Competencias y sus consultas/exportaciones admiten
además dos años futuros completos. Nacimiento admite desde enero del año actual
menos ochenta hasta hoy. La definición de cada perfil reside en DateLimits.

La política abarca los campos numéricos de año y las importaciones, manteniendo
las restricciones adicionales que ya tenían las cargas documentales e históricas.
Los datos antiguos se conservan y pueden guardarse sin cambios de fecha/año;
solo el valor original comprobado en el servidor recibe esta excepción. Los
selectores no amplían sus opciones para incluir valores antiguos.

Motivo: ofrecer períodos útiles y consistentes, evitar planificación remota y
conservar los expedientes existentes. Se sustituyen los límites descritos en las
decisiones anteriores sobre filtros anuales y calendarios; se conserva su diseño
compartido, los contratos de envío, permisos y autorización.

## 2026-10-18 — Consultar competencias mediante un rango

Decisión: reemplazar Año/Mes en competencias por Período con Desde/Hasta,
reutilizando el selector compartido. El valor inicial es el año actual completo;
la consulta requiere ambos extremos, admite un día y cruces de mes/año, y usa los
límites de planificación existentes. La búsqueda y la federación siguen formando
parte del mismo filtro aplicado.

Listado y exportaciones comparten normalización e intersección inclusiva de
fechas. Las actividades Por confirmar se conservan por los años comprendidos en
el rango. Los enlaces antiguos de año/mes siguen funcionando; el contrato nuevo
`from`/`to` tiene prioridad cuando aparece cualquiera de sus extremos. Se
conserva `inPeriod` para consumidores anteriores.

Motivo: permitir períodos arbitrarios sin dos controles temporales separados y
mantener coherencia entre pantalla, paginación y descargas. Se conserva la
selección de anexos al navegar; las descargas reflejan el rango consultado.


## 2026-10-19 — Identificación explícita y transferencia conservando procedencia

Se reemplazan disciplina manual y disponibilidad de pasaporte en el formulario
por federación automática y un tipo de identificación opcional. El documento
y su número son conceptos diferentes: el número se exige solo para Cédula,
y los archivos guardados no se eliminan al elegir otro tipo. La edad depende
de nacimiento y fecha Laravel; el valor manual previo conserva su significado.

La transferencia es una operación administrativa separada y efectiva hoy.
Reutiliza edición de atletas más acceso global, sin permisos o dependencias
nuevos. No duplica al atleta ni mueve resultados históricos: cierra membresías
en origen, conserva las referencias federativas y registra cada movimiento.
Una tabla específica permite auditar múltiples traslados en un mismo año, algo
que la ficha anual única por atleta/federación/año no puede representar.


## 2026-10-24 — Pruebas como etiquetas en la convocatoria

Se separa convocar de asignar pruebas para eliminar el asistente de tres pasos.
Cada atleta tiene etiquetas y un guardado propio. Las categorías se muestran
como contexto, sin imponer restricciones de elegibilidad inexistentes. Las
pruebas por equipos conservan nombre y nómina compartidos y se gestionan
desde Pruebas y resultados.

El backend recibe diferencias de altas/bajas en lugar de reemplazar toda la
selección: una pantalla antigua no elimina inscripciones concurrentes que no
conocía. Solo se retiran inscripciones individuales sin resultados y se conserva
la convocatoria y su estado. Los resultados y las nóminas colectivas mantienen
su protección y trazabilidad.


## 2026-10-24 — Solicitar fondos antes de emitir una asignación

Por confirmación del usuario, el evento origina una solicitud que el IND revisa
antes de generar la asignación. Se conserva la aceptación federativa existente:
aprobar la petición no acredita recepción ni ejecuta gastos. Los gastos nuevos
inician como Presupuestado; los ejecutados no se incluyen en esta solicitud
de fondos futuros.

Se guarda una copia del detalle al enviarlo y se solicita el total exacto por
moneda, sin mezclar NIO/USD. La revisión admite aprobación íntegra o rechazo
con motivo. Ajustes parciales requieren corregir gastos y enviar una petición
nueva tras el rechazo; no se inventa aprobación parcial. Gastos ya cubiertos
por peticiones vigentes no vuelven a solicitarse. Una asignación cancelada
libera las previsiones para otra petición.

Se reutilizan permisos, notificaciones internas, documentos y movimientos
existentes. No se incorporan firmas, transferencias bancarias automáticas ni
un nuevo circuito de roles. La relación con la solicitud queda consultable
desde la asignación y la actividad.

## 2026-10-24 — Aprobar solicitudes con cuentas en otra moneda

Por indicación del usuario se permiten NIO→USD y USD→NIO al emitir la
asignación. Se mantiene la separación por moneda de las solicitudes y su
detalle original. La equivalencia usa la tasa fija 1 USD = C$ 36.6243,
persistida en la asignación para conservar su trazabilidad. Esta decisión
sustituye la exigencia anterior de que cuenta y solicitud tengan igual moneda.
Los cargos y saldos se expresan en la moneda asignada; las anulaciones
restituyen exactamente el cargo registrado. No se consulta una tasa externa.


## 2026-10-27 — Hoja local y guardado atómico por atleta

El usuario confirmó una fila por resultado y un único guardado al terminar.
La selección de pruebas y la captura quedan locales para evitar una espera por
cada clic; reemplazan el guardado inmediato del modal. Una prueba puede tener
varias fases o intentos y una inscripción puede guardarse sin resultados.

Se añade GET/PATCH worksheet al participante, manteniendo las rutas existentes.
El PATCH bloquea la competencia, aplica diferencias de inscripciones y escribe
solo resultados nuevos o modificados en una transacción. Los errores no deben
guardar una parte del lote ni perder el borrador. Las reglas deportivas se
comparten con el formulario existente y las medallas se validan sobre el lote
final, permitiendo transferir un premio entre filas en cualquier orden.

request_key y una huella del contenido se registran en la auditoría existente
para que repetir un envío confirmado no duplique resultados. No requiere una
tabla adicional ni migración. Los resultados colectivos conservan su alcance
compartido; la nómina y conciliación siguen en la pestaña general. El borrador
vive solo mientras el modal esté abierto y avisa antes de descartarse; no se
persisten datos del atleta en almacenamiento local del navegador.


## 2026-10-27 — Corrección y eliminación de resultados desde la hoja

Se permite eliminar resultados guardados como parte del lote transaccional de
la hoja, manteniendo la inscripción. La eliminación se confirma, permanece en
borrador y admite Deshacer hasta Guardar cambios; en equipos afecta al resultado
compartido. No se introduce un endpoint de borrado independiente.

Por decisión explícita del usuario, se eliminan también las declaraciones
históricas completas vinculadas al resultado equivocado, en lugar de
convertirlas en antecedentes independientes que volverían a sumar en reportes.
La confirmación enumera atleta/año y advierte sobre clasificación y medallas.
Se requiere competitions.update y, cuando hay históricos, athletes.update;
se validan ámbito federativo y pertenencia. La FK restrictiva se conserva y
el servicio elimina primero los históricos. La auditoría guarda el estado
anterior completo; los reintentos usan la clave y huella existentes. Cualquier
fallo revierte todo el lote. No se borran históricos sin vínculo con esos IDs.


## 2026-10-28 — Hoja de resultados con ámbito de prueba

Se extiende la hoja existente para capturar resultados de todas las inscripciones
de una prueba. La UI y la proyección de lectura se comparten; el servicio recibe
un ámbito explícito CompetitionParticipant o CompetitionTrial para consultar
entradas autorizadas y ejecutar las mismas reglas transaccionales. No se usan
participantes ficticios ni un segundo motor de guardado. El ámbito de prueba
usa su propia acción de auditoría y huella; los reintentos de la hoja del atleta
conservan su contrato. Cada fila de prueba identifica obligatoriamente su entry_id.

La creación de inscripciones y la nómina mantienen sus endpoints y guardados
independientes. Cambian el contenido del modal y conservan el borrador de
resultados. Una prueba colectiva admite varias inscripciones y una selección
de referencia compartida; no se establece una cuota nueva de grupos. Los
resultados y medallas permanecen vinculados a cada inscripción individualmente.


## 2026-11-01 — Retirar la vinculación entre historial y resultados

Se separan los flujos de captura: resultados de actividades gestionadas y
logros históricos manuales de actividades que no se reconstruyen. El sistema
no genera dos representaciones del mismo logro ni ofrece conciliación manual.
Esto sustituye las decisiones anteriores de vinculación y borrado conjunto
de declaraciones. No se añade un bloqueo por año.

Se eliminan la acción, endpoint, contratos auxiliares, columna y exclusiones
de conteo. Los resultados no eliminan historial ni requieren athletes.update.
La migración conserva resultados y auditoría anterior; elimina exclusivamente
el duplicado demo autorizado, guarda su snapshot y actualiza las referencias
de procedencia. Rechaza cualquier vínculo desconocido o demo editado antes
de escribir. La reversión de esquema no recrea datos eliminados: el snapshot
queda disponible en la auditoría.


## 2026-11-01 — Exportar un reporte por selección

Calendario, Participantes, Resultados y Gastos son descargas independientes
en PDF y Excel. include deja de representar anexos combinables: es una
selección opcional única, vacía para Calendario. Solicitudes combinadas se
rechazan explícitamente para no elegir contenido de manera silenciosa.
Financiación y totales siguen formando parte del reporte de Gastos.
Esta regla no afecta a las múltiples hojas del informe deportivo anual.


## 2026-11-02 — Congelación de cuentas como capacidad independiente

El bloqueo es un estado reversible de acceso, no una eliminación ni un cambio
de roles. Se autoriza con users.block, delegado inicialmente a Administrador.
Exige motivo al bloquear y confirmación al reactivar; no tiene vencimiento
automático. El historial registra responsable y fecha y solo lo consulta quien
tenga users.block. No se reutiliza users.update para conceder esta capacidad.

Se impiden autobloqueo y bloqueo del último Administrador habilitado. La
comprobación se serializa bloqueando el rol Administrador dentro de la misma
transacción que cambia el estado y registra el evento. Se rechaza el inicio
de sesión y se verifica la cuenta antes de autorizar peticiones existentes.
Se conservan los datos y accesos; sesiones de base de datos y cookies de
recordarme anteriores quedan revocadas y no se restauran al reactivar.

Los indicadores de Administración usan el componente compacto de Calendario y
competencias y se sitúan encima de filtros explícitos Consultar/Limpiar. Los
conteos aplican todos los filtros y abarcan todas las páginas; únicamente el
indicador Permisos disponibles representa siempre el catálogo completo.


## ADR - Dashboard uses operational records and registration dates (2026-11-02)

Decision: Replace illustrative dashboard values with authorized persisted
queries. Use `Competition`, the operational calendar, for activity rather than
legacy `FederationActivity`. Describe athlete trends as monthly system
registrations using `created_at`.

Reason: The presentation must reflect available records, and current athlete
status cannot reliably reconstruct historical active-athlete counts.

Consequences: Existing seeded records remain included; no seeders or records are
changed. Unknown completeness/coverage percentages are removed. Calendar,
athlete, federation, user and budget blocks retain independent permissions.
Metric periods and definitions are documented in `ARCHITECTURE.md`.

## 2026-11-02 — UTC para instantes y calendario de Nicaragua

**Decisión:** conservar UTC en Laravel y en los timestamps persistidos. Usar
`America/Managua` para horas visibles, hoy, edades, años operativos, traslados,
rangos de consulta y meses del dashboard. Mantener fechas civiles como `DATE`
y cadenas `YYYY-MM-DD`, sin hora ni zona, y mostrarlas como `DD/MM/YYYY`.

**Motivo:** el perfil y la edición del atleta recibían nacimiento como ISO UTC
porque `Model::only()` omitía la serialización `date:Y-m-d`. También había
presentación dependiente del navegador y filtros basados en medianoche UTC.

**Consecuencias:** seleccionar atributos serializados conservando las listas de
campos autorizados; compartir formatos React; convertir límites locales a UTC
para consultas de timestamps. No cambiar el timezone global ni los esquemas,
reescribir registros históricos o inferir correcciones de datos existentes.


## 2026-11-03 — Separar las dimensiones de la analítica financiera

**Decisión:** reutilizar Recharts y componentes locales con patrones Shadcn,
con agregaciones Laravel sujetas a los scopes existentes. Separar NIO/USD y
reales/simuladas; mostrar reales y NIO por defecto. Los selectores solo afectan
al bloque analítico, con su alcance explicado en pantalla.

**Motivo:** sumar monedas o simulaciones como datos reales produciría
indicadores engañosos. Agregar únicamente la página visible daría resultados
incompletos y trasladaría al navegador datos financieros innecesarios.

**Consecuencias:** importes exactos en centavos y cadenas decimales; estados
actuales agrupados por fecha de emisión/solicitud. No se deduce ejecución ni
historial de transiciones. Tarjetas y listados mantienen sus reglas actuales;
no se añaden permisos, conversiones ni nuevas fuentes financieras.


## Formato de solvencia para firma — 2026-11-13

PDF e impresión de asignaciones comparten un formato A4 vertical de una hoja,
con datos bancarios, período rendido y espacios para tres firmas y analista.
Se identifica como pendiente de validación manual: aceptar registra recepción,
no certifica solvencia. Concepto y observaciones se resumen a 300 caracteres
con aviso; el texto íntegro, historial, consumo y saldo permanecen en pantalla.
Los botones distinguen PDF (rojo e icono de Reportes), impresión (borde)
y cancelación (destructivo con confirmación). No cambian permisos ni rutas.
