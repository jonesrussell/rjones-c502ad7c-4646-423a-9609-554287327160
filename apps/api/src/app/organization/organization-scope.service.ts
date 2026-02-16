import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationEntity } from '../../entities/organization.entity';
import { JwtPayload, UserRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

/**
 * Resolves which organization IDs a user can access: Viewer sees only their org; Admin/Owner see their org plus direct children (2-level hierarchy).
 */
@Injectable()
export class OrganizationScopeService {
  constructor(
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>
  ) {}

  /**
   * Returns organization IDs the user is allowed to see (for task and user listing scope).
   * @param user - JWT payload with role and organizationId
   * @returns Array of org UUIDs (single for Viewer; own + child orgs for Admin/Owner)
   */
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
