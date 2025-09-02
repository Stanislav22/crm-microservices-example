import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtColumnToTheFilesTable1731163916507 implements MigrationInterface {
    name = 'AddDeletedAtColumnToTheFilesTable1731163916507'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "files" ADD "deleted_at" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "files" DROP COLUMN "deleted_at"`);
    }

}
