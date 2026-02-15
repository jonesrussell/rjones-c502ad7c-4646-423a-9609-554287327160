import { Injectable, signal } from '@angular/core';

const THEME_KEY = 'theme';

/**
 * Dark/light theme. Persists to localStorage; applies class to document; falls back to prefers-color-scheme.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private darkSignal = signal<boolean>(this.getStoredPreference());

  isDark = this.darkSignal.asReadonly();

  constructor() {
    this.applyTheme(this.darkSignal());
  }

  /** Toggle dark mode and persist. */
  toggle() {
    const next = !this.darkSignal();
    this.darkSignal.set(next);
    this.applyTheme(next);
    localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
  }

  /** Read from localStorage or matchMedia. */
  private getStoredPreference(): boolean {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) return stored === 'dark';
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false;
  }

  private applyTheme(dark: boolean) {
    document.documentElement.classList.toggle('dark', dark);
  }
}
