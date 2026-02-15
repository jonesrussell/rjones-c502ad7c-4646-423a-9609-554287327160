export enum UserRole {
  Owner = 'owner',
  Admin = 'admin',
  Viewer = 'viewer',
}

export function isPrivilegedRole(role: string): boolean {
  return role === UserRole.Owner || role === UserRole.Admin;
}
