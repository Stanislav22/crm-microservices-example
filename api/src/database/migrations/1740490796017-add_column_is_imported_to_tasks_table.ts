import { MigrationInterface, QueryRunner } from "typeorm";

export class AddColumnIsImportedToTasksTable1740490796017 implements MigrationInterface {
    name = 'AddColumnIsImportedToTasksTable1740490796017'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tasks" ADD "is_imported" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "is_imported"`);
    }

}
