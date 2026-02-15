import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-900">
      <header class="border-b bg-white dark:bg-navy-800 dark:border-navy-600">
        <div class="max-w-4xl mx-auto px-4 py-4">
          <div class="flex items-center justify-between">
            <h1 class="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
              Profile
            </h1>
            <a routerLink="/tasks" class="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
              Back to tasks
            </a>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
        <div class="rounded-xl p-6 bg-white dark:bg-navy-800 dark:border dark:border-navy-600 shadow-sm">
          <h2 class="font-display text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-4">
            Update profile
          </h2>
          <form [formGroup]="profileForm" (ngSubmit)="onProfileSubmit()" class="space-y-4 max-w-md">
            <div>
              <label for="email" class="block text-xs font-semibold uppercase mb-1 text-slate-500 dark:text-slate-400">Email</label>
              <input id="email" formControlName="email" type="email"
                     class="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none bg-slate-50 dark:bg-navy-700 border dark:border-navy-500 text-slate-800 dark:text-slate-100" />
              @if (profileForm.get('email')?.invalid && profileForm.get('email')?.touched) {
                <p class="text-xs text-red-500 mt-1">Valid email required</p>
              }
            </div>
            <button type="submit" [disabled]="profileForm.invalid || profileForm.pristine || saving()"
                    class="px-4 py-2 rounded-xl text-sm font-semibold bg-accent-cyan-dim text-white hover:bg-accent-cyan disabled:opacity-40">
              @if (saving()) { Saving... } @else { Save profile }
            </button>
          </form>
          @if (profileMessage()) {
            <p class="mt-2 text-sm" [class.text-green-600]="profileSuccess()" [class.text-red-500]="!profileSuccess()">{{ profileMessage() }}</p>
          }
        </div>

        <div class="rounded-xl p-6 bg-white dark:bg-navy-800 dark:border dark:border-navy-600 shadow-sm">
          <h2 class="font-display text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-4">
            Change password
          </h2>
          <form [formGroup]="passwordForm" (ngSubmit)="onPasswordSubmit()" class="space-y-4 max-w-md">
            <div>
              <label for="current" class="block text-xs font-semibold uppercase mb-1 text-slate-500 dark:text-slate-400">Current password</label>
              <input id="current" formControlName="currentPassword" type="password"
                     class="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none bg-slate-50 dark:bg-navy-700 border dark:border-navy-500 text-slate-800 dark:text-slate-100" />
            </div>
            <div>
              <label for="new" class="block text-xs font-semibold uppercase mb-1 text-slate-500 dark:text-slate-400">New password</label>
              <input id="new" formControlName="password" type="password"
                     class="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none bg-slate-50 dark:bg-navy-700 border dark:border-navy-500 text-slate-800 dark:text-slate-100" />
              @if (passwordForm.get('password')?.invalid && passwordForm.get('password')?.touched) {
                <p class="text-xs text-red-500 mt-1">Min 8 characters</p>
              }
            </div>
            <button type="submit" [disabled]="passwordForm.invalid || saving()"
                    class="px-4 py-2 rounded-xl text-sm font-semibold bg-accent-cyan-dim text-white hover:bg-accent-cyan disabled:opacity-40">
              @if (saving()) { Saving... } @else { Change password }
            </button>
          </form>
          @if (passwordMessage()) {
            <p class="mt-2 text-sm" [class.text-green-600]="passwordSuccess()" [class.text-red-500]="!passwordSuccess()">{{ passwordMessage() }}</p>
          }
        </div>
      </main>
    </div>
  `,
})
export class ProfileSettingsComponent {
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  saving = signal(false);
  profileMessage = signal('');
  profileSuccess = signal(false);
  passwordMessage = signal('');
  passwordSuccess = signal(false);

  profileForm = this.fb.nonNullable.group({
    email: [this.auth.currentUser()?.email ?? '', [Validators.required, Validators.email]],
  });

  passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  onProfileSubmit() {
    const v = this.profileForm.getRawValue();
    if (v.email === this.auth.currentUser()?.email) return;
    this.saving.set(true);
    this.profileMessage.set('');
    this.auth.updateProfile({ email: v.email }).subscribe({
      next: () => {
        this.profileMessage.set('Profile updated.');
        this.profileSuccess.set(true);
        this.saving.set(false);
      },
      error: (err) => {
        this.profileMessage.set(err.error?.message ?? 'Update failed');
        this.profileSuccess.set(false);
        this.saving.set(false);
      },
    });
  }

  onPasswordSubmit() {
    const v = this.passwordForm.getRawValue();
    this.saving.set(true);
    this.passwordMessage.set('');
    this.auth.updateProfile({ password: v.password, currentPassword: v.currentPassword }).subscribe({
      next: () => {
        this.passwordMessage.set('Password updated.');
        this.passwordSuccess.set(true);
        this.passwordForm.reset({ currentPassword: '', password: '' });
        this.saving.set(false);
      },
      error: (err) => {
        this.passwordMessage.set(err.error?.message ?? 'Password change failed');
        this.passwordSuccess.set(false);
        this.saving.set(false);
      },
    });
  }
}
