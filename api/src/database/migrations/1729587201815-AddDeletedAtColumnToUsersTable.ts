import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedAtColumnToUsersTable1729587201815 implements MigrationInterface {
    name = 'AddDeletedAtColumnToUsersTable1729587201815'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "deleted_at" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deleted_at"`);
    }

}
