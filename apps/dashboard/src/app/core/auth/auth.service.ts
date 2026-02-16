import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError, of } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

import type { User, AuthResponseDto } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

const TOKEN_KEY = 'jwt_token';
const USER_KEY = 'user';

export type { User };

/**
 * Authentication: login, register, logout, current user and token (Signals). Token and user stored in localStorage; auth interceptor attaches Bearer token to requests.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private tokenSignal = signal<string | null>(this.getStoredToken());
  private userSignal = signal<User | null>(this.getStoredUser());

  token = this.tokenSignal.asReadonly();
  currentUser = this.userSignal.asReadonly();
  isAuthenticated = computed(() => !!this.tokenSignal());

  private getStoredToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private getStoredUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  /** POST /auth/login; on success stores token and user in localStorage and signals. */
  login(email: string, password: string) {
    return this.http
      .post<AuthResponseDto>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          localStorage.setItem(TOKEN_KEY, res.access_token);
          localStorage.setItem(USER_KEY, JSON.stringify(res.user));
          this.tokenSignal.set(res.access_token);
          this.userSignal.set(res.user);
        })
      );
  }

  /** POST /auth/register; on success stores token and user. */
  register(email: string, password: string) {
    return this.http
      .post<AuthResponseDto>(`${environment.apiUrl}/auth/register`, { email, password })
      .pipe(
        tap((res) => {
          localStorage.setItem(TOKEN_KEY, res.access_token);
          localStorage.setItem(USER_KEY, JSON.stringify(res.user));
          this.tokenSignal.set(res.access_token);
          this.userSignal.set(res.user);
        })
      );
  }

  /** Clear token and user, navigate to /login. */
  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    this.router.navigate(['/login']);
  }

  /** Current JWT (for auth interceptor). */
  getToken(): string | null {
    return this.tokenSignal();
  }

  /** PATCH /auth/me; updates stored user on success. */
  updateProfile(data: { email?: string; password?: string; currentPassword?: string }) {
    return this.http
      .patch<User>(`${environment.apiUrl}/auth/me`, data)
      .pipe(
        tap((user) => {
          localStorage.setItem(USER_KEY, JSON.stringify(user));
          this.userSignal.set(user);
        })
      );
  }

  /**
   * GET /auth/me; refresh stored user (e.g. organizationName) when app loads with existing session.
   * Call from APP_INITIALIZER. No-op if no token; on error leaves stored user unchanged.
   */
  refreshUser(): Promise<void> {
    const token = this.getStoredToken();
    if (!token) return Promise.resolve();
    return firstValueFrom(
      this.http.get<User>(`${environment.apiUrl}/auth/me`).pipe(
        tap((user) => {
          localStorage.setItem(USER_KEY, JSON.stringify(user));
          this.userSignal.set(user);
        }),
        catchError(() => of(undefined))
      )
    ).then(() => undefined);
  }
}
