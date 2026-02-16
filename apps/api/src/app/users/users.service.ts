import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UserEntity } from '../../entities/user.entity';
import { UpdateUserRoleDto, JwtPayload, UserRole, isPrivilegedRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';
import { OrganizationScopeService } from '../organization/organization-scope.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    private orgScope: OrganizationScopeService
  ) {}

  async findAll(user: JwtPayload): Promise<{ id: string; email: string; organizationId: string; role: string; createdAt: Date }[]> {
    const accessibleIds = await this.orgScope.getAccessibleOrgIdsForUser(user);
    const users = await this.userRepo.find({
      where: { organizationId: In(accessibleIds) },
      select: ['id', 'email', 'organizationId', 'role', 'createdAt'],
    });
    return users;
  }

  async updateRole(
    id: string,
    dto: UpdateUserRoleDto,
    currentUser: JwtPayload
  ): Promise<{ id: string; email: string; organizationId: string; role: string; createdAt: Date }> {
    if (!isPrivilegedRole(currentUser.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }
    if (dto.role === UserRole.Owner && currentUser.role !== UserRole.Owner) {
      throw new ForbiddenException('Only Owners can assign the Owner role');
    }
    const accessibleIds = await this.orgScope.getAccessibleOrgIdsForUser(currentUser);
    const target = await this.userRepo.findOne({ where: { id } });
    if (!target) throw new NotFoundException('User not found');
    if (!accessibleIds.includes(target.organizationId)) {
      throw new ForbiddenException('Cannot modify user in another organization');
    }
    if (target.role === UserRole.Owner && dto.role !== UserRole.Owner) {
      const ownerCount = await this.userRepo.count({
        where: { organizationId: target.organizationId, role: UserRole.Owner },
      });
      if (ownerCount <= 1) {
        throw new ForbiddenException('Cannot demote the last Owner');
      }
    }
    target.role = dto.role;
    const saved = await this.userRepo.save(target);
    return {
      id: saved.id,
      email: saved.email,
      organizationId: saved.organizationId,
      role: saved.role as string,
      createdAt: saved.createdAt,
    };
  }
}
