import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface AuditLogEntry {
  id: string;
  userId: string;
  organizationId: string;
  action: string;
  resource: string;
  metadata: string | null;
  timestamp: string;
  ipAddress: string | null;
  requestMethod: string | null;
  requestPath: string | null;
  outcome: string | null;
}

/**
 * Fetches audit log from GET /audit-log (Owner/Admin only). State: logs, loading, error (Signals).
 */
@Injectable({ providedIn: 'root' })
export class AuditService {
  private http = inject(HttpClient);
  private logsSignal = signal<AuditLogEntry[]>([]);
  private loadingSignal = signal(false);
  private errorSignal = signal('');

  logs = this.logsSignal.asReadonly();
  loading = this.loadingSignal.asReadonly();
  error = this.errorSignal.asReadonly();

  /** GET /audit-log; populates logs signal or sets error. */
  loadLogs() {
    this.loadingSignal.set(true);
    this.errorSignal.set('');
    this.http.get<AuditLogEntry[]>(environment.apiUrl + '/audit-log').subscribe({
      next: (logs) => {
        this.logsSignal.set(logs);
        this.loadingSignal.set(false);
      },
      error: (err) => {
        this.errorSignal.set(err.error?.message || 'Failed to load audit log');
        this.loadingSignal.set(false);
      },
    });
  }
}
