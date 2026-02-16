import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AUDIT_ACTION_KEY } from '@rjones-c502ad7c-4646-423a-9609-554287327160/auth';
import { AuditService } from './audit.service';

/**
 * Global interceptor: after successful handler execution, logs the action to AuditService when the handler has @AuditAction.
 * Uses request user and controller name to build resource; optional resourceId from params.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(
    private reflector: Reflector,
    private auditService: AuditService
  ) {}

  /** If handler has @AuditAction, log to audit after response; otherwise pass through. */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const action = this.reflector.get<string>(
      AUDIT_ACTION_KEY,
      context.getHandler()
    );
    if (!action) return next.handle();

    const request = context.switchToHttp().getRequest();
    const user = request.user as { sub?: string; organizationId?: string };
    if (!user?.sub || !user?.organizationId) return next.handle();

    const resource = context.getClass().name.replace('Controller', '').toLowerCase();
    const params = request.params;
    const metadata = params?.id ? JSON.stringify({ resourceId: params.id }) : null;

    const ipAddress =
      (request.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      request.ip ||
      request.socket?.remoteAddress ||
      null;
    const requestMethod = request.method ?? null;
    const requestPath = request.path ?? request.url ?? null;

    return next.handle().pipe(
      tap(() => {
        this.auditService
          .log(
            user.sub,
            user.organizationId,
            action,
            resource,
            metadata,
            {
              ipAddress,
              requestMethod,
              requestPath,
              outcome: 'success',
            }
          )
          .catch((err) => this.logger.warn(`Audit log failed for ${action}: ${err.message}`));
      })
    );
  }
}
