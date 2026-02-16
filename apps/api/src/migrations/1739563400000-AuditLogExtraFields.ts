import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Adds OWASP-style audit fields: client IP, request method/path, outcome.
 */
export class AuditLogExtraFields1739563400000 implements MigrationInterface {
  name = 'AuditLogExtraFields1739563400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "audit_logs" ADD COLUMN "ipAddress" varchar
    `);
    await queryRunner.query(`
      ALTER TABLE "audit_logs" ADD COLUMN "requestMethod" varchar
    `);
    await queryRunner.query(`
      ALTER TABLE "audit_logs" ADD COLUMN "requestPath" varchar
    `);
    await queryRunner.query(`
      ALTER TABLE "audit_logs" ADD COLUMN "outcome" varchar
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "outcome"`);
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "requestPath"`);
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "requestMethod"`);
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP COLUMN "ipAddress"`);
  }
}
