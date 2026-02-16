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
import { TasksModule } from '../tasks/tasks.module';
import { AuditModule } from './audit.module';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuditInterceptor } from './audit.interceptor';
import { UserRole } from '@rjones-c502ad7c-4646-423a-9609-554287327160/data';

describe('AuditController (integration)', () => {
  let app: INestApplication;
  let ownerToken: string;
  let adminToken: string;
  let viewerToken: string;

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

    const orgRepo: Repository<OrganizationEntity> = module.get(
      getRepositoryToken(OrganizationEntity)
    );
    const userRepo: Repository<UserEntity> = module.get(
      getRepositoryToken(UserEntity)
    );

    const rootOrg = await orgRepo.save(
      orgRepo.create({ name: 'Root Org', parentId: null })
    );

    const hash = await argon2.hash('password');
    await userRepo.save([
      userRepo.create({
        email: 'owner@test.com',
        passwordHash: hash,
        organizationId: rootOrg.id,
        role: UserRole.Owner,
      }),
      userRepo.create({
        email: 'admin@test.com',
        passwordHash: hash,
        organizationId: rootOrg.id,
        role: UserRole.Admin,
      }),
      userRepo.create({
        email: 'viewer@test.com',
        passwordHash: hash,
        organizationId: rootOrg.id,
        role: UserRole.Viewer,
      }),
    ]);

    const loginAs = async (email: string) => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email, password: 'password' });
      return res.body.access_token;
    };

    ownerToken = await loginAs('owner@test.com');
    adminToken = await loginAs('admin@test.com');
    viewerToken = await loginAs('viewer@test.com');

    // Create a task to generate an audit log entry
    await request(app.getHttpServer())
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ title: 'Audited task' });
  });

  afterAll(async () => {
    await app.close();
  });

  it('Owner can access audit log', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/audit-log')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
  });

  it('Admin can access audit log', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/audit-log')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
  });

  it('Viewer receives 403 on audit log', async () => {
    await request(app.getHttpServer())
      .get('/api/audit-log')
      .set('Authorization', `Bearer ${viewerToken}`)
      .expect(403);
  });

  it('Unauthenticated request receives 401', async () => {
    await request(app.getHttpServer())
      .get('/api/audit-log')
      .expect(401);
  });
});
