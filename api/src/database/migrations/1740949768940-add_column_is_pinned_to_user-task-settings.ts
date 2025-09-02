import { MigrationInterface, QueryRunner } from "typeorm";

export class AddColumnIsPinnedToUserTaskSettings1740949768940 implements MigrationInterface {
    name = 'AddColumnIsPinnedToUserTaskSettings1740949768940'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_task_settings" ADD "is_pinned" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_task_settings" DROP COLUMN "is_pinned"`);
    }

}
