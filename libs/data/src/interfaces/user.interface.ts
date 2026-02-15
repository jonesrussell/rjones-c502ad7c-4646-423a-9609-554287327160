import { UserRole } from './role.interface';

export interface User {
  id: string;
  email: string;
  organizationId: string;
  role: UserRole;
  createdAt: Date;
}

export interface JwtPayload {
  sub: string;
  email: string;
  organizationId: string;
  role: UserRole;
}
