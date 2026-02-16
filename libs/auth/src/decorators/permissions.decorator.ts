import { SetMetadata } from '@nestjs/common';
import { Permission } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

/** Metadata key read by PermissionsGuard. */
export const PERMISSIONS_KEY = 'permissions';

/** Decorator: require the request user's role to have all of the given permissions. */
export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
