import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center px-4 relative overflow-hidden
                bg-slate-50 bg-grid-light dark:bg-navy-900 dark:bg-grid">
      <!-- Ambient glow orbs (dark mode only) -->
      <div class="hidden dark:block absolute top-1/4 -left-32 w-96 h-96 rounded-full opacity-[0.03]"
           style="background: radial-gradient(circle, #00b4d8 0%, transparent 70%)"></div>
      <div class="hidden dark:block absolute bottom-1/4 -right-32 w-96 h-96 rounded-full opacity-[0.02]"
           style="background: radial-gradient(circle, #ff6b35 0%, transparent 70%)"></div>

      <!-- Theme toggle -->
      <button
        (click)="theme.toggle()"
        class="absolute top-6 right-6 p-2.5 rounded-xl transition-all duration-200
               text-slate-500 hover:text-slate-700 hover:bg-slate-200
               dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-700"
        [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
      >
        @if (theme.isDark()) {
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clip-rule="evenodd" />
          </svg>
        } @else {
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
          </svg>
        }
      </button>

      <!-- Login card -->
      <div class="w-full max-w-md animate-fade-in">
        <div class="scan-line rounded-2xl p-8 transition-all duration-300
                    bg-white shadow-card-light border border-slate-200
                    dark:bg-navy-800/80 dark:shadow-card-dark dark:border-navy-600 dark:backdrop-blur-sm">

          <!-- Brand header -->
          <div class="text-center mb-8 animate-slide-up" style="animation-delay: 100ms; opacity: 0">
            <div class="inline-flex items-center gap-2 mb-3">
              <div class="w-2 h-2 rounded-full bg-accent-cyan animate-pulse-slow"></div>
              <span class="font-display text-xs font-semibold tracking-[0.25em] uppercase
                           text-slate-400 dark:text-slate-500">
                TurboVets
              </span>
              <div class="w-2 h-2 rounded-full bg-accent-cyan animate-pulse-slow" style="animation-delay: 1.5s"></div>
            </div>
            <h1 class="font-display text-3xl font-bold tracking-tight
                       text-slate-800 dark:text-slate-100">
              Secure Task Management
            </h1>
            <p class="mt-1 text-sm text-slate-500 dark:text-slate-500">
              Authenticate to access mission operations
            </p>
          </div>

          <!-- Form -->
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
            <div class="animate-slide-up" style="animation-delay: 200ms; opacity: 0">
              <label for="email"
                     class="block text-xs font-semibold tracking-wider uppercase mb-2
                            text-slate-500 dark:text-slate-400">
                Email
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="w-full px-4 py-3 rounded-xl text-sm font-body transition-all duration-200 outline-none
                       bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 input-glow-light
                       dark:bg-navy-700/50 dark:border-navy-500 dark:text-slate-100 dark:placeholder-slate-600 dark:input-glow"
                placeholder="operator@turbovets.com"
              />
              @if (form.get('email')?.invalid && form.get('email')?.touched) {
                <p class="text-red-500 dark:text-red-400 text-xs mt-1.5 font-medium">Valid email required</p>
              }
            </div>

            <div class="animate-slide-up" style="animation-delay: 300ms; opacity: 0">
              <label for="password"
                     class="block text-xs font-semibold tracking-wider uppercase mb-2
                            text-slate-500 dark:text-slate-400">
                Password
              </label>
              <input
                id="password"
                type="password"
                formControlName="password"
                class="w-full px-4 py-3 rounded-xl text-sm font-body transition-all duration-200 outline-none
                       bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 input-glow-light
                       dark:bg-navy-700/50 dark:border-navy-500 dark:text-slate-100 dark:placeholder-slate-600 dark:input-glow"
                placeholder="&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;&#8226;"
              />
              @if (form.get('password')?.invalid && form.get('password')?.touched) {
                <p class="text-red-500 dark:text-red-400 text-xs mt-1.5 font-medium">Password must be at least 6 characters</p>
              }
            </div>

            @if (errorMessage) {
              <div role="alert" class="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium
                          bg-red-50 text-red-600 border border-red-200
                          dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
                {{ errorMessage }}
              </div>
            }

            <div class="animate-slide-up" style="animation-delay: 400ms; opacity: 0">
              <button
                type="submit"
                [disabled]="form.invalid || loading"
                class="w-full py-3 px-4 rounded-xl text-sm font-semibold tracking-wide uppercase transition-all duration-200
                       bg-accent-cyan-dim text-white hover:bg-accent-cyan disabled:opacity-40 disabled:cursor-not-allowed
                       hover:shadow-glow-cyan active:scale-[0.98]"
              >
                @if (loading) {
                  <span class="inline-flex items-center gap-2">
                    <svg class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Authenticating...
                  </span>
                } @else {
                  Authenticate
                }
              </button>
            </div>

            <p class="text-center text-sm text-slate-500 dark:text-slate-500">
              New user?
              <a routerLink="/register" class="font-medium text-accent-cyan hover:text-accent-cyan-dim">
                Create account
              </a>
            </p>
          </form>

          <!-- Demo credentials -->
          <div class="mt-6 pt-5 border-t animate-slide-up
                      border-slate-100 dark:border-navy-600"
               style="animation-delay: 500ms; opacity: 0">
            <p class="text-xs text-center mb-3
                      text-slate-400 dark:text-slate-600">
              Demo credentials
            </p>
            <div class="grid grid-cols-3 gap-2 text-center">
              <button type="button" (click)="fillDemo('owner')"
                      class="px-2 py-1.5 rounded-lg text-xs transition-colors
                             bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700
                             dark:bg-navy-700/50 dark:text-slate-500 dark:hover:bg-navy-600 dark:hover:text-slate-300">
                <span class="block font-mono font-medium text-accent-cyan-dim dark:text-accent-cyan">Owner</span>
              </button>
              <button type="button" (click)="fillDemo('admin')"
                      class="px-2 py-1.5 rounded-lg text-xs transition-colors
                             bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700
                             dark:bg-navy-700/50 dark:text-slate-500 dark:hover:bg-navy-600 dark:hover:text-slate-300">
                <span class="block font-mono font-medium text-accent-cyan-dim dark:text-accent-cyan">Admin</span>
              </button>
              <button type="button" (click)="fillDemo('viewer')"
                      class="px-2 py-1.5 rounded-lg text-xs transition-colors
                             bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700
                             dark:bg-navy-700/50 dark:text-slate-500 dark:hover:bg-navy-600 dark:hover:text-slate-300">
                <span class="block font-mono font-medium text-accent-cyan-dim dark:text-accent-cyan">Viewer</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <p class="mt-6 text-center text-xs animate-slide-up
                  text-slate-400 dark:text-slate-600"
           style="animation-delay: 600ms; opacity: 0">
          Secured with JWT &middot; Role-Based Access Control
        </p>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  loading = false;
  errorMessage = '';

  theme = inject(ThemeService);
  private auth = inject(AuthService);
  private router = inject(Router);

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMessage = '';
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Invalid credentials';
      },
      complete: () => (this.loading = false),
    });
  }

  fillDemo(role: 'owner' | 'admin' | 'viewer') {
    const creds: Record<string, { email: string; password: string }> = {
      owner: { email: 'owner@example.com', password: 'owner123' },
      admin: { email: 'admin@example.com', password: 'admin123' },
      viewer: { email: 'viewer@example.com', password: 'viewer123' },
    };
    this.form.setValue(creds[role]);
  }
}
