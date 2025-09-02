import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIsOnlineColumnToUsersTable1737730560776 implements MigrationInterface {
    name = 'AddIsOnlineColumnToUsersTable1737730560776'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "is_online" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "is_online"`);
    }

}
