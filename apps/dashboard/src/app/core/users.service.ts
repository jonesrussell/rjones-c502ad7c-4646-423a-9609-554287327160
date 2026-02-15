import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface UserListItem {
  id: string;
  email: string;
  organizationId: string;
  role: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  private http = inject(HttpClient);
  private api = environment.apiUrl + '/users';

  list() {
    return this.http.get<UserListItem[]>(this.api);
  }

  updateRole(id: string, role: string) {
    return this.http.patch<UserListItem>(`${this.api}/${id}/role`, { role });
  }
}
