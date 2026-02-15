# Secure Task Management System

A role-based task management system built with NX monorepo, NestJS backend, and Angular frontend.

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

**Backend** (`.env`, read by the API at runtime):

| Variable | Description | Default |
|----------|-------------|---------|
| JWT_SECRET | Secret for signing JWT tokens | (required in production) |
| DATABASE_PATH | SQLite database file path | `./data/sqlite.db` |
| PORT | API server port | `3000` |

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

### Seed Users

On first run, the API seeds:

| Email | Password | Role |
|-------|----------|------|
| owner@example.com | owner123 | Owner |
| admin@example.com | admin123 | Admin |
| viewer@example.com | viewer123 | Viewer |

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

- **@turbovets-stms/data**: User, Task, Organization interfaces; CreateTaskDto, LoginDto; Role and Permission enums
- **@turbovets-stms/auth**: RolesGuard, PermissionsGuard; @Roles, @RequirePermissions, @AuditAction decorators; getEffectivePermissions, hasPermission helpers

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

| Role | Permissions |
|------|-------------|
| Owner | task:create, task:read, task:update, task:delete, audit:read |
| Admin | Same as Owner |
| Viewer | task:read only |

### Organization Scoping

- **OrganizationScopeService** returns `getAccessibleOrgIdsForUser(user)`:
  - Viewer: only their organization
  - Admin/Owner: their org + child orgs
- All task queries filter by `organizationId IN accessibleOrgIds`
- Single-resource access (PUT/DELETE) validates task belongs to user’s org scope before allowing the operation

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
| GET | /api/auth/me | JWT | Current user info |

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
| auth | 2 | RBAC permission resolution |
| dashboard | 16 | App component; Login component (form validation, auth flow, error handling); Tasks service (HTTP CRUD, signal state management) |

---

## Frontend Features

- **Filtering:** Filter tasks by status (Todo / In Progress / Done) and category (Work / Personal)
- **Sorting:** Sort tasks by manual order (drag-and-drop), title (A-Z), creation date (newest first), or status
- **Drag-and-drop reorder:** CDK drag-drop for manual task ordering (disabled when a non-manual sort is active)
- **Dark mode:** Toggle between light and dark themes; persists preference in `localStorage`, falls back to system `prefers-color-scheme`
- **Audit log:** Accessible to Owner and Admin roles via the Audit Log link in the header

---

## Future Considerations

- **JWT storage:** JWTs are stored in `localStorage`. For production: use HTTP-only cookies with CSRF protection and refresh tokens with rotation.
- **RBAC caching:** Permission checks run per request. For dynamic roles or higher load, add an in-memory or Redis cache keyed by `userId` + `roleVersion`.
- **Org hierarchy:** Current implementation supports 2-level hierarchy. For deeper trees: use recursive CTE (PostgreSQL) or a closure table.
- **Advanced role delegation:** Allow Admins to delegate permissions within their org.
- **Production security:** CSRF protection, rate limiting, security headers, input sanitization.

---

## Tech Stack

- **Backend:** NestJS, TypeORM, SQLite, Passport JWT, bcrypt, class-validator
- **Frontend:** Angular 21, TailwindCSS, Angular CDK (drag-drop), Angular Signals
- **Shared:** TypeScript, NX
- **Testing:** Jest, supertest, jest-preset-angular, HttpTestingController
