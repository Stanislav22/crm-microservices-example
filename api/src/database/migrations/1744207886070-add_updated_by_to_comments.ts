import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUpdatedByToComments1744207886070 implements MigrationInterface {
  name = 'AddUpdatedByToComments1744207886070';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "comments" ADD "updated_by" integer`);
    await queryRunner.query(`CREATE INDEX "idx_comments_updated_by" ON "comments" ("updated_by") `);
    await queryRunner.query(
      `ALTER TABLE "comments" ADD CONSTRAINT "FK_0c865c87e7c7d3274f83b671771" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "comments" DROP CONSTRAINT "FK_0c865c87e7c7d3274f83b671771"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_comments_updated_by"`);
    await queryRunner.query(`ALTER TABLE "comments" DROP COLUMN "updated_by"`);
  }
}
