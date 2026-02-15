# Video Presentation Script — Secure Task Management System

Use this as your narration script and run sheet for the submission video (up to 10 minutes). Optional **[Show: …]** cues indicate when to screen-share the repo or running app.

---

## 1. Intro (≈1 min)

- This is the **Secure Task Management System** for the full-stack coding challenge.
- Stack: **NX monorepo**, **NestJS** backend with TypeORM and SQLite, **Angular** frontend with TailwindCSS.
- The system lets users manage tasks with **role-based access**: only authorized users can see and change data based on their **role** and **organization hierarchy**.
- [Show: README or repo root — project name and stack.]

---

## 2. Architecture (≈1–2 min)

- The repo is an **NX workspace** with:
  - **apps/api** — NestJS backend (TypeORM, SQLite, Passport JWT).
  - **apps/dashboard** — Angular frontend (Tailwind, CDK drag-drop).
  - **libs/data** — Shared TypeScript interfaces and DTOs (User, Task, Role, Permission, CreateTaskDto, etc.) used by both API and dashboard.
  - **libs/auth** — Reusable RBAC: guards, decorators, and role–permission mapping so the API can enforce access in one place.
- Rationale: a single source of truth for types and permissions keeps the API and UI in sync and avoids duplication.
- [Show: NX project graph or folder tree — apps and libs.]

---

## 3. Authentication (≈2 min)

- There is **no mock auth**. We use **real JWT authentication**.
- **Login:** user submits email and password to `POST /api/auth/login`. The backend validates with bcrypt and returns an **access_token** and user object.
- The frontend stores the token in **localStorage** and sends **Authorization: Bearer &lt;token&gt;** on **every** API request via an HTTP interceptor.
- On the backend, a **global JwtAuthGuard** protects all routes. Routes that must be public (login, register) are marked with **@Public()** so the guard skips JWT validation there.
- If the server returns **401**, the frontend clears the token and redirects to login.
- [Show: auth.service.ts and auth.interceptor.ts in the dashboard; login flow in browser. Then app.module.ts and jwt-auth.guard.ts in the API.]

---

## 4. RBAC and access control (≈2–3 min)

- **Roles:** Owner, Admin, Viewer. **Permissions** include task:create, task:read, task:update, task:delete, audit:read, org:create, org:read, user:read, user:role_update.
- **Role inheritance** lives in **libs/auth**: a map from each role to its permission list. Owner has all permissions including org:create; Admin has the same except org:create; Viewer has only task:read and org:read.
- Controllers use **@RequirePermissions(Permission.TaskCreate)** (or similar) and a **PermissionsGuard** that checks the JWT user’s role against that list. **@Roles(UserRole.Owner, UserRole.Admin)** and **RolesGuard** restrict the audit log to Owner and Admin.
- **Organization scoping:** an **OrganizationScopeService** returns the list of organization IDs the user can access. **Viewers** see only their own organization. **Admins and Owners** see their org **plus direct children** (2-level hierarchy). All task listing and single-task access filter by this list.
- So a Viewer only sees tasks in their org and cannot create, edit, or delete. An Owner or Admin sees their org and child orgs and has full task CRUD and audit log access.
- [Show: role-inheritance.ts and PermissionsGuard; OrganizationScopeService and tasks.service.ts (findAll / findOne). Optional: log in as owner vs viewer and show different task lists.]

---

## 5. API and audit (≈1 min)

- **Task API:** POST /tasks (create), GET /tasks (list, org-scoped), GET /tasks/:id, PUT /tasks/:id, DELETE /tasks/:id. Each route has the right **@RequirePermissions** and the service uses **getAccessibleOrgIdsForUser** so results are scoped.
- **Audit:** GET /audit-log is restricted to **Owner and Admin** via **@Roles**. The **AuditInterceptor** runs after successful handler execution: if the handler has **@AuditAction('task:create')** (or similar), it writes an entry to the **audit_logs** table (userId, organizationId, action, resource, optional metadata). So we have basic audit logging in the **database**, not just console or file.
- [Show: tasks.controller.ts and audit.controller.ts; AuditInterceptor and audit.service.ts.]

---

## 6. Frontend (≈1–2 min)

- **Login UI** posts to the backend and, on success, stores the JWT and user and navigates to the task dashboard.
- The **task dashboard** supports create, edit, and delete; **category filter** (Work / Personal); **drag-and-drop** between columns to change status and within a column to reorder (status and order are sent via PUT to the API).
- Layout is **responsive** (e.g. columns stack on mobile, three columns on desktop). State is managed with **Angular Signals** (tasks, loading, current user, theme).
- **Bonus:** task completion is shown with a **progress bar** and status counts; **dark/light mode** toggle with persistence; **keyboard shortcuts** (e.g. N for new task, T for theme, ? for shortcuts).
- [Show: login page, then tasks page — create a task, drag between columns, toggle theme or open shortcuts.]

---

## 7. Tradeoffs and unfinished areas (≈1 min)

- **Repo naming:** The spec asks for a repo name like *firstnameLetter-lastname-uuid*. The recommended name is **rjones-&lt;uuid&gt;** (see README); the actual rename is done in the host (GitHub/GitLab) and the local remote updated.
- **JWT storage:** Tokens are in **localStorage**. For production I’d use **HTTP-only cookies**, **CSRF protection**, and **refresh tokens** with rotation.
- **RBAC:** Permission checks run per request; for higher load or dynamic roles, **caching** (e.g. by userId and role version) would help.
- **Org hierarchy:** The implementation is **2-level** (root and children). Deeper trees would need something like a recursive CTE or a closure table.
- **Code comments:** JSDoc has been added to the public API surface (controllers, services, guards, libs) for maintainability and IDE support.
- [Show: README “Future Considerations” or “Repository name” section if desired.]

---

## 8. Outro (≈30 s)

- **Setup:** See the README for prerequisites, `.env` (JWT_SECRET, DATABASE_PATH, PORT), and how to run the API and dashboard (`npm run dev` or `npx nx serve api` / `npx nx serve dashboard`).
- **Tests:** `npm test` runs Jest for the API, auth lib, and dashboard.
- Thank you for watching.
