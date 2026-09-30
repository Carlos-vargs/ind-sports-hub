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

The only seeded role is `Administrador`. Additional roles are created from the
administration interface as institutional responsibilities are confirmed.
Role permissions, direct user permissions, and user-role assignments are
managed through Spatie Laravel Permission. Permission names remain stable
application capabilities because routes and middleware depend on them.

Current federation capabilities are expressed through `federations.view`,
`federations.create`, `federations.assign`, and `federations.update`. The
directory, creation flow, profile, incremental athlete endpoint, and media
upload routes all enforce these permissions in Laravel.

User administration is protected by `users.view`, `users.create`, and
`users.update`; role creation and permission assignment are protected by
`roles.manage`. Frontend checks only control visibility, while every route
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
