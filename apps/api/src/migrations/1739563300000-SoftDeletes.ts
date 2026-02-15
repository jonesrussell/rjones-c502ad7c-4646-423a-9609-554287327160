import { MigrationInterface, QueryRunner } from 'typeorm';

export class SoftDeletes1739563300000 implements MigrationInterface {
  name = 'SoftDeletes1739563300000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "tasks" ADD COLUMN "deletedAt" datetime
    `);
    await queryRunner.query(`
      ALTER TABLE "users" ADD COLUMN "deletedAt" datetime
    `);
    await queryRunner.query(`
      ALTER TABLE "organizations" ADD COLUMN "deletedAt" datetime
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "deletedAt"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deletedAt"`);
    await queryRunner.query(`ALTER TABLE "organizations" DROP COLUMN "deletedAt"`);
  }
}
