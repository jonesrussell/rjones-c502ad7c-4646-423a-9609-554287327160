import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLogEntity } from '../../entities/audit-log.entity';
import { JwtPayload, isPrivilegedRole } from '@turbovets-stms/data';

const AUDIT_LOG_QUERY_LIMIT = 100;

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLogEntity)
    private auditRepo: Repository<AuditLogEntity>
  ) {}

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
