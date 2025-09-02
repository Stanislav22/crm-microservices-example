import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCreatedByColumnToTaskChecklistsTable1733215772433 implements MigrationInterface {
    name = 'AddCreatedByColumnToTaskChecklistsTable1733215772433'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "task_checklists" ADD "created_by" integer`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "task_checklists" DROP COLUMN "created_by"`);
    }

}
