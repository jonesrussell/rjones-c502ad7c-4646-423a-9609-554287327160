import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Organization {
  id: string;
  name: string;
  parentId: string | null;
}

export interface CreateOrganizationDto {
  name: string;
  parentId?: string | null;
}

@Injectable({ providedIn: 'root' })
export class OrganizationsService {
  private http = inject(HttpClient);
  private api = environment.apiUrl + '/organizations';

  list() {
    return this.http.get<Organization[]>(this.api);
  }

  create(dto: CreateOrganizationDto) {
    return this.http.post<Organization>(this.api, dto);
  }
}
