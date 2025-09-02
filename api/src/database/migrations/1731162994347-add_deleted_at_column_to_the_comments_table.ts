import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtColumnToTheCommentsTable1731162994347 implements MigrationInterface {
    name = 'AddDeletedAtColumnToTheCommentsTable1731162994347'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "comments" ADD "deleted_at" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "comments" DROP COLUMN "deleted_at"`);
    }

}
