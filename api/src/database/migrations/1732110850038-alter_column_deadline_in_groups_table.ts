import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterColumnDeadlineInGroupsTable1732110850038 implements MigrationInterface {
    name = 'AlterColumnDeadlineInGroupsTable1732110850038'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "groups" ALTER COLUMN "deadline" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "groups" ALTER COLUMN "deadline" DROP DEFAULT`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "groups" ALTER COLUMN "deadline" SET DEFAULT ('now'::text)::date`);
        await queryRunner.query(`ALTER TABLE "groups" ALTER COLUMN "deadline" SET NOT NULL`);
    }

}
