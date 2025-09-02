import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterCommentsTable1730363270300 implements MigrationInterface {
    name = 'AlterCommentsTable1730363270300'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "comments" DROP COLUMN "link_url"`);
        await queryRunner.query(`ALTER TABLE "comments" ALTER COLUMN "content" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "comments" ALTER COLUMN "content" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "comments" ADD "link_url" character varying`);
    }

}
