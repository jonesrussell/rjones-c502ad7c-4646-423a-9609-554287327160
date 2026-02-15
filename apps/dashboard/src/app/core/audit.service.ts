import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuditLogEntry {
  id: string;
  userId: string;
  organizationId: string;
  action: string;
  resource: string;
  metadata: string | null;
  timestamp: string;
}

@Injectable({ providedIn: 'root' })
export class AuditService {
  private http = inject(HttpClient);

  getLogs(): Observable<AuditLogEntry[]> {
    return this.http.get<AuditLogEntry[]>(environment.apiUrl + '/audit-log');
  }
}
