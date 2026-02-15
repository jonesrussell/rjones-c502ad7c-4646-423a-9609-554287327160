import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrganizationsService } from '../../core/organizations.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-organizations-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-900">
      <header class="border-b bg-white dark:bg-navy-800 dark:border-navy-600">
        <div class="max-w-4xl mx-auto px-4 py-4">
          <div class="flex items-center justify-between">
            <h1 class="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
              Organizations
            </h1>
            <a routerLink="/tasks"
               class="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
              Back to tasks
            </a>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
        @if (canCreateOrg()) {
          <div class="rounded-xl p-6 bg-white dark:bg-navy-800 dark:border dark:border-navy-600 shadow-sm">
            <h2 class="font-display text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-4">
              Create child organization
            </h2>
            <form [formGroup]="form" (ngSubmit)="onCreate()" class="flex flex-wrap items-end gap-3">
              <div class="flex-1 min-w-[200px]">
                <label for="org-name" class="block text-xs font-semibold uppercase mb-1 text-slate-500 dark:text-slate-400">
                  Name
                </label>
                <input
                  id="org-name"
                  formControlName="name"
                  class="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none bg-slate-50 dark:bg-navy-700 border dark:border-navy-500 text-slate-800 dark:text-slate-100"
                  placeholder="New team or division"
                />
              </div>
              <button
                type="submit"
                [disabled]="form.invalid || creating()"
                class="px-5 py-2.5 rounded-xl text-sm font-semibold bg-accent-cyan-dim text-white hover:bg-accent-cyan disabled:opacity-40"
              >
                @if (creating()) { Creating... } @else { Create }
              </button>
            </form>
            @if (createError()) {
              <p class="mt-2 text-sm text-red-500 dark:text-red-400">{{ createError() }}</p>
            }
          </div>
        }

        <div class="rounded-xl p-6 bg-white dark:bg-navy-800 dark:border dark:border-navy-600 shadow-sm">
          <h2 class="font-display text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-4">
            Your organizations
          </h2>
          @if (loading()) {
            <p class="text-sm text-slate-500 dark:text-slate-400">Loading...</p>
          } @else {
            <ul class="space-y-2">
              @for (org of orgs(); track org.id) {
                <li class="flex items-center justify-between py-2 border-b dark:border-navy-600 last:border-0">
                  <span class="font-medium text-slate-800 dark:text-slate-100">{{ org.name }}</span>
                  @if (org.parentId) {
                    <span class="text-xs text-slate-500 dark:text-slate-400">Child org</span>
                  } @else {
                    <span class="text-xs text-accent-orange dark:text-accent-orange">Root</span>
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
export class OrganizationsSettingsComponent implements OnInit {
  private orgsSvc = inject(OrganizationsService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  orgs = signal<{ id: string; name: string; parentId: string | null }[]>([]);
  loading = signal(true);
  creating = signal(false);
  createError = signal('');

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
  });

  canCreateOrg(): boolean {
    return this.auth.currentUser()?.role === 'owner';
  }

  ngOnInit() {
    this.orgsSvc.list().subscribe({
      next: (list) => {
        this.orgs.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onCreate() {
    if (this.form.invalid) return;
    this.creating.set(true);
    this.createError.set('');
    const name = this.form.getRawValue().name;
    if (!name) return;
    this.orgsSvc.create({ name }).subscribe({
      next: (org) => {
        this.orgs.update((list) => [...list, org]);
        this.form.reset({ name: '' });
        this.creating.set(false);
      },
      error: (err) => {
        this.createError.set(err.error?.message || 'Failed to create organization');
        this.creating.set(false);
      },
    });
  }
}
