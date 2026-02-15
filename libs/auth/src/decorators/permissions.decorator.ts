import { SetMetadata } from '@nestjs/common';
import { Permission } from '../permissions.enum';

/** Metadata key read by PermissionsGuard. */
export const PERMISSIONS_KEY = 'permissions';

/** Decorator: require the request user's role to have all of the given permissions. */
export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
