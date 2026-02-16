import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import * as argon2 from 'argon2';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';

import { OrganizationEntity } from '../../entities/organization.entity';
import { UserEntity } from '../../entities/user.entity';
import { TaskEntity } from '../../entities/task.entity';
import { AuditLogEntity } from '../../entities/audit-log.entity';
import { AuthModule } from '../auth/auth.module';
import { TasksModule } from './tasks.module';
import { AuditModule } from '../audit/audit.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuditInterceptor } from '../audit/audit.interceptor';
import { UserRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

describe('TasksController (integration)', () => {
  let app: INestApplication;
  let ownerToken: string;
  let viewerToken: string;
  let childAdminToken: string;
  let orgRepo: Repository<OrganizationEntity>;
  let userRepo: Repository<UserEntity>;
  let rootOrgId: string;
  let childOrgId: string;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [OrganizationEntity, UserEntity, TaskEntity, AuditLogEntity],
          synchronize: true,
          logging: false,
        }),
        AuthModule,
        TasksModule,
        AuditModule,
      ],
      providers: [
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
      ],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    orgRepo = module.get(getRepositoryToken(OrganizationEntity));
    userRepo = module.get(getRepositoryToken(UserEntity));

    // Seed orgs
    const rootOrg = await orgRepo.save(
      orgRepo.create({ name: 'Root Org', parentId: null })
    );
    rootOrgId = rootOrg.id;

    const childOrg = await orgRepo.save(
      orgRepo.create({ name: 'Child Org', parentId: rootOrgId })
    );
    childOrgId = childOrg.id;

    // Seed users
    const hash = await argon2.hash('password');
    await userRepo.save([
      userRepo.create({
        email: 'owner@test.com',
        passwordHash: hash,
        organizationId: rootOrgId,
        role: UserRole.Owner,
      }),
      userRepo.create({
        email: 'viewer@test.com',
        passwordHash: hash,
        organizationId: rootOrgId,
        role: UserRole.Viewer,
      }),
      userRepo.create({
        email: 'childadmin@test.com',
        passwordHash: hash,
        organizationId: childOrgId,
        role: UserRole.Admin,
      }),
    ]);

    // Login to get tokens
    const loginAs = async (email: string) => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email, password: 'password' });
      return res.body.access_token;
    };

    ownerToken = await loginAs('owner@test.com');
    viewerToken = await loginAs('viewer@test.com');
    childAdminToken = await loginAs('childadmin@test.com');
  });

  afterAll(async () => {
    await app.close();
  });

  it('should create a task as Owner', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ title: 'Owner task' })
      .expect(201);

    expect(res.body.title).toBe('Owner task');
    expect(res.body.organizationId).toBe(rootOrgId);
    expect(res.body.id).toBeDefined();
  });

  it('should reject task creation for Viewer (403)', async () => {
    await request(app.getHttpServer())
      .post('/api/tasks')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ title: 'Viewer task' })
      .expect(403);
  });

  it('should list tasks scoped to organization', async () => {
    // Child admin creates a task in child org
    await request(app.getHttpServer())
      .post('/api/tasks')
      .set('Authorization', `Bearer ${childAdminToken}`)
      .send({ title: 'Child org task' })
      .expect(201);

    // Owner (root org) can see both root and child org tasks
    const ownerRes = await request(app.getHttpServer())
      .get('/api/tasks')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);

    const titles = ownerRes.body.map((t: { title: string }) => t.title);
    expect(titles).toContain('Owner task');
    expect(titles).toContain('Child org task');

    // Child admin can only see child org tasks
    const childRes = await request(app.getHttpServer())
      .get('/api/tasks')
      .set('Authorization', `Bearer ${childAdminToken}`)
      .expect(200);

    const childTitles = childRes.body.map((t: { title: string }) => t.title);
    expect(childTitles).toContain('Child org task');
    expect(childTitles).not.toContain('Owner task');
  });

  it('should prevent cross-org task access (404)', async () => {
    // Get a root-org task ID
    const ownerTasks = await request(app.getHttpServer())
      .get('/api/tasks')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);

    const rootTask = ownerTasks.body.find(
      (t: { organizationId: string }) => t.organizationId === rootOrgId
    );

    // Child admin tries to access root org task → 404
    await request(app.getHttpServer())
      .get(`/api/tasks/${rootTask.id}`)
      .set('Authorization', `Bearer ${childAdminToken}`)
      .expect(404);
  });

  it('should reject unauthenticated requests (401)', async () => {
    await request(app.getHttpServer()).get('/api/tasks').expect(401);
  });
});
