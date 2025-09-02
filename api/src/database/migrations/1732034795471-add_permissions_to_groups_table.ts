import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPermissionsToGroupsTable1732034795471 implements MigrationInterface {
    name = 'AddPermissionsToGroupsTable1732034795471'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "groups" ADD "permissions" jsonb NOT NULL DEFAULT '[]'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "groups" DROP COLUMN "permissions"`);
    }

}
