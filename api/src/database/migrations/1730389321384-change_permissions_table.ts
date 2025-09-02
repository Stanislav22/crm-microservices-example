import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangePermissionsTable1730389321384 implements MigrationInterface {
    name = 'ChangePermissionsTable1730389321384'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "permissions" DROP CONSTRAINT "FK_73d553e7f2b3e7caaf883e90bec"`);
        await queryRunner.query(`ALTER TABLE "permissions" DROP CONSTRAINT "FK_e152e0aa9e0df7ed44539db894c"`);
        await queryRunner.query(`ALTER TABLE "permissions" DROP COLUMN "parent_id"`);
        await queryRunner.query(`ALTER TABLE "permissions" DROP COLUMN "subgroup_id"`);
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "translations"`);
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "base_language"`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "deleted_at" TIMESTAMP`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "base_language" character varying(10) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "translations" jsonb NOT NULL`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD "subgroup_id" integer`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD "parent_id" integer`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD CONSTRAINT "FK_e152e0aa9e0df7ed44539db894c" FOREIGN KEY ("parent_id") REFERENCES "permissions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD CONSTRAINT "FK_73d553e7f2b3e7caaf883e90bec" FOREIGN KEY ("subgroup_id") REFERENCES "permission_subgroups"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
