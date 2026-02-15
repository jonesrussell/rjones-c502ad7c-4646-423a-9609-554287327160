import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';

import type { User, AuthResponseDto } from '@turbovets-stms/data';

const TOKEN_KEY = 'jwt_token';
const USER_KEY = 'user';

export type { User };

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

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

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
}
