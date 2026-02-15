import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationEntity } from '../../entities/organization.entity';
import { JwtPayload, UserRole } from '@turbovets-stms/data';

@Injectable()
export class OrganizationScopeService {
  constructor(
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>
  ) {}

  async getAccessibleOrgIdsForUser(user: JwtPayload): Promise<string[]> {
    if (user.role === UserRole.Viewer) {
      return [user.organizationId];
    }
    const childOrgs = await this.orgRepo.find({
      where: { parentId: user.organizationId },
      select: ['id'],
    });
    return [user.organizationId, ...childOrgs.map((o) => o.id)];
  }
}
