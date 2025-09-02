import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangedDefaultValueInUserTaskSettingsTable1738175973218 implements MigrationInterface {
    name = 'ChangedDefaultValueInUserTaskSettingsTable1738175973218'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_task_settings" ALTER COLUMN "reminder_time_value" SET DEFAULT '24'`);
        await queryRunner.query(`ALTER TABLE "user_task_settings" ALTER COLUMN "reminder_time_unit" SET DEFAULT 'HOURS'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_task_settings" ALTER COLUMN "reminder_time_unit" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user_task_settings" ALTER COLUMN "reminder_time_value" DROP DEFAULT`);
    }

}
