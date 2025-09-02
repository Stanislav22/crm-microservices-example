import { MigrationInterface, QueryRunner } from "typeorm";

export class AddColumnLinkInTheGroup1739446824955 implements MigrationInterface {
    name = 'AddColumnLinkInTheGroup1739446824955'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "groups" ADD "link" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "groups" DROP COLUMN "link"`);
    }

}
