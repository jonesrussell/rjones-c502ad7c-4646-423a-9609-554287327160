# Secure Task Management System

A role-based task management system built with NX monorepo, NestJS backend, and Angular frontend.

Features a Kanban board with cross-column drag-and-drop, real-time completion stats, keyboard shortcuts, and a military command center–inspired design system.

## Setup Instructions

### Prerequisites

- Node.js 20+
- npm 9+

### Installation

```bash
npm install
```

### Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

**Backend** (`.env` overrides `apps/api/config/default.json`):

| Variable | Description | Default |
|----------|-------------|---------|
| JWT_SECRET | Secret for signing JWT tokens | Dev fallback auto-applied; **required** in production |
| DATABASE_PATH | SQLite database file path | `./data/sqlite.db` |
| PORT | API server port | `3000` |

Runtime config is loaded from `apps/api/config/default.json` and optional `apps/api/config/{NODE_ENV}.json`. Environment variables override file values. See `apps/api/config/default.json` for all options.

**Database migrations:** TypeORM migrations run automatically on API startup. Schema is managed via migrations in `apps/api/src/migrations/`; `synchronize` is disabled in production.

**Performance budgets (dashboard):** Initial bundle warning 500kb / error 1mb; per-component styles 4kb / 8kb. See `apps/dashboard/project.json` configurations. Routes use lazy `loadComponent` for code splitting.

**Environment promotion:** Config file `apps/api/config/production.json` overlays `default.json`. Set `NODE_ENV=production` to load the production config. Environment variables (`JWT_SECRET`, `DATABASE_PATH`, etc.) override file values. Use CI secrets for sensitive values per environment.

**Frontend** (compile-time, in `apps/dashboard/src/environments/`):

| Variable | File | Default |
|----------|------|---------|
| apiUrl | `environment.ts` | `http://localhost:3000/api` |
| apiUrl | `environment.prod.ts` | `/api` |

The dashboard dev server runs on port 4200 (configured in `apps/dashboard/project.json`).

### Run Applications

```bash
npm run dev    # Starts both API and dashboard
```

API runs at `http://localhost:3000/api`, dashboard at `http://localhost:4200`.

Or individually:

```bash
npx nx serve api          # Backend only
npx nx serve dashboard    # Frontend only
```

### Seed Data

On first run, the API automatically seeds organizations, users, and 17 realistic tasks distributed across all roles and statuses. Delete `data/sqlite.db` and restart the API to re-seed.

**Users:**

| Email | Password | Role | Organization |
|-------|----------|------|-------------|
| owner@example.com | owner123 | Owner | Root Org |
| admin@example.com | admin123 | Admin | Root Org |
| viewer@example.com | viewer123 | Viewer | Root Org |
| admin2@example.com | admin123 | Admin | Child Org |

**RBAC Demo — what each role sees:**

| Login as | Visible Tasks | Capabilities |
|----------|---------------|-------------|
| Owner | 17 (Root Org + Child Org) | Full CRUD, audit log, all org scoping |
| Admin | 17 (Root Org + Child Org) | Full CRUD, audit log |
| Viewer | 12 (Root Org only) | Read-only — no create/edit/delete, no audit log |
| Admin2 | 5 (Child Org only) | Full CRUD, audit log, scoped to Child Org |

---

## Architecture Overview

### NX Monorepo Layout

```
apps/
  api/          → NestJS backend (TypeORM, SQLite, JWT)
  dashboard/    → Angular frontend (TailwindCSS, CDK)
libs/
  data/         → Shared TypeScript interfaces, DTOs, enums
  auth/         → RBAC logic, guards, decorators (NestJS)
```

**Rationale:** `libs/data` provides a single source of truth for types consumed by both API and dashboard. `libs/auth` centralizes RBAC so guards and permission logic can be reused across API modules.

### Shared Libraries

- **@rjones-c502ad7c-4646-423a-9609-554287327160/data**: User, Task, Organization interfaces; CreateTaskDto, LoginDto; Role and Permission enums
- **@rjones-c502ad7c-4646-423a-9609-554287327160/auth**: RolesGuard, PermissionsGuard; @Roles, @RequirePermissions, @AuditAction decorators; getEffectivePermissions, hasPermission helpers

