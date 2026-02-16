import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission } from '../permissions.enum';
import { hasPermission } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { JwtPayload, UserRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

/**
 * Guard that allows access only when the request user's role has all permissions required by @RequirePermissions() on the handler/controller.
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  /** Reads PERMISSIONS_KEY from handler/class; if set, ensures user.role has every listed permission via hasPermission(). */
  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()]
    );
    if (!requiredPermissions?.length) return true;

    const { user } = context.switchToHttp().getRequest<{ user: JwtPayload }>();
    if (!user) throw new ForbiddenException('Not authenticated');

    const role = user.role as UserRole;
    const allowed = requiredPermissions.every((p) => hasPermission(role, p));
    if (!allowed) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}
