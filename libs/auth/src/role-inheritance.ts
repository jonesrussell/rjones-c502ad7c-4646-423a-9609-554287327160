import { UserRole } from '@turbovets-stms/data';
import { Permission } from './permissions.enum';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.Owner]: [
    Permission.TaskCreate,
    Permission.TaskRead,
    Permission.TaskUpdate,
    Permission.TaskDelete,
    Permission.AuditLogRead,
  ],
  [UserRole.Admin]: [
    Permission.TaskCreate,
    Permission.TaskRead,
    Permission.TaskUpdate,
    Permission.TaskDelete,
    Permission.AuditLogRead,
  ],
  [UserRole.Viewer]: [Permission.TaskRead],
};

export function getEffectivePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function hasPermission(
  role: UserRole,
  permission: Permission
): boolean {
  return getEffectivePermissions(role).includes(permission);
}
