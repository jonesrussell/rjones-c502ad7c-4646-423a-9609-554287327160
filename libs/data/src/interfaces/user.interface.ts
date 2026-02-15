import { UserRole } from './role.interface';

export interface User {
  id: string;
  email: string;
  organizationId: string;
  /** Set by API in auth responses (login, register, PATCH me) for display. */
  organizationName?: string;
  role: UserRole;
  createdAt: Date;
}

export interface JwtPayload {
  sub: string;
  email: string;
  organizationId: string;
  role: UserRole;
}