---

## Data Model

### Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Task : creates
    User }o--|| Organization : "belongs to"
    Organization ||--o{ Organization : "parent-child"
    Task }o--|| Organization : "scoped to"
    AuditLog }o--|| User : "logged by"

    User {
        uuid id PK
        string email
        string passwordHash
        uuid organizationId FK
        enum role
        timestamp createdAt
    }

    Organization {
        uuid id PK
        uuid parentId FK
        string name
    }

    Task {
        uuid id PK
        string title
        enum status
        string category
        int sortOrder
        uuid userId FK
        uuid organizationId FK
        timestamp createdAt
    }

    AuditLog {
        uuid id PK
        uuid userId FK
        uuid organizationId FK
        string action
        string resource
        string metadata
        timestamp timestamp
    }
```

### Schema Summary

- **Users**: Belong to one Organization; have a Role (Owner, Admin, Viewer)
- **Organizations**: 2-level hierarchy (root → children)
- **Tasks**: Scoped to an organization; created by a user; have status (todo, in_progress, done) and category (work, personal)
- **AuditLog**: Records actions (task:create, task:update, etc.) per user and organization

---

## Access Control Implementation

### Roles and Permissions

Permissions are defined as a TypeScript enum (`libs/data/src/interfaces/permission.interface.ts`) and the role-permission mapping is a static map in `libs/auth/src/role-inheritance.ts`. This is a deliberate design choice: with three fixed roles, a code-level map is simpler, faster, and fully testable without database state. Changing a user's role (via `PATCH /api/users/:id/role`) immediately changes their effective permissions. For dynamic or custom roles, the mapping would move to a database table (see Future Considerations).

| Role | Permissions |
|------|-------------|
| Owner | task:create, task:read, task:update, task:delete, audit:read, org:create, org:read, user:read, user:role_update |
| Admin | Same as Owner except org:create (cannot create organizations) |
| Viewer | task:read, org:read only |

### Organization Scoping

- **OrganizationScopeService** returns `getAccessibleOrgIdsForUser(user)`:
  - Viewer: only their organization
  - Admin/Owner: their org + child orgs
- All task queries filter by `organizationId IN accessibleOrgIds`
- Single-resource access (PUT/DELETE) validates task belongs to user's org scope before allowing the operation

### JWT Authentication

- Login: `POST /api/auth/login` with email/password returns `{ access_token, user }`
- JWT payload: `{ sub: userId, email, organizationId, role }`
- **JwtAuthGuard** is applied globally; `@Public()` decorator skips auth on login
- Frontend stores token in `localStorage` and sends `Authorization: Bearer <token>` on all API requests
- 401 responses clear token and redirect to login

### Request Lifecycle

```
Request → JwtAuthGuard (skip if @Public) → PermissionsGuard/RolesGuard → Controller → AuditInterceptor → Response
```

---

## API Documentation

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/login | No | Login with email/password |
| POST | /api/auth/register | No | Register new user (Viewer role, root org) |
| GET | /api/auth/me | JWT | Current user info (with organizationName) |
| PATCH | /api/auth/me | JWT | Update email and/or password |

**Login request:**

```json
{
  "email": "owner@example.com",
  "password": "owner123"
}
```

**Login response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "owner@example.com",
    "organizationId": "uuid",
    "role": "owner",
    "createdAt": "2025-02-14T..."
  }
}
```

### Tasks

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| POST | /api/tasks | task:create | Create task |
| GET | /api/tasks | task:read | List tasks (org-scoped) |
| GET | /api/tasks/:id | task:read | Get task by ID |
| PUT | /api/tasks/:id | task:update | Update task |
| DELETE | /api/tasks/:id | task:delete | Delete task |

**Create task request:**

```json
{
  "title": "My task",
  "status": "todo",
  "category": "work",
  "sortOrder": 0
}
```

**GET /api/tasks response (array of tasks):**

```json
[
  {
    "id": "uuid",
    "title": "My task",
    "status": "todo",
    "category": "work",
    "sortOrder": 0,
    "userId": "uuid",
    "organizationId": "uuid",
    "createdAt": "2025-02-14T12:00:00.000Z"
  }
]
```

