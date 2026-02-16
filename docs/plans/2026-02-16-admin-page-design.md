# Admin Page — Combined Users + Orgs + Permissions

## Summary

Merge the separate Users (`/settings/users`) and Organizations (`/settings/organizations`) pages into a single Admin page at `/admin`. Add a role-permissions reference table and per-user permission badge chips to make the RBAC model visible in the UI.

## Route

`/admin` — replaces `/settings/users` and `/settings/organizations`. Profile stays at `/settings/profile`.

## Layout

Three stacked cards in a single scrolling page (`max-w-4xl` container, matching existing settings page styling).

### Section 1: Role Permissions Reference

Static table rendered from the `ROLE_PERMISSIONS` map (imported from shared lib). No API call. Rows = roles (Owner, Admin, Viewer). Columns = all 9 permissions. Checkmarks or colored dots for granted permissions.

### Section 2: Users

Existing user list with role badge and role-change dropdown. Added: small permission badge chips per user showing their effective permissions via `getEffectivePermissions(role)`. Chips update reactively when role changes.

### Section 3: Organizations

Existing org list with Root/Child labels. Create-org form (Owner only). No logic changes.

## Files Changed

- **Create:** `apps/dashboard/src/app/features/admin/admin-page.component.ts` + `.html`
- **Delete:** `apps/dashboard/src/app/features/settings/users-settings.component.ts`
- **Delete:** `apps/dashboard/src/app/features/settings/organizations-settings.component.ts`
- **Modify:** `apps/dashboard/src/app/app.routes.ts` — replace two routes with one `/admin` route
- **Modify:** `apps/dashboard/src/app/features/tasks/tasks-page.component.html` — update nav links (Users + Orgs → single Admin link)

## Files Unchanged

- `UsersService`, `OrganizationsService` — no changes
- `ProfileSettingsComponent` — stays at `/settings/profile`
- Backend APIs — no changes
- Existing tests for other components
