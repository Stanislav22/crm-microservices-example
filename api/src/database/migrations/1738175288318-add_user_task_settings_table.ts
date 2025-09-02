import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserTaskSettingsTable1738175288318 implements MigrationInterface {
    name = 'AddUserTaskSettingsTable1738175288318'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."user_task_settings_reminder_time_unit_enum" AS ENUM('HOURS', 'DAYS', 'WEEKS')`);
        await queryRunner.query(`CREATE TABLE "user_task_settings" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "task_id" integer NOT NULL, "is_priority" boolean NOT NULL DEFAULT false, "notifications_enabled" boolean NOT NULL DEFAULT true, "reminder_time_value" integer, "reminder_time_unit" "public"."user_task_settings_reminder_time_unit_enum", "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d745aeb227c97f0603962a53281" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user_task_settings" ADD CONSTRAINT "FK_ee6a7702106c6f6f65bc08c16f5" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_task_settings" ADD CONSTRAINT "FK_c0d02bdcae8bbab6de2b4600ff4" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_task_settings" DROP CONSTRAINT "FK_c0d02bdcae8bbab6de2b4600ff4"`);
        await queryRunner.query(`ALTER TABLE "user_task_settings" DROP CONSTRAINT "FK_ee6a7702106c6f6f65bc08c16f5"`);
        await queryRunner.query(`DROP TABLE "user_task_settings"`);
        await queryRunner.query(`DROP TYPE "public"."user_task_settings_reminder_time_unit_enum"`);
    }

}
