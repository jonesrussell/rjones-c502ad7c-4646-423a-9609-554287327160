import { UserRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { getEffectivePermissions, hasPermission } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { Permission } from './permissions.enum';

describe('role-inheritance', () => {
  describe('getEffectivePermissions', () => {
    it('Owner should have all permissions', () => {
      const perms = getEffectivePermissions(UserRole.Owner);
      expect(perms).toContain(Permission.TaskCreate);
      expect(perms).toContain(Permission.TaskRead);
      expect(perms).toContain(Permission.TaskUpdate);
      expect(perms).toContain(Permission.TaskDelete);
      expect(perms).toContain(Permission.AuditLogRead);
    });

    it('Admin should have task and audit permissions', () => {
      const perms = getEffectivePermissions(UserRole.Admin);
      expect(perms).toContain(Permission.TaskCreate);
      expect(perms).toContain(Permission.TaskDelete);
      expect(perms).toContain(Permission.AuditLogRead);
    });

    it('Viewer should have TaskRead and OrgRead', () => {
      const perms = getEffectivePermissions(UserRole.Viewer);
      expect(perms).toEqual([Permission.TaskRead, Permission.OrgRead]);
    });
  });

  describe('hasPermission', () => {
    it('Viewer cannot create tasks', () => {
      expect(hasPermission(UserRole.Viewer, Permission.TaskCreate)).toBe(false);
    });

    it('Viewer can read tasks', () => {
      expect(hasPermission(UserRole.Viewer, Permission.TaskRead)).toBe(true);
    });

    it('Admin can delete tasks', () => {
      expect(hasPermission(UserRole.Admin, Permission.TaskDelete)).toBe(true);
    });

    it('Admin can access audit log', () => {
      expect(hasPermission(UserRole.Admin, Permission.AuditLogRead)).toBe(true);
    });
  });
});
