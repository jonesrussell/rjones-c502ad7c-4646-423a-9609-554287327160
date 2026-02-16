import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center px-4 relative overflow-hidden
                bg-slate-50 bg-grid-light dark:bg-navy-900 dark:bg-grid">
      <button
        (click)="theme.toggle()"
        class="absolute top-6 right-6 p-2.5 rounded-xl transition-all duration-200
               text-slate-500 hover:text-slate-700 hover:bg-slate-200
               dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-700"
        [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
      >
        @if (theme.isDark()) {
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd" />
          </svg>
        } @else {
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
          </svg>
        }
      </button>

      <div class="w-full max-w-md animate-fade-in">
        <div class="scan-line rounded-2xl p-8 transition-all duration-300
                    bg-white shadow-card-light border border-slate-200
                    dark:bg-navy-800/80 dark:shadow-card-dark dark:border-navy-600 dark:backdrop-blur-sm">

          <div class="text-center mb-8 animate-slide-up" style="animation-delay: 100ms; opacity: 0">
            <h1 class="font-display text-3xl font-bold tracking-tight
                       text-slate-800 dark:text-slate-100">
              Create account
            </h1>
            <p class="mt-1 text-sm text-slate-500 dark:text-slate-500">
              Join the task management system
            </p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
            <div>
              <label for="email"
                     class="block text-xs font-semibold tracking-wider uppercase mb-2
                            text-slate-500 dark:text-slate-400">
                Email
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200
                       bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400
                       dark:bg-navy-700/50 dark:border-navy-500 dark:text-slate-100 dark:placeholder-slate-600"
                placeholder="you@example.com"
              />
              @if (form.get('email')?.invalid && form.get('email')?.touched) {
                <p class="text-red-500 dark:text-red-400 text-xs mt-1.5 font-medium">Valid email required</p>
              }
            </div>

            <div>
              <label for="password"
                     class="block text-xs font-semibold tracking-wider uppercase mb-2
                            text-slate-500 dark:text-slate-400">
                Password
              </label>
              <input
                id="password"
                type="password"
                formControlName="password"
                class="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200
                       bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400
                       dark:bg-navy-700/50 dark:border-navy-500 dark:text-slate-100 dark:placeholder-slate-600"
                placeholder="Min 8 characters"
              />
              @if (form.get('password')?.invalid && form.get('password')?.touched) {
                <p class="text-red-500 dark:text-red-400 text-xs mt-1.5 font-medium">Password must be at least 8 characters</p>
              }
            </div>

            @if (errorMessage) {
              <div role="alert" class="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium
                          bg-red-50 text-red-600 border border-red-200
                          dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20">
                {{ errorMessage }}
              </div>
            }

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
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                  Creating account...
                </span>
              } @else {
                Create account
              }
            </button>
          </form>

          <p class="mt-6 text-center text-sm text-slate-500 dark:text-slate-500">
            Already have an account?
            <a routerLink="/login" class="font-medium text-accent-cyan hover:text-accent-cyan-dim">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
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
    this.auth.register(email, password).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Registration failed';
      },
      complete: () => (this.loading = false),
    });
  }
}
