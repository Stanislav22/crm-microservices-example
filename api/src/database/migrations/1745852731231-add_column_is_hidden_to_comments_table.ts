import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddColumnIsHiddenToCommentsTable1745852731231 implements MigrationInterface {
  name = 'AddColumnIsHiddenToCommentsTable1745852731231';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "comments"
      ADD "is_hidden" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(`CREATE INDEX "idx_user_id" ON "sessions" ("user_id") `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_user_id"`);
    await queryRunner.query(`ALTER TABLE "comments"
      DROP COLUMN "is_hidden"`);
  }
}
