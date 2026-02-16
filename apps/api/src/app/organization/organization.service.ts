import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationEntity } from '../../entities/organization.entity';
import { CreateOrganizationDto, JwtPayload, UserRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>
  ) {}

  async findAll(user: JwtPayload): Promise<OrganizationEntity[]> {
    if (user.role === UserRole.Viewer) {
      return this.orgRepo.find({
        where: { id: user.organizationId },
      });
    }
    const childOrgs = await this.orgRepo.find({
      where: { parentId: user.organizationId },
    });
    const ownOrg = await this.orgRepo.findOne({
      where: { id: user.organizationId },
    });
    const result: OrganizationEntity[] = [];
    if (ownOrg) result.push(ownOrg);
    result.push(...childOrgs);
    return result;
  }

  async create(dto: CreateOrganizationDto, user: JwtPayload): Promise<OrganizationEntity> {
    if (user.role !== UserRole.Owner) {
      throw new ForbiddenException('Only Owners can create child organizations');
    }
    const parentId = dto.parentId ?? user.organizationId;
    const parent = await this.orgRepo.findOne({ where: { id: parentId } });
    if (!parent) {
      throw new ForbiddenException('Parent organization not found');
    }
    const isAccessible =
      parent.id === user.organizationId ||
      parent.parentId === user.organizationId;
    if (!isAccessible) {
      throw new ForbiddenException('Cannot create org under an inaccessible organization');
    }
    const org = this.orgRepo.create({ name: dto.name, parentId });
    return this.orgRepo.save(org);
  }
}
