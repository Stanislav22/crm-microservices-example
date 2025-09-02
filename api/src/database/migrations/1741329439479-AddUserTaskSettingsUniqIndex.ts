import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserTaskSettingsUniqIndex1741329439479 implements MigrationInterface {
    name = 'AddUserTaskSettingsUniqIndex1741329439479'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_ae8001ca2247dace137a69c6ec" ON "user_task_settings" ("task_id", "user_id") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_ae8001ca2247dace137a69c6ec"`);
    }

}
