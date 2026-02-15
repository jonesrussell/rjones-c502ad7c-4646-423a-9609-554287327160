import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { OrganizationEntity } from '../../entities/organization.entity';
import { UserEntity } from '../../entities/user.entity';
import { UserRole } from '@turbovets-stms/data';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>,
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  async seed() {
    let rootOrg = await this.orgRepo.findOne({ where: { name: 'Root Org' } });
    if (!rootOrg) {
      rootOrg = this.orgRepo.create({ name: 'Root Org', parentId: null });
      rootOrg = await this.orgRepo.save(rootOrg);
    }

    let childOrg = await this.orgRepo.findOne({ where: { name: 'Child Org' } });
    if (!childOrg) {
      childOrg = this.orgRepo.create({
        name: 'Child Org',
        parentId: rootOrg.id,
      });
      childOrg = await this.orgRepo.save(childOrg);
    }

    const users = [
      {
        email: 'owner@example.com',
        password: 'owner123',
        role: UserRole.Owner,
        orgId: rootOrg.id,
      },
      {
        email: 'admin@example.com',
        password: 'admin123',
        role: UserRole.Admin,
        orgId: rootOrg.id,
      },
      {
        email: 'viewer@example.com',
        password: 'viewer123',
        role: UserRole.Viewer,
        orgId: rootOrg.id,
      },
      {
        email: 'admin2@example.com',
        password: 'admin123',
        role: UserRole.Admin,
        orgId: childOrg.id,
      },
    ];

    for (const u of users) {
      const existing = await this.userRepo.findOne({ where: { email: u.email } });
      if (!existing) {
        const hash = await bcrypt.hash(u.password, 10);
        const user = this.userRepo.create({
          email: u.email,
          passwordHash: hash,
          organizationId: u.orgId,
          role: u.role,
        });
        await this.userRepo.save(user);
      }
    }
  }
}
