import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtColumnToDepartmentsTable1729502853119 implements MigrationInterface {
    name = 'AddDeletedAtColumnToDepartmentsTable1729502853119'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "departments" ADD "deleted_at" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "departments" DROP COLUMN "deleted_at"`);
    }

}
