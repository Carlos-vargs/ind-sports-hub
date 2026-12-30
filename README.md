# IND Sports Hub

Web system for the Nicaraguan Sports Institute (IND) to manage sports federations, athletes, the competition calendar, results, budgets and annual reports. The user interface is in Spanish.

> All data shown below is fictional.

**Live demo:** <https://ind-sports-hub-demo.vercel.app> (UI only, read-only, sign-in is prefilled).

## Features

- **Dashboard** with budget, athlete and calendar analytics.
- **Federations**: profiles, national teams, sport categories, modalities and bank accounts.
- **Athletes**: records, seasons, performance history, points, transfers and PDF export.
- **Competitions**: calendar, call-ups, trials, results, expenses and documents, with Excel and PDF export.
- **Budget**: allocations, funding requests, acceptance workflow and expense reconciliation.
- **Annual reports** per federation, in Excel and PDF, plus history import from Excel.
- **Administration**: users, roles, permissions and audited account blocking.

## Screenshots

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

| Login | Mobile, dark theme |
| --- | --- |
| ![Login](docs/screenshots/login.png) | <img src="docs/screenshots/dashboard-mobile-dark.png" alt="Mobile dashboard" width="300"> |

| Federations | Federation profile |
| --- | --- |
| ![Federations](docs/screenshots/federations.png) | ![Federation profile](docs/screenshots/federation-detail.png) |

| Athletes | Athlete profile |
| --- | --- |
| ![Athletes](docs/screenshots/athletes.png) | ![Athlete profile](docs/screenshots/athlete-profile.png) |

| Competition calendar | Competition detail |
| --- | --- |
| ![Competitions](docs/screenshots/competitions.png) | ![Competition detail](docs/screenshots/competition-detail.png) |

| Budget allocations | Annual report |
| --- | --- |
| ![Budget](docs/screenshots/budget.png) | ![Annual report](docs/screenshots/annual-report.png) |

| Report index | Roles and permissions |
| --- | --- |
| ![Reports](docs/screenshots/reports.png) | ![Roles](docs/screenshots/roles.png) |

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | PHP 8.4, Laravel 13, Sanctum, spatie/laravel-permission |
| Frontend | React 19, TypeScript, Inertia 2, Tailwind CSS 4, Radix UI, Recharts |
| Database | PostgreSQL (SQLite in memory for tests) |
| Documents | Dompdf (PDF), PhpSpreadsheet (Excel) |
| Build and tests | Vite 8, pnpm, Pest |

## Architecture

A server-driven monolith: Laravel owns routing, authorization and data; Inertia delivers page props to React components, so there is no separate public API.

```mermaid
flowchart LR
    Browser["Browser<br/>React + TypeScript"] <-->|Inertia over HTTP| Routes

    subgraph Laravel
        Routes["Routes"] --> Middleware["Middleware<br/>auth, account status,<br/>federation scope,<br/>permissions, availability"]
        Middleware --> Controllers
        Controllers --> Services["Services<br/>funding, reports, imports,<br/>points, documents"]
        Controllers --> Models["Eloquent models"]
        Services --> Models
    end

    Models --> DB[("PostgreSQL")]
    Services --> Files[("File storage")]
    Services --> Exports["PDF / Excel"]
    Controllers --> Notifications["Notifications"]
```

### Access control

Access is checked in two dimensions:

1. **Permission**: what the user can do (`athletes.update`, `budget.create`, ...).
2. **Federation scope**: which federations the user can do it on. Users without `federations.access-all` only reach their assigned federations.

| Role | Scope | Main responsibility |
| --- | --- | --- |
| Administrador | All | Every permission |
| Encargado de federación | Assigned | Athletes, competitions, expenses, budget acceptance |
| Moderador de federación | Assigned | Athletes and competitions |
| Responsable financiero IND | All | Budget allocations and expenses |
| Planificación IND | All | Calendar and follow-up |
| Codirección IND | All | Read-only oversight |

### Domain model

```mermaid
erDiagram
    FEDERATION }o--o{ USER : "assigned to"
    FEDERATION ||--o{ ATHLETE : registers
    FEDERATION ||--o{ COMPETITION : organizes
    FEDERATION ||--o{ NATIONAL_TEAM : has
    FEDERATION ||--o{ BUDGET_ALLOCATION : receives
    ATHLETE ||--o{ ATHLETE_SEASON : has
    ATHLETE ||--o{ ATHLETE_PERFORMANCE : has
    NATIONAL_TEAM ||--o{ TEAM_MEMBERSHIP : includes
    COMPETITION ||--o{ PARTICIPANT : "calls up"
    COMPETITION ||--o{ TRIAL : contains
    TRIAL ||--o{ ENTRY : has
    ENTRY ||--o{ RESULT : records
    COMPETITION ||--o{ EXPENSE : incurs
    BUDGET_ALLOCATION ||--o{ EXPENSE : funds
```

### Project layout

```text
app/Http/Controllers   HTTP entry points
app/Http/Middleware    Account, federation scope and availability checks
app/Services           Business workflows
app/Support            Shared rules and catalogs
app/Models             Eloquent models
database/              Migrations and seeders
resources/js/Pages     Inertia pages (React)
routes/                Web and auth routes
tests/                 Feature, unit, frontend and browser tests
```

## Getting started

Requirements: PHP 8.4.1+ with `pdo_pgsql`, `gd` and `zip`, Composer 2, Node.js (see `.nvmrc`), pnpm and PostgreSQL.

```bash
cp .env.example .env
composer install
pnpm install --frozen-lockfile
```

Create an **empty** database for the demo. In `.env`, set the `DB_*` values, `APP_URL=http://localhost:8000` and `DEMO_USER_PASSWORD=demo-password`.

```bash
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan db:seed --class=AthletePointsDemoSeeder
php artisan db:seed --class=DemoShowcaseSeeder
php artisan storage:link
pnpm build
php artisan serve
```

Open <http://localhost:8000>. With Laradock, run the PHP commands inside the workspace container and use `php artisan serve --host=0.0.0.0`.

### Demo accounts

All accounts use the password `demo-password` and exist only in `local` or `testing` environments.

| Email | Role |
| --- | --- |
| `demo@ind-sports-hub.test` | Administrador |
| `finanzas@ind-sports-hub.test` | Responsable financiero IND |
| `planificacion@ind-sports-hub.test` | Planificación IND |
| `codireccion@ind-sports-hub.test` | Codirección IND |
| `encargado.fda@ind-sports-hub.test` | Encargado de federación |
| `moderador.fda@ind-sports-hub.test` | Moderador de federación |

## Static UI demo

`demo/` builds the React UI without any backend, using responses captured from the fictional dataset. The login comes prefilled; writes and file downloads are disabled. `vercel.json` already points Vercel at this build.

```bash
pnpm exec vite build --config demo/vite.config.ts
pnpm exec vite preview --config demo/vite.config.ts
```

To refresh the captured data, run the app on a demo database at `http://localhost:8001`, make Playwright resolvable and run `node demo/capture.cjs`. Never capture from a database that holds real data.

## Tests

```bash
php artisan test
pnpm build
```

## Data privacy

- Only fictional data belongs in this repository. Demo seeders refuse to run outside `local` and `testing`.
- Source documents and imported datasets with personal information stay outside version control (`storage/app/private/`, `entrevistas/`).
- `Federations2026Seeder` and the seeders built on it need a private dataset that is not distributed.
- Never commit `.env` files, and never load real personal data into a demo environment or screenshot.
