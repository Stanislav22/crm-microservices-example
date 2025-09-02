import { MigrationInterface, QueryRunner } from "typeorm";

export class AddLastOnlineAtColumnToUsersTable1737734105873 implements MigrationInterface {
    name = 'AddLastOnlineAtColumnToUsersTable1737734105873'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "last_online_at" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "last_online_at"`);
    }

}
