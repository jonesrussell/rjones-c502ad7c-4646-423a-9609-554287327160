# Video Presentation Script — Secure Task Management System

Narration script and run sheet for the submission video (up to 10 minutes). Each **Show** cue tells you what to have on screen before you say the following line.

---

## 1. Intro (~45 s)

- **Show:** Repo root folder tree — `apps/`, `libs/`.
- This is my **Secure Task Management System** for the full-stack coding challenge.

- **Show:** Repo root folder tree — `apps/`, `libs/`.
- Stack: **NX monorepo**, **NestJS** backend with TypeORM and SQLite, **Angular 21** frontend with TailwindCSS.

- **Show:** Repo root folder tree — `apps/`, `libs/`.
- The system manages tasks on a Kanban board with **role-based access control** — users only see and modify data based on their **role** and **organization hierarchy**.

- **Show:** Repo root folder tree — `apps/`, `libs/`.
- Everything you see was built within the **8-hour time limit**.

---

## 2. Architecture (~1 min)

- **Show:** NX project graph or folder tree (e.g. `apps/api/`, `apps/dashboard/`, `libs/data/`, `libs/auth/`).
- **NX workspace** with four projects:
  - **apps/api** — NestJS backend (TypeORM, SQLite, Passport JWT, argon2).
  - **apps/dashboard** — Angular 21 frontend (TailwindCSS, Angular CDK drag-drop, Signals).
  - **libs/data** — Shared TypeScript interfaces, DTOs, and enums consumed by both apps.
  - **libs/auth** — Reusable RBAC library: guards and decorators (Permission/Roles/AuditAction); role-permission mapping lives in libs/data so both apps use the same source.

- **Show:** NX project graph or folder tree.
- **Why shared libs?** `libs/data` is a single source of truth for types and role-permission mapping — the frontend sends exactly the shape the backend expects. `libs/auth` centralizes guards and decorators so adding a new permission-protected endpoint is one decorator, not custom logic.

---

## 3. Authentication (~1.5 min)

- **Show:** Dashboard login page — `apps/dashboard/src/app/features/login/login.component.ts` or http://localhost:4200.
- **Real JWT authentication** — no mock auth. Password hashing with **argon2**.

- **Show:** Dashboard login page (same).
- **Login:** `POST /api/auth/login` validates credentials, returns `access_token` (JWT) and user object.

- **Show:** Dashboard login page (same).
- **Registration:** `POST /api/auth/register` — new users join the root org as Viewer.

- **Show:** Dashboard login page (same). (Optional: show `apps/dashboard/src/app/core/auth/auth.interceptor.ts` if mentioning the interceptor.)
- Frontend stores the token in **localStorage** and sends `Authorization: Bearer <token>` on every request via an HTTP interceptor. On **401**, it clears the token and redirects to login.

- **Show:** `apps/api/src/app/app.module.ts` — where JwtAuthGuard and APP_GUARD are registered.
- Backend: a **global JwtAuthGuard** (registered as `APP_GUARD` in `app.module.ts`) protects all routes. `@Public()` decorator opts out login and register.

- **Show:** `apps/api/src/app/auth/jwt.strategy.ts` — `validate` method.
- The JWT strategy also **re-validates** the user exists in the database — so a deleted user's unexpired token is rejected.

- **Show:** Dashboard login page — use a demo credential button to log in as Owner (so you’re logged in for later sections).

---

## 4. RBAC and Access Control (~2.5 min)

- **Show:** `libs/data/src/role-permissions.ts`.
- **Three roles:** Owner, Admin, Viewer. **Nine permissions** (task CRUD, audit:read, org:create, org:read, user:read, user:role_update).

- **Show:** `libs/data/src/role-permissions.ts`.
- **Role-permission map:** **Owner** — all 9 permissions. **Admin** — same minus org:create (8). **Viewer** — task:read and org:read only (2).

- **Show:** `apps/api/src/app/tasks/tasks.controller.ts` — any handler with `@RequirePermissions(Permission.TaskCreate)`.
- Controllers use `@RequirePermissions(Permission.TaskCreate)` and a **PermissionsGuard** (in libs/auth) that checks the user's role against the map. One decorator, one guard — no per-endpoint custom logic.

- **Show:** `apps/api/src/app/organization/organization-scope.service.ts`.
- **Organization scoping** via `OrganizationScopeService`: **Viewers** see only their own organization's tasks. **Admins/Owners** see their org **plus direct children** (2-level hierarchy). All task queries filter by `organizationId IN (accessibleOrgIds)`.

- **Show:** Dashboard tasks page — logged in as Owner (e.g. 17 tasks across Root Org + Child Org).
- **Demo:** Log in as Owner — 17 tasks across Root Org + Child Org.

- **Show:** Dashboard tasks page — log out, log in as Viewer (12 tasks, Root Org only; no create/edit/delete buttons, no audit link).
- Log out, log in as Viewer — 12 tasks (Root Org only), no create/edit/delete buttons, no audit link.

---

## 5. API and Audit (~1 min)

- **Show:** `apps/api/src/app/tasks/tasks.controller.ts` — decorator stack on a route (e.g. `@Post`, `@RequirePermissions`, `@AuditAction`).
- **Task API:** Full CRUD at `/api/tasks`. Each route has `@RequirePermissions` and the service enforces org scoping. Soft deletes via `@DeleteDateColumn`.

