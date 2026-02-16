import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { OrganizationEntity } from '../entities/organization.entity';
import { UserEntity } from '../entities/user.entity';
import { TaskEntity } from '../entities/task.entity';
import { AuditLogEntity } from '../entities/audit-log.entity';
import { loadConfig } from '../config';
import { InitialSchema1739563200000 } from '../migrations/1739563200000-InitialSchema';
import { SoftDeletes1739563300000 } from '../migrations/1739563300000-SoftDeletes';
import { AuditLogExtraFields1739563400000 } from '../migrations/1739563400000-AuditLogExtraFields';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { AuditModule } from './audit/audit.module';
import { SeedModule } from './seed/seed.module';
import { OrganizationModule } from './organization/organization.module';
import { UsersModule } from './users/users.module';
import { HealthModule } from './health/health.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { AuditInterceptor } from './audit/audit.interceptor';

/**
 * Root module — configures the global request pipeline and database connection.
 *
 * Request lifecycle (applied in provider order):
 *   1. JwtAuthGuard (APP_GUARD) — authenticates every request via JWT; skip with @Public()
 *   2. PermissionsGuard / RolesGuard — applied per-controller via @RequirePermissions / @Roles
 *   3. Controller handler
 *   4. AuditInterceptor (APP_INTERCEPTOR) — logs actions annotated with @AuditAction after success
 *
 * Database: SQLite with synchronize disabled; schema managed via TypeORM migrations
 * that run automatically on startup (migrationsRun: true).
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [() => loadConfig()],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'sqlite',
        database: config.get<string>('databasePath') || './data/sqlite.db',
        entities: [
          OrganizationEntity,
          UserEntity,
          TaskEntity,
          AuditLogEntity,
        ],
        synchronize: false,
        migrationsRun: true,
        migrations: [
          InitialSchema1739563200000,
          SoftDeletes1739563300000,
          AuditLogExtraFields1739563400000,
        ],
        logging: false,
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    TasksModule,
    AuditModule,
    SeedModule,
    OrganizationModule,
    UsersModule,
    HealthModule,
  ],
  providers: [
    // Global guards/interceptors: every request passes through these automatically.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule {}
