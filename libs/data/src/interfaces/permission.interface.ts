/** Permission strings used with @RequirePermissions and PermissionsGuard. */
export enum Permission {
  TaskCreate = 'task:create',
  TaskRead = 'task:read',
  TaskUpdate = 'task:update',
  TaskDelete = 'task:delete',
  AuditLogRead = 'audit:read',
  OrgCreate = 'org:create',
  OrgRead = 'org:read',
  UserRead = 'user:read',
  UserRoleUpdate = 'user:role_update',
}