- **Show:** `apps/api/src/app/tasks/tasks.controller.ts` (or briefly `organization.controller.ts`, `users.controller.ts`).
- **Additional APIs:** `/api/organizations` (list, create), `/api/users` (list, update role), `/api/auth/me` (profile update). All use the same RBAC guards and org scoping — same pattern, no special cases.

- **Show:** `apps/api/src/app/audit/audit.interceptor.ts` and/or `apps/api/src/app/audit/audit.service.ts`.
- **Audit logging:** A global `AuditInterceptor` (registered as `APP_INTERCEPTOR`) writes to the `audit_logs` table after successful actions annotated with `@AuditAction`. Database-backed, not just console.

- **Show:** Dashboard — Audit page in the UI (`apps/dashboard/src/app/features/audit/audit-page.component.ts` or route /audit).
- (Optional: point out audit entries in the UI.)

- **Show:** `apps/api/src/main.ts` or any DTO — e.g. `libs/data/src/dto/create-task.dto.ts` (class-validator decorators).
- **Input validation:** Global `ValidationPipe` with `whitelist: true` strips undeclared properties, preventing mass-assignment.

---

## 6. Frontend (~1.5 min)

- **Show:** Dashboard tasks page — `apps/dashboard/src/app/features/tasks/tasks-page.component.ts` or the running app.
- **State management:** I chose **Angular Signals** over NgRx or RxJS-based stores. Signals are Angular's built-in reactive primitive — no third-party dependencies, less boilerplate, and the reactive graph (tasks signal → computed filtered/sorted signals → template bindings) maps naturally to how a Kanban board works. Services expose `signal.asReadonly()` publicly; components derive state with `computed()`.

- **Show:** Dashboard tasks page — Kanban board in the browser. Create a task, drag between columns, drag within a column to reorder.
- **Kanban board** with CDK **drag-and-drop:** drag between columns changes status; drag within a column reorders. Uses **optimistic updates** — the UI updates immediately, syncs with the server in background. On error, reloads from API. Sort order uses a **midpoint algorithm** (average of neighbors) so no reindexing is needed.

- **Show:** Dashboard tasks page — show category filter, progress bar, role badge if visible.
- **Features:** category filter (Work/Personal), task completion progress bar with status counts, demo credential buttons on login, role badge in header, profile settings, user role management, organization management.

- **Show:** Dashboard — toggle dark mode, press `?` for shortcuts. Optionally open profile or Admin (user management).
- **Bonus features:** dark/light mode toggle (persisted to localStorage, falls back to `prefers-color-scheme`), keyboard shortcuts (N/T/?/Esc), responsive layout, ARIA labels and focus management.

- **Show:** `apps/dashboard/src/app/features/settings/profile-settings.component.ts` or `apps/dashboard/src/app/features/admin/admin-page.component.ts` (optional).
- (If you have time: briefly show the profile or user management page in the UI.)

---

## 7. Testing (~45 s)

- **Show:** Terminal — run `npm run ci` or `npx nx run-many -t test`. Have it ready so output is visible.
- **53 tests** across 9 suites, all passing:
  - **API (11):** Auth service unit tests. Tasks controller and Audit controller integration tests — full NestJS bootstrap with in-memory SQLite, login as different roles, verify RBAC.
  - **Auth lib (7):** Role-permission resolution for each role.
  - **Dashboard (35):** Login component, Tasks service, Task card, Tasks page — test form visibility by role, signal state, keyboard shortcuts.

- **Show:** Terminal — same (test output still visible).
- Backend integration tests use **supertest** with real JWT tokens — no mocked auth in tests either.

- **Show:** Terminal — same, or show `package.json` / CI config if you have one.
- CI runs **lint + typecheck + test + build** on every push.

---

## 8. Tradeoffs and Future Considerations (~1 min)

- **Show:** `README.md` — scroll to "Future Considerations" (or equivalent) section.
- **JWT storage:** Tokens are in localStorage. For production I'd use HTTP-only cookies with CSRF protection and refresh token rotation.

- **Show:** `README.md` — same section (or `libs/data/src/role-permissions.ts` for “static map”).
- **Static permissions:** Permissions are a TypeScript enum and the role-permission map is in code, not in the database. This is intentional — with three fixed roles, a static map is simpler, faster, and easier to test than a database-driven RBAC table. You can change a user's **role** at runtime (the user management page does this), which changes their effective permissions immediately. If the system needed custom roles or per-user permission overrides, I'd move the mapping to a `role_permissions` join table — that's what the "advanced role delegation" future consideration is about.

- **Show:** `README.md` — same section.
- **Org hierarchy:** 2-level (root + children). Deeper trees would need recursive CTE or a closure table.

- **Show:** `README.md` — same section.
- **Database:** SQLite is perfect for this demo. Production would use PostgreSQL.

- **Show:** `README.md` or `compose.yaml` in repo root.
- **Deployment:** I included a Docker Compose setup with Caddy reverse proxy — `docker compose up` runs the full stack. Not required by the spec, but it validates the architecture works end-to-end.

---

## 9. Outro (~15 s)

- **Show:** Repo root or `README.md` (setup instructions).
- **Setup:** `npm install`, copy `.env.example` to `.env` and set `JWT_SECRET`, then `npm run dev`. Seed data creates 4 users and 17 tasks on first run.

- **Show:** Any slide or repo root.
- Thank you for watching.

---

**Estimated total: ~10 min** (45s + 60s + 90s + 150s + 60s + 90s + 45s + 60s + 15s = 9 min 15 s)
