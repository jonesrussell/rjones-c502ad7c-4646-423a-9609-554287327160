import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLogEntity } from '../../entities/audit-log.entity';
import { JwtPayload, isPrivilegedRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

const AUDIT_LOG_QUERY_LIMIT = 100;

/**
 * Persists and retrieves audit log entries. Used by AuditInterceptor for @AuditAction and by AuditController for GET /audit-log.
 */
@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLogEntity)
    private auditRepo: Repository<AuditLogEntity>
  ) {}

  /**
   * Append an audit log entry (OWASP-style: who, what, when, outcome, plus IP and request context).
   * Non-blocking from the interceptor's perspective.
   */
  async log(
    userId: string,
    organizationId: string,
    action: string,
    resource: string,
    metadata?: string,
    extra?: {
      ipAddress?: string | null;
      requestMethod?: string | null;
      requestPath?: string | null;
      outcome?: string | null;
    }
  ): Promise<void> {
    const entry = this.auditRepo.create({
      userId,
      organizationId,
      action,
      resource,
      metadata: metadata ?? null,
      ipAddress: extra?.ipAddress ?? null,
      requestMethod: extra?.requestMethod ?? null,
      requestPath: extra?.requestPath ?? null,
      outcome: extra?.outcome ?? null,
    });
    await this.auditRepo.save(entry);
  }

  /**
   * List audit logs for the user's organization. Returns empty array for non-privileged roles.
   * @param user - JWT payload
   * @returns Up to AUDIT_LOG_QUERY_LIMIT entries, newest first
   */
  async findAll(user: JwtPayload): Promise<AuditLogEntity[]> {
    if (!isPrivilegedRole(user.role)) {
      return [];
    }
    return this.auditRepo.find({
      where: { organizationId: user.organizationId },
      order: { timestamp: 'DESC' },
      take: AUDIT_LOG_QUERY_LIMIT,
    });
  }
}
