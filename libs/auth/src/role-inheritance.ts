import { UserRole } from '@turbovets-stms/data';
import { Permission } from './permissions.enum';

/** Maps each role to its list of permissions (Owner has org:create; Admin does not). */
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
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

/**
 * Returns all permissions granted to the given role (role inheritance / permission set).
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
