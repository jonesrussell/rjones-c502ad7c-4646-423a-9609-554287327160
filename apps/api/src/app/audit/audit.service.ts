import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLogEntity } from '../../entities/audit-log.entity';
import { JwtPayload, UserRole } from '@turbovets-stms/data';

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
    if (user.role !== UserRole.Owner && user.role !== UserRole.Admin) {
      return [];
    }
    return this.auditRepo.find({
      where: { organizationId: user.organizationId },
      order: { timestamp: 'DESC' },
      take: 100,
    });
  }
}
