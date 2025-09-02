import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterTasksDescriptionColumnToNullable1730210988835 implements MigrationInterface {
    name = 'AlterTasksDescriptionColumnToNullable1730210988835'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tasks" ALTER COLUMN "description" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tasks" ALTER COLUMN "description" SET NOT NULL`);
    }

}
