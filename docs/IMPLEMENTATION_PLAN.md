# Implementation Plan

## Current Status

The Laravel/Inertia foundation, shadcn/ui application shell, and initial authentication and authorization foundation are working. Login, account settings, and the dashboard establish the visual pattern for subsequent modules. Boneyard and domain CRUD remain pending.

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
Inertia pages backed by a shared form. The standalone athlete directory,
profile pages, and planned record tabs remain pending.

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
