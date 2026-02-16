import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

/** Metadata key read by RolesGuard. */
export const ROLES_KEY = 'roles';

/** Decorator: require the request user's role to be one of the given roles. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
