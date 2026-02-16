import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';
import { OrganizationEntity } from '../../entities/organization.entity';
import { UserEntity } from '../../entities/user.entity';
import { TaskEntity } from '../../entities/task.entity';
import { UserRole, TaskStatus, TaskCategory } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

/**
 * Seeds the database on module init if not already seeded: root and child orgs, demo users (owner/admin/viewer/admin2), and sample tasks.
 */
@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(OrganizationEntity)
    private orgRepo: Repository<OrganizationEntity>,
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(TaskEntity)
    private taskRepo: Repository<TaskEntity>
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  /** Create root/child orgs, demo users, and sample tasks when tables are empty. Idempotent (skips if already present). */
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

    const userDefs = [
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

    const savedUsers: Record<string, UserEntity> = {};
    for (const u of userDefs) {
      let existing = await this.userRepo.findOne({ where: { email: u.email } });
      if (!existing) {
        const hash = await argon2.hash(u.password);
        existing = this.userRepo.create({
          email: u.email,
          passwordHash: hash,
          organizationId: u.orgId,
          role: u.role,
        });
        existing = await this.userRepo.save(existing);
      }
      savedUsers[u.email] = existing;
    }

    // Seed tasks if none exist
    const taskCount = await this.taskRepo.count();
    if (taskCount > 0) return;

    const owner = savedUsers['owner@example.com'];
    const admin = savedUsers['admin@example.com'];
    const viewer = savedUsers['viewer@example.com'];
    const admin2 = savedUsers['admin2@example.com'];

    // Root Org tasks — created by different users to show RBAC visibility
    const rootOrgTasks = [
      // Owner-created tasks across all statuses
      { title: 'Define RBAC permission matrix', status: TaskStatus.Done, category: TaskCategory.Work, sortOrder: 0, userId: owner.id, organizationId: rootOrg.id },
      { title: 'Set up JWT authentication flow', status: TaskStatus.Done, category: TaskCategory.Work, sortOrder: 1, userId: owner.id, organizationId: rootOrg.id },
      { title: 'Configure CI/CD pipeline', status: TaskStatus.InProgress, category: TaskCategory.Work, sortOrder: 2, userId: owner.id, organizationId: rootOrg.id },
      { title: 'Draft security audit checklist', status: TaskStatus.Todo, category: TaskCategory.Work, sortOrder: 3, userId: owner.id, organizationId: rootOrg.id },

      // Admin-created tasks
      { title: 'Implement organization scoping middleware', status: TaskStatus.Done, category: TaskCategory.Work, sortOrder: 4, userId: admin.id, organizationId: rootOrg.id },
      { title: 'Write integration tests for task CRUD', status: TaskStatus.Done, category: TaskCategory.Work, sortOrder: 5, userId: admin.id, organizationId: rootOrg.id },
      { title: 'Add audit logging interceptor', status: TaskStatus.InProgress, category: TaskCategory.Work, sortOrder: 6, userId: admin.id, organizationId: rootOrg.id },
      { title: 'Review pull request #42', status: TaskStatus.Todo, category: TaskCategory.Work, sortOrder: 7, userId: admin.id, organizationId: rootOrg.id },
      { title: 'Update API documentation', status: TaskStatus.Todo, category: TaskCategory.Work, sortOrder: 8, userId: admin.id, organizationId: rootOrg.id },

      // Viewer-created tasks (viewer can only read, but tasks seeded as if they exist)
      { title: 'Read onboarding materials', status: TaskStatus.Done, category: TaskCategory.Personal, sortOrder: 9, userId: viewer.id, organizationId: rootOrg.id },
      { title: 'Complete compliance training', status: TaskStatus.InProgress, category: TaskCategory.Personal, sortOrder: 10, userId: viewer.id, organizationId: rootOrg.id },
      { title: 'Submit timesheet for Q4', status: TaskStatus.Todo, category: TaskCategory.Personal, sortOrder: 11, userId: viewer.id, organizationId: rootOrg.id },
    ];

    // Child Org tasks — only visible to admin2 and root org Owner/Admin
    const childOrgTasks = [
      { title: 'Deploy staging environment', status: TaskStatus.Done, category: TaskCategory.Work, sortOrder: 0, userId: admin2.id, organizationId: childOrg.id },
      { title: 'Migrate legacy user data', status: TaskStatus.InProgress, category: TaskCategory.Work, sortOrder: 1, userId: admin2.id, organizationId: childOrg.id },
      { title: 'Set up monitoring dashboards', status: TaskStatus.InProgress, category: TaskCategory.Work, sortOrder: 2, userId: admin2.id, organizationId: childOrg.id },
      { title: 'Schedule load testing', status: TaskStatus.Todo, category: TaskCategory.Work, sortOrder: 3, userId: admin2.id, organizationId: childOrg.id },
      { title: 'Renew SSL certificates', status: TaskStatus.Todo, category: TaskCategory.Personal, sortOrder: 4, userId: admin2.id, organizationId: childOrg.id },
    ];

    const allTasks = [...rootOrgTasks, ...childOrgTasks];
    for (const t of allTasks) {
      const task = this.taskRepo.create(t);
      await this.taskRepo.save(task);
    }
  }
}
