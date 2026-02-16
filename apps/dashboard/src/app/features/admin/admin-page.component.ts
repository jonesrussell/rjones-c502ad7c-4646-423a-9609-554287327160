import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UsersService, UserListItem } from '../../core/users.service';
import { OrganizationsService, Organization } from '../../core/organizations.service';
import { AuthService } from '../../core/auth/auth.service';
import {
  UserRole,
  Permission,
  ALL_ROLES,
  ALL_PERMISSIONS,
  getEffectivePermissions,
  hasPermission,
  isPrivilegedRole,
} from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { getRoleBadgeClasses } from '../../core/role-utils';

/**
 * Combined admin page: role-permissions reference table, user management
 * with per-user permission chips, and organization management.
 */
@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-page.component.html',
})
export class AdminPageComponent implements OnInit {
  private usersSvc = inject(UsersService);
  private orgsSvc = inject(OrganizationsService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  // Role-permissions reference data (static, no API call)
  allRoles = ALL_ROLES;
  allPermissions = ALL_PERMISSIONS;

  // Users state
  users = signal<UserListItem[]>([]);
  usersLoading = signal(true);

  // Orgs state
  orgs = signal<Organization[]>([]);
  orgsLoading = signal(true);
  creatingOrg = signal(false);
  createOrgError = signal('');

  orgForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
  });

  ngOnInit() {
    this.usersSvc.list().subscribe({
      next: (list) => { this.users.set(list); this.usersLoading.set(false); },
      error: () => this.usersLoading.set(false),
    });
    this.orgsSvc.list().subscribe({
      next: (list) => { this.orgs.set(list); this.orgsLoading.set(false); },
      error: () => this.orgsLoading.set(false),
    });
  }

  // --- Permissions helpers ---

  roleHasPermission(role: string, perm: Permission): boolean {
    return hasPermission(role as UserRole, perm);
  }

  getUserPermissions(role: string): Permission[] {
    return getEffectivePermissions(role as UserRole);
  }

  /** Format 'task:create' → 'task:create' (keep as-is, already readable). */
  formatPermission(perm: Permission): string {
    return perm;
  }

  roleClass(role: string): string {
    return getRoleBadgeClasses(role);
  }

  // --- User management ---

  canChangeRole(u: UserListItem): boolean {
    const role = this.auth.currentUser()?.role ?? '';
    if (!isPrivilegedRole(role)) return false;
    if (u.id === this.auth.currentUser()?.id) return false;
    if (u.role === 'owner' && role !== 'owner') return false;
    return true;
  }

  onRoleChange(u: UserListItem, newRole: string) {
    if (newRole === u.role) return;
    this.usersSvc.updateRole(u.id, newRole).subscribe({
      next: (updated) => {
        this.users.update((list) =>
          list.map((x) => (x.id === u.id ? { ...x, role: updated.role } : x))
        );
      },
      error: () => {
        this.users.update((list) =>
          list.map((x) => (x.id === u.id ? { ...x, role: u.role } : x))
        );
      },
    });
  }

  // --- Org management ---

  canCreateOrg(): boolean {
    return this.auth.currentUser()?.role === 'owner';
  }

  onCreateOrg() {
    if (this.orgForm.invalid) return;
    this.creatingOrg.set(true);
    this.createOrgError.set('');
    const name = this.orgForm.getRawValue().name;
    if (!name) return;
    this.orgsSvc.create({ name }).subscribe({
      next: (org) => {
        this.orgs.update((list) => [...list, org]);
        this.orgForm.reset({ name: '' });
        this.creatingOrg.set(false);
      },
      error: (err) => {
        this.createOrgError.set(err.error?.message || 'Failed to create organization');
        this.creatingOrg.set(false);
      },
    });
  }
}
