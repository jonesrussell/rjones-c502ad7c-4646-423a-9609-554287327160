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
   * Append an audit log entry (action, resource, optional metadata). Non-blocking from the interceptor's perspective.
   * @param userId - Acting user ID
   * @param organizationId - Organization context
   * @param action - Action name (e.g. task:create)
   * @param resource - Resource type (e.g. tasks)
   * @param metadata - Optional JSON or string detail
   */
  async log(
    userId: string,
    organizationId: string,
    action: string,
    resource: string,
    metadata?: string
  ): Promise<void> {
    const entry = this.auditRepo.create({
      userId,
      organizationId,
      action,
      resource,
      metadata: metadata ?? null,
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
