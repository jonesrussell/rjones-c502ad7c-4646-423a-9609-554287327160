import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UsersService, UserListItem } from '../../core/users.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-users-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-900">
      <header class="border-b bg-white dark:bg-navy-800 dark:border-navy-600">
        <div class="max-w-4xl mx-auto px-4 py-4">
          <div class="flex items-center justify-between">
            <h1 class="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
              User management
            </h1>
            <a routerLink="/tasks" class="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
              Back to tasks
            </a>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-4xl w-full mx-auto px-4 py-6">
        <div class="rounded-xl p-6 bg-white dark:bg-navy-800 dark:border dark:border-navy-600 shadow-sm">
          <h2 class="font-display text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-4">
            Users in your organization
          </h2>
          @if (loading()) {
            <p class="text-sm text-slate-500 dark:text-slate-400">Loading...</p>
          } @else {
            <ul class="space-y-3">
              @for (u of users(); track u.id) {
                <li class="flex items-center justify-between py-3 border-b dark:border-navy-600 last:border-0">
                  <div>
                    <span class="font-medium text-slate-800 dark:text-slate-100">{{ u.email }}</span>
                    <span class="ml-2 text-xs px-1.5 py-0.5 rounded
                               {{ roleClass(u.role) }}">{{ u.role }}</span>
                  </div>
                  @if (canChangeRole(u)) {
                    <select
                      [ngModel]="u.role"
                      (ngModelChange)="onRoleChange(u, $event)"
                      class="px-2.5 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-navy-700 border dark:border-navy-500 text-slate-800 dark:text-slate-100"
                    >
                      <option value="owner">Owner</option>
                      <option value="admin">Admin</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  }
                </li>
              }
            </ul>
          }
        </div>
      </main>
    </div>
  `,
})
export class UsersSettingsComponent implements OnInit {
  private usersSvc = inject(UsersService);
  auth = inject(AuthService);

  users = signal<UserListItem[]>([]);
  loading = signal(true);

  canChangeRole(u: UserListItem): boolean {
    const role = this.auth.currentUser()?.role;
    if (role !== 'owner' && role !== 'admin') return false;
    if (u.id === this.auth.currentUser()?.id) return false;
    if (u.role === 'owner' && role !== 'owner') return false;
    return true;
  }

  roleClass(role: string): string {
    switch (role) {
      case 'owner':
        return 'bg-accent-orange/10 text-accent-orange';
      case 'admin':
        return 'bg-accent-cyan/10 text-accent-cyan';
      default:
        return 'bg-slate-100 dark:bg-navy-600 text-slate-500 dark:text-slate-400';
    }
  }

  ngOnInit() {
    this.usersSvc.list().subscribe({
      next: (list: UserListItem[]) => {
        this.users.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onRoleChange(u: UserListItem, newRole: string) {
    if (newRole === u.role) return;
    this.usersSvc.updateRole(u.id, newRole).subscribe({
      next: (updated: UserListItem) => {
        this.users.update((list: UserListItem[]) =>
          list.map((x) => (x.id === u.id ? { ...x, role: updated.role } : x))
        );
      },
      error: () => {
        this.users.update((list: UserListItem[]) =>
          list.map((x) => (x.id === u.id ? { ...x, role: u.role } : x))
        );
      },
    });
  }
}