### Organizations

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | /api/organizations | org:read | List accessible organizations |
| POST | /api/organizations | org:create | Create child organization (Owner only) |

### Users

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | /api/users | user:read | List users (org-scoped) |
| PATCH | /api/users/:id/role | user:role_update | Update a user's role |

### Audit Log

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/audit-log | Owner, Admin | List audit logs (org-scoped) |

---

## Running Tests

```bash
npm test              # All tests
npm run lint          # All linting
npm run build         # All builds

# Individual projects
npx nx test api
npx nx test auth
npx nx test dashboard
```

### Test Coverage

| Project | Tests | Description |
|---------|-------|-------------|
| api | 11 | Auth service unit tests; Tasks controller integration (CRUD, RBAC, org scoping); Audit controller integration (role-based access) |
| auth | 7 | RBAC permission resolution (role inheritance, permission checks per role) |
| dashboard | 35 | App component; Login component (form validation, auth flow, error handling); Tasks service (HTTP CRUD, signal state management); Task card component (role-based edit/delete visibility, drag handle, saveEdit behavior); Tasks page component (form visibility, empty state, keyboard shortcuts by role) |

---

## Frontend Features

### Kanban Board
Tasks are organized into three columns — **Todo**, **In Progress**, and **Done** — with drag-and-drop between columns to change status. Dragging within a column reorders tasks. Each column shows a live count badge.

### Task Completion Visualization
A stats bar displays total task count, an animated gradient progress bar showing completion percentage, and color-coded status dot counters (amber=todo, cyan=active, green=done).

### Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `N` | Focus new task input |
| `T` | Toggle dark/light theme |
| `?` | Show/hide shortcuts panel |
| `Esc` | Close modal |

### Dark / Light Mode
Toggle between themes; preference persists in `localStorage` and falls back to system `prefers-color-scheme`. Dark mode features a military command center aesthetic with navy backgrounds, cyan accents, scan-line animations, and glow effects.

### Design System
- **Typography**: Rajdhani (headings), Outfit (body), JetBrains Mono (data/timestamps)
- **Colors**: Navy palette (950–400), cyan/orange accents, emerald/amber/red status colors
- **Effects**: Grid texture backgrounds, glassmorphism headers, staggered entrance animations, drag placeholder styling, glow-on-hover cards

### Additional UI Features
- **Demo credential buttons** on login (one-click fill for Owner/Admin/Viewer)
- **Role badge** in header (color-coded by role)
- **Category filter** across the kanban board
- **Color-coded audit log** with action-type badges (create=green, update=cyan, delete=red)
- **Responsive layout** — columns stack on mobile, 3-across on desktop
- **Accessible** — ARIA labels, focus management, keyboard navigation

---

## Future Considerations

- **JWT refresh tokens:** JWTs are stored in `localStorage`. For production: use HTTP-only cookies with CSRF protection and refresh tokens with rotation to limit token lifetime.
- **CSRF protection:** Add CSRF tokens for state-changing requests when moving to cookie-based JWT storage.
- **Efficient scaling of permission checks:** Permission checks currently run per request against a static role-permission map. For dynamic roles or higher load: add an in-memory or Redis cache keyed by `userId` + `roleVersion`, invalidated on role change. This avoids repeated lookups while keeping permissions consistent.
- **Org hierarchy:** Current implementation supports 2-level hierarchy. For deeper trees: use recursive CTE (PostgreSQL) or a closure table.
- **Advanced role delegation:** Allow Admins to delegate specific permissions to users within their org, enabling more granular access control without creating new roles.
- **Production security:** Rate limiting, security headers (HSTS, CSP), input sanitization beyond class-validator whitelisting.

---

## Tech Stack

- **Backend:** NestJS, TypeORM, SQLite, Passport JWT, argon2, class-validator
- **Frontend:** Angular 21, TailwindCSS, Angular CDK (drag-drop), Angular Signals
- **Shared:** TypeScript, NX
- **Testing:** Jest, supertest, jest-preset-angular, HttpTestingController
