import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddColumnQouteToCommentsTable1738860122574 implements MigrationInterface {
  name = 'AddColumnQouteToCommentsTable1738860122574';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "comments" ADD COLUMN "quote" jsonb DEFAULT null`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "comments"
        DROP COLUMN "quote"`);
  }
}
