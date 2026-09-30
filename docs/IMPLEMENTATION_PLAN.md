# Implementation Plan

## Current Status

The Laravel/Inertia foundation, shadcn/ui shell and authorization foundation are working. Federation and athlete creation/editing include interview fields, yearly records and private attachments. Calendar/competition registration, editing and period consultation are integrated. The athlete directory and individual sports/history profile are also implemented. Boneyard, federation directory server pagination, additional profile tabs and institutional approval rules remain pending.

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

### Phase 7 - Initial Dashboard with Persisted Demo Data

Goal: provide the required Wednesday dashboard story using database-backed fictional data.

Tasks:

- Seed fictional demo federations and athletes.
- Show totals for federations, athletes, competitions, and results.
- Add at least one useful chart with Recharts.
- Explain metric sources and periods in UI copy where appropriate.

Dependencies:

- Demo seeders.
- Federation and athlete modules.

Status: pending.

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

- Boneyard is not installed yet.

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
