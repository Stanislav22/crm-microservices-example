import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTaskRegular1739149978825 implements MigrationInterface {
    name = 'AddTaskRegular1739149978825'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."task_regular_regular_type_enum" AS ENUM('week', 'month', 'day')`);
        await queryRunner.query(`CREATE TYPE "public"."task_regular_end_regular_type_enum" AS ENUM('newer', 'specificDay')`);
        await queryRunner.query(`CREATE TABLE "task_regular" ("id" SERIAL NOT NULL, "regular_type" "public"."task_regular_regular_type_enum" NOT NULL DEFAULT 'week', "regular_value" jsonb, "end_regular_type" "public"."task_regular_end_regular_type_enum" NOT NULL DEFAULT 'newer', "end_regular_value" jsonb, "days_from_task_creation" integer NOT NULL, "task_id" integer NOT NULL, CONSTRAINT "REL_2df8f62523c9002377ae6eaceb" UNIQUE ("task_id"), CONSTRAINT "PK_c3ce732ab4e491d6292715896db" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "task_regular" ADD CONSTRAINT "FK_2df8f62523c9002377ae6eaceb2" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "task_regular" DROP CONSTRAINT "FK_2df8f62523c9002377ae6eaceb2"`);
        await queryRunner.query(`DROP TABLE "task_regular"`);
        await queryRunner.query(`DROP TYPE "public"."task_regular_end_regular_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."task_regular_regular_type_enum"`);
    }

}
