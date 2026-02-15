import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1739563200000 implements MigrationInterface {
  name = 'InitialSchema1739563200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "organizations" (
        "id" varchar PRIMARY KEY NOT NULL,
        "name" varchar NOT NULL,
        "parentId" varchar
      )
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" varchar PRIMARY KEY NOT NULL,
        "email" varchar NOT NULL,
        "passwordHash" varchar NOT NULL,
        "organizationId" varchar NOT NULL,
        "role" varchar NOT NULL,
        "createdAt" datetime DEFAULT (datetime('now')),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "tasks" (
        "id" varchar PRIMARY KEY NOT NULL,
        "title" varchar NOT NULL,
        "status" varchar NOT NULL DEFAULT ('todo'),
        "category" varchar NOT NULL DEFAULT ('work'),
        "sortOrder" integer NOT NULL DEFAULT (0),
        "userId" varchar NOT NULL,
        "organizationId" varchar NOT NULL,
        "createdAt" datetime DEFAULT (datetime('now'))
      )
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "audit_logs" (
        "id" varchar PRIMARY KEY NOT NULL,
        "userId" varchar NOT NULL,
        "organizationId" varchar NOT NULL,
        "action" varchar NOT NULL,
        "resource" varchar NOT NULL,
        "metadata" text,
        "timestamp" datetime DEFAULT (datetime('now'))
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_users_organizationId" ON "users" ("organizationId")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_tasks_userId" ON "tasks" ("userId")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_tasks_organizationId" ON "tasks" ("organizationId")
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_audit_logs_organizationId" ON "audit_logs" ("organizationId")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_audit_logs_organizationId"`);
    await queryRunner.query(`DROP INDEX "IDX_tasks_organizationId"`);
    await queryRunner.query(`DROP INDEX "IDX_tasks_userId"`);
    await queryRunner.query(`DROP INDEX "IDX_users_organizationId"`);
    await queryRunner.query(`DROP TABLE "audit_logs"`);
    await queryRunner.query(`DROP TABLE "tasks"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "organizations"`);
  }
}
