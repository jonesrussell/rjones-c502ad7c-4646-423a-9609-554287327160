import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../roles.enum';

/** Metadata key read by RolesGuard. */
export const ROLES_KEY = 'roles';

/** Decorator: require the request user's role to be one of the given roles. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
