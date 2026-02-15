/** User role for RBAC. Owner has org:create; Admin has same task/audit permissions; Viewer is read-only for tasks. */
export enum UserRole {
  Owner = 'owner',
  Admin = 'admin',
  Viewer = 'viewer',
}

/** True if role is Owner or Admin (e.g. can access audit log). */
export function isPrivilegedRole(role: string): boolean {
  return role === UserRole.Owner || role === UserRole.Admin;
}
