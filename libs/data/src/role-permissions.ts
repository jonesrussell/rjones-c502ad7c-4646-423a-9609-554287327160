import { UserRole } from './interfaces/role.interface';
import { Permission } from './interfaces/permission.interface';

/** Maps each role to its granted permissions. Shared by API (guards) and dashboard (UI). */
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.Owner]: [
    Permission.TaskCreate,
    Permission.TaskRead,
    Permission.TaskUpdate,
    Permission.TaskDelete,
    Permission.AuditLogRead,
    Permission.OrgCreate,
    Permission.OrgRead,
    Permission.UserRead,
    Permission.UserRoleUpdate,
  ],
  [UserRole.Admin]: [
    Permission.TaskCreate,
    Permission.TaskRead,
    Permission.TaskUpdate,
    Permission.TaskDelete,
    Permission.AuditLogRead,
    Permission.OrgRead,
    Permission.UserRead,
    Permission.UserRoleUpdate,
  ],
  [UserRole.Viewer]: [Permission.TaskRead, Permission.OrgRead],
};

/** All roles in display order. */
export const ALL_ROLES: UserRole[] = [UserRole.Owner, UserRole.Admin, UserRole.Viewer];

/** All permissions in display order. */
export const ALL_PERMISSIONS: Permission[] = Object.values(Permission);

/**
 * Returns all permissions granted to the given role.
 * @param role - Owner, Admin, or Viewer
 * @returns Array of permission strings
 */
export function getEffectivePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

/**
 * Checks whether the role has the given permission.
 * @param role - User role
 * @param permission - Required permission (e.g. task:create)
 * @returns true if the role includes the permission
 */
export function hasPermission(
  role: UserRole,
  permission: Permission
): boolean {
  return getEffectivePermissions(role).includes(permission);
}
