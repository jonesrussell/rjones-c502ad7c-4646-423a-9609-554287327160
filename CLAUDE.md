# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Serve
npx nx serve api                          # Backend at http://localhost:3000/api
npx nx serve dashboard                    # Frontend at http://localhost:4200
npx nx run-many -t serve -p api,dashboard # Both

# Build
npx nx run-many -t build                  # All projects
npx nx build api                          # Single project

# Lint
npx nx run-many -t lint                   # All projects

# Test
npx nx run-many -t test                   # All projects
npx nx test api                           # Single project
npx nx test dashboard --testPathPattern=login  # Pattern match

# Typecheck
npx nx run-many -t typecheck              # All projects (tsc --noEmit)
npx nx typecheck dashboard                # Single project

# CI (all checks)
npm run ci                                # lint + typecheck + test + build
```

## Architecture

NX monorepo with four projects:

- **apps/api** — NestJS backend (TypeORM + SQLite, Passport JWT, argon2)
- **apps/dashboard** — Angular 21 standalone frontend (Signals, TailwindCSS, CDK drag-drop)
- **libs/data** — Shared TypeScript interfaces, DTOs, enums (consumed by both apps)
- **libs/auth** — NestJS RBAC guards, decorators, permission resolution (consumed by API only)

Path aliases: `@rjones-c502ad7c-4646-423a-9609-554287327160/data` → `libs/data/src/index.ts`, `@rjones-c502ad7c-4646-423a-9609-554287327160/auth` → `libs/auth/src/index.ts`

### Request lifecycle

```
Request → JwtAuthGuard (skip if @Public) → PermissionsGuard/RolesGuard → Controller → AuditInterceptor → Response
```

- `JwtAuthGuard` is registered globally via `APP_GUARD` in `app.module.ts`
- `AuditInterceptor` is registered globally via `APP_INTERCEPTOR`
- `ValidationPipe` with `whitelist: true` enabled globally in `main.ts`

### Organization scoping

`OrganizationScopeService` resolves accessible org IDs per user: Viewers see only their org; Admin/Owner see their org + child orgs. All task queries filter by `organizationId IN (accessibleOrgIds)`.

### Roles

Owner has all permissions (task CRUD, audit:read, org:create, org:read, user:read, user:role_update). Admin has all except org:create. Viewer has task:read and org:read. Permission mappings are in `libs/auth/src/role-inheritance.ts`.

### Frontend state

Angular Signals for all reactive state. Services expose `signal.asReadonly()` publicly. Components use `computed()` for derived state. All dependency injection uses `inject()` (no constructor injection). All components are standalone (no NgModules).

### Dark mode

TailwindCSS `darkMode: 'class'` on `<html>`. `ThemeService` persists preference to `localStorage`, falls back to `prefers-color-scheme`. Guard `matchMedia` calls for SSR/test safety.

## Key Conventions

### TypeScript: `isolatedModules` in dashboard

The dashboard tsconfig has `isolatedModules: true`. Re-exporting interfaces/types requires `export type`:

```typescript
// Correct
import type { User } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
export type { User };

// Wrong — TS1205 error
export { User }; // when User is an interface
```

### Backend: NestJS decorators on controllers

```typescript
@RequirePermissions(Permission.TaskCreate)  // checked by PermissionsGuard
@AuditAction('task:create')                 // logged by AuditInterceptor
@Roles(UserRole.Owner, UserRole.Admin)      // checked by RolesGuard
```

`@User()` param decorator extracts JWT payload from request. `@Public()` skips JWT auth.

### Backend: TypeORM entities

Entities in `apps/api/src/entities/`. UUIDs for PKs. Enums stored as `type: 'text'`. SQLite with `synchronize: false`; schema managed via TypeORM migrations in `apps/api/src/migrations/`. Soft deletes via `@DeleteDateColumn()` on all entities.

### Frontend: supertest imports

The API uses `esModuleInterop: true`. Use default import for supertest in test files:

```typescript
import request from 'supertest'; // not: import * as request
```

### Frontend: zoneless Angular testing

Dashboard tests use `jest-preset-angular/setup-env/zoneless` (no zone.js). Setup in `apps/dashboard/src/test-setup.ts`. Test environment is jsdom — guard browser APIs like `window.matchMedia` with typeof checks.

## Testing Patterns

**Backend integration tests** (`apps/api/src/app/*/*.spec.ts`): Full NestJS app bootstrap with in-memory SQLite (`:memory:`), seed orgs/users in `beforeAll`, login via supertest to get JWT tokens, test RBAC by making requests as different roles.

**Frontend component tests**: Mock services with `jest.fn()`, provide via TestBed. Standalone components imported directly in `imports: [Component]`.

**Frontend service tests**: Use `provideHttpClient()` + `provideHttpClientTesting()` + `HttpTestingController`. Assert signal values by calling them: `service.tasks()`.

## Environment

Copy `.env.example` → `.env`. Required: `JWT_SECRET`. Optional: `DATABASE_PATH` (default `./data/sqlite.db`), `PORT` (default `3000`). Dashboard environments configured via `fileReplacements` in `apps/dashboard/project.json`.

Seed users on first API start: `owner@example.com`/owner123, `admin@example.com`/admin123, `viewer@example.com`/viewer123.

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

## General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->
