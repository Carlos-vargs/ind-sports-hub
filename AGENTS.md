# Agent Guide

This repository is the `ind-sports-hub` Laravel application. Read `SKILL.md` before making architectural or feature changes; it is the primary functional and technical specification.

## Required Workflow

- Run PHP, Composer, Artisan, Pest/PHPUnit, Pint, migrations, seeders, queues, and other backend commands inside the Laradock workspace container.
- From WSL in this environment, Docker is currently reached through:

```bash
cd /home/carlos/personal/projects/laradock
'/mnt/c/Program Files/Docker/Docker/resources/bin/docker-compose.exe' exec workspace bash
cd /var/www/ind-sports-hub
```

- Use pnpm for frontend dependency and script commands. Inside the workspace, pnpm may require:

```bash
export PATH=/home/laradock/.nvm/versions/node/v26.5.0/bin:$PATH
```

- Do not run PHP backend commands directly from the host.
- Do not commit `.env`, credentials, generated build output, `vendor`, `node_modules`, logs, caches, or real data.

## Architecture Guardrails

- Laravel routes, Inertia, React, TypeScript, and Wayfinder are the navigation architecture.
- Do not create a separate frontend app.
- Do not introduce React Router as the primary router.
- Laravel authorization is the source of truth. Frontend permission checks are only UX.
- Prefer simple Laravel code first. Do not add repositories, generic CRUD engines, DTO layers, or interfaces before repeated complexity justifies them.
- PostgreSQL is the target application database. Tests currently use in-memory SQLite through `phpunit.xml`.

## Current Phase Order

1. Phase 0: environment inspection and Laravel bootstrap.
2. Phase 1: Laravel + Inertia + React + TypeScript + Wayfinder.
3. Phase 2: shadcn/ui and Shadcn Dashboard shell.
4. Phase 3: authentication and authorization foundation with Spatie Laravel Permission.
5. Phase 4: Boneyard integration for real loading states.
6. Phase 5: federation module as the reference CRUD pattern.
7. Phase 6: athlete module.
8. Phase 7: initial dashboard with persisted fictional demo data.

Do not start Federation or Athlete CRUD until the application shell, authorization foundation, and Boneyard strategy are stable.

## Documentation

Keep these files current when decisions or status change:

- `docs/IMPLEMENTATION_PLAN.md`
- `docs/ARCHITECTURE.md`
- `docs/DECISIONS.md`
- `docs/PROGRESS.md`

Use `docs/DECISIONS.md` for meaningful ADR-style architectural decisions, not trivial implementation notes.

## Validation

After significant implementation blocks, run:

```bash
php artisan test
pnpm lint
pnpm build
```

If PHP files were modified, run:

```bash
vendor/bin/pint --dirty --format agent
```

Keep the repository in a working state before moving to another phase.

## Visual Component Reference

Before adding any UI component, consult https://shadcndashboard.dev/components
and adapt or reuse the existing local component. Use the standard checkbox
reference at https://shadcndashboard.dev/components/checkbox. Keep Radix
primitives, theme tokens, accessible labels, keyboard support, and controlled
values; do not introduce native checkbox variants or nested interactive controls.

## Optional Form Fields

Use `fieldLabel` with explicit optionality for editable fields that the backend
allows to remain empty. Labels end in `(opcional)`; do not use phrases such as
`si se conoce`. Verify conditional rules and remove the suffix when a field
becomes required. `ChoiceField.optional` controls clearing; `labelOptional`
controls the label. Filters and controls with defaults do not imply optional
form data. Do not infer optionality from a missing HTML `required` attribute.
