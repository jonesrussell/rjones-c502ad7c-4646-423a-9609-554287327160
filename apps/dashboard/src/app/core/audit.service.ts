import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:3000/api';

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
  constructor(private http: HttpClient) {}

  getLogs(): Observable<AuditLogEntry[]> {
    return this.http.get<AuditLogEntry[]>(API_URL + '/audit-log');
  }
}
