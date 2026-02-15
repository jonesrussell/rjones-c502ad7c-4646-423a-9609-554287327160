import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuditService, AuditLogEntry } from '../../core/audit.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-audit-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-100 dark:bg-slate-900">
      <header class="bg-white dark:bg-slate-800 shadow">
        <div class="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div class="flex items-center gap-4">
            <a routerLink="/tasks" class="text-blue-600 hover:underline">← Tasks</a>
            <h1 class="text-xl font-bold text-slate-800 dark:text-slate-100">Audit Log</h1>
          </div>
          <button (click)="auth.logout()" class="text-sm text-slate-600 dark:text-slate-400 hover:underline">Logout</button>
        </div>
      </header>
      <main class="max-w-4xl mx-auto px-4 py-6">
        @if (loading) {
          <p class="text-slate-500">Loading...</p>
        } @else if (error) {
          <p class="text-red-500">{{ error }}</p>
        } @else if (logs.length === 0) {
          <p class="text-slate-500">No audit logs.</p>
        } @else {
          <div class="space-y-2">
            @for (entry of logs; track entry.id) {
              <div class="bg-white dark:bg-slate-800 rounded-lg shadow p-4 text-sm">
                <span class="font-mono text-slate-600 dark:text-slate-400">{{ entry.timestamp | date:'short' }}</span>
                <span class="mx-2">·</span>
                <span class="font-medium">{{ entry.action }}</span>
                <span class="mx-2">{{ entry.resource }}</span>
                @if (entry.metadata) {
                  <span class="text-slate-500">{{ entry.metadata }}</span>
                }
              </div>
            }
          </div>
        }
      </main>
    </div>
  `,
})
export class AuditPageComponent implements OnInit {
  auditSvc = inject(AuditService);
  auth = inject(AuthService);
  logs: AuditLogEntry[] = [];
  loading = true;
  error = '';

  ngOnInit() {
    this.auditSvc.getLogs().subscribe({
      next: (logs) => {
        this.logs = logs;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to load audit log';
        this.loading = false;
      },
    });
  }
}
