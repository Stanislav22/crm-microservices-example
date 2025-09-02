import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCascadeDeleteToUserTaskSettings1741643518596 implements MigrationInterface {
    name = 'AddCascadeDeleteToUserTaskSettings1741643518596'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_task_settings" DROP CONSTRAINT "FK_c0d02bdcae8bbab6de2b4600ff4"`);
        await queryRunner.query(`ALTER TABLE "user_task_settings" ADD CONSTRAINT "FK_c0d02bdcae8bbab6de2b4600ff4" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_task_settings" DROP CONSTRAINT "FK_c0d02bdcae8bbab6de2b4600ff4"`);
        await queryRunner.query(`ALTER TABLE "user_task_settings" ADD CONSTRAINT "FK_c0d02bdcae8bbab6de2b4600ff4" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
