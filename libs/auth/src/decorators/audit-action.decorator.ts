import { SetMetadata } from '@nestjs/common';

/** Metadata key read by AuditInterceptor. */
export const AUDIT_ACTION_KEY = 'audit_action';

/** Decorator: log this handler's execution to the audit log with the given action name (e.g. task:create). */
export const AuditAction = (action: string) =>
  SetMetadata(AUDIT_ACTION_KEY, action);
