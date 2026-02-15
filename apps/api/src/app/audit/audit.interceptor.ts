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
import { AUDIT_ACTION_KEY } from '@turbovets-stms/auth';
import { AuditService } from './audit.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(
    private reflector: Reflector,
    private auditService: AuditService
  ) {}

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

    return next.handle().pipe(
      tap(() => {
        this.auditService
          .log(
            user.sub,
            user.organizationId,
            action,
            resource,
            metadata
          )
          .catch((err) => this.logger.warn(`Audit log failed for ${action}: ${err.message}`));
      })
    );
  }
}
