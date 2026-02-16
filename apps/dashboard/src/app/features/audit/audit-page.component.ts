import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuditService, type AuditLogEntry } from '../../core/audit.service';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-audit-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen flex flex-col
                bg-slate-50 bg-grid-light dark:bg-navy-900 dark:bg-grid">

      <!-- Header -->
      <header class="border-b
                      bg-white/80 backdrop-blur-sm border-slate-200
                      dark:bg-navy-800/80 dark:backdrop-blur-sm dark:border-navy-600">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <a routerLink="/tasks"
                 class="p-1.5 rounded-lg transition-colors
                        text-slate-400 hover:text-slate-600 hover:bg-slate-100
                        dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-700"
                 aria-label="Back to tasks">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd" />
                </svg>
              </a>
              <div class="flex items-center gap-2">
                <div class="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow"></div>
                <h1 class="font-display text-lg font-bold tracking-tight
                           text-slate-800 dark:text-slate-100">
                  Audit Log
                </h1>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button
                (click)="theme.toggle()"
                class="p-1.5 rounded-lg transition-all duration-200
                       text-slate-400 hover:text-slate-600 hover:bg-slate-100
                       dark:text-slate-500 dark:hover:text-slate-300 dark:hover:bg-navy-700"
                [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
              >
                @if (theme.isDark()) {
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clip-rule="evenodd" />
                  </svg>
                } @else {
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                  </svg>
                }
              </button>
              <button
                (click)="auth.logout()"
                class="p-1.5 rounded-lg transition-colors
                       text-slate-400 hover:text-red-500 hover:bg-red-50
                       dark:text-slate-500 dark:hover:text-red-400 dark:hover:bg-red-500/10"
                aria-label="Logout"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V4a1 1 0 00-1-1H3zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Content -->
      <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6">
        @if (loading()) {
          <div class="flex items-center justify-center py-20" role="status" aria-live="polite">
            <div class="flex items-center gap-3 text-slate-400 dark:text-slate-500">
              <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span class="text-sm font-medium">Loading audit log...</span>
            </div>
          </div>
        } @else if (error()) {
          <div class="flex items-center gap-2 px-4 py-3 rounded-xl
                      bg-red-50 text-red-600 border border-red-200
                      dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
            <span class="text-sm font-medium">{{ error() }}</span>
          </div>
        } @else if (logs().length === 0) {
          <div class="text-center py-16">
            <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4
                        bg-slate-100 dark:bg-navy-700">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">No audit entries yet</p>
          </div>
        } @else {
          <!-- Log count -->
          <div class="flex items-center gap-2 mb-4 animate-fade-in">
            <span class="font-display text-xl font-bold text-slate-800 dark:text-slate-100">
              {{ logs().length }}
            </span>
            <span class="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Entries
            </span>
          </div>

          <!-- Log table -->
          <div class="rounded-xl overflow-hidden border animate-slide-up
                      bg-white border-slate-200 shadow-card-light
                      dark:bg-navy-800/50 dark:border-navy-600 dark:shadow-card-dark">
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="border-b
                             bg-slate-50 border-slate-200
                             dark:bg-navy-700/50 dark:border-navy-600">
                    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider
                               text-slate-500 dark:text-slate-400">
                      Timestamp
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider
                               text-slate-500 dark:text-slate-400">
                      Action
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider
                               text-slate-500 dark:text-slate-400">
                      Resource
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider
                               text-slate-500 dark:text-slate-400">
                      Request
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider
                               text-slate-500 dark:text-slate-400">
                      Outcome
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider
                               text-slate-500 dark:text-slate-400">
                      Source IP
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider
                               text-slate-500 dark:text-slate-400">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-navy-600">
                  @for (entry of logs(); track entry.id; let i = $index) {
                    <tr class="transition-colors
                               hover:bg-slate-50 dark:hover:bg-navy-700/30"
                        [class.animate-slide-up]="i < 20"
                        [style.animation-delay.ms]="i * 30"
                        [style.opacity]="i < 20 ? 0 : 1">
                      <td class="px-4 py-3 font-mono text-xs whitespace-nowrap
                                 text-slate-500 dark:text-slate-400">
                        {{ entry.timestamp | date:'MMM d, HH:mm:ss' }}
                      </td>
                      <td class="px-4 py-3">
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold
                                     {{ getActionClasses(entry.action) }}">
                          {{ entry.action }}
                        </span>
                      </td>
                      <td class="px-4 py-3 font-mono text-xs
                                 text-slate-600 dark:text-slate-300">
                        {{ entry.resource }}
                      </td>
                      <td class="px-4 py-3 font-mono text-xs
                                 text-slate-500 dark:text-slate-400">
                        {{ formatRequest(entry) }}
                      </td>
                      <td class="px-4 py-3">
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium
                                     {{ entry.outcome === 'success' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-slate-100 text-slate-600 dark:bg-navy-600 dark:text-slate-300' }}">
                          {{ entry.outcome || '—' }}
                        </span>
                      </td>
                      <td class="px-4 py-3 font-mono text-xs
                                 text-slate-500 dark:text-slate-400">
                        {{ entry.ipAddress || '—' }}
                      </td>
                      <td class="px-4 py-3 text-xs max-w-[200px] truncate
                                 text-slate-400 dark:text-slate-500">
                        {{ entry.metadata || '—' }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      </main>
    </div>
  `,
})
export class AuditPageComponent implements OnInit {
  auditSvc = inject(AuditService);
  auth = inject(AuthService);
  theme = inject(ThemeService);
  logs = this.auditSvc.logs;
  loading = this.auditSvc.loading;
  error = this.auditSvc.error;

  ngOnInit() {
    this.auditSvc.loadLogs();
  }

  getActionClasses(action: string): string {
    if (action.includes('create')) {
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400';
    }
    if (action.includes('update')) {
      return 'bg-sky-100 text-sky-700 dark:bg-accent-cyan/10 dark:text-accent-cyan';
    }
    if (action.includes('delete')) {
      return 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400';
    }
    return 'bg-slate-100 text-slate-600 dark:bg-navy-600 dark:text-slate-300';
  }

  formatRequest(entry: AuditLogEntry): string {
    if (entry.requestMethod && entry.requestPath) {
      return `${entry.requestMethod} ${entry.requestPath}`;
    }
    if (entry.requestMethod) return entry.requestMethod;
    if (entry.requestPath) return entry.requestPath;
    return '—';
  }
}
