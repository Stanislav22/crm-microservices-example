import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangesForRolesAndPermissions1739988491535 implements MigrationInterface {
    name = 'ChangesForRolesAndPermissions1739988491535'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "permissions" DROP CONSTRAINT "FK_f34a6308df22510d840dd3ce1fc"`);
        await queryRunner.query(`ALTER TABLE "permissions" DROP COLUMN "group_id"`);
        await queryRunner.query(`ALTER TABLE "permissions" DROP COLUMN "description"`);
        await queryRunner.query(`CREATE TYPE "public"."permissions_group_enum" AS ENUM('settings', 'organization', 'tasks', 'groups')`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD "group" "public"."permissions_group_enum" NOT NULL`);
        await queryRunner.query(`CREATE TYPE "public"."permissions_subgroup_enum" AS ENUM('user_task', 'all_task')`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD "subgroup" "public"."permissions_subgroup_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."permissions_additional_enum" RENAME TO "permissions_additional_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."permissions_additional_enum" AS ENUM('creator', 'responsible', 'co_performer', 'observer')`);
        await queryRunner.query(`ALTER TABLE "permissions" ALTER COLUMN "additional" TYPE "public"."permissions_additional_enum"[] USING "additional"::"text"::"public"."permissions_additional_enum"[]`);
        await queryRunner.query(`DROP TYPE "public"."permissions_additional_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."permissions_additional_enum_old" AS ENUM('CREATOR', 'RESPONSIBLE', 'CO_PERFORMER', 'OBSERVER')`);
        await queryRunner.query(`ALTER TABLE "permissions" ALTER COLUMN "additional" TYPE "public"."permissions_additional_enum_old"[] USING "additional"::"text"::"public"."permissions_additional_enum_old"[]`);
        await queryRunner.query(`DROP TYPE "public"."permissions_additional_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."permissions_additional_enum_old" RENAME TO "permissions_additional_enum"`);
        await queryRunner.query(`ALTER TABLE "permissions" DROP COLUMN "subgroup"`);
        await queryRunner.query(`DROP TYPE "public"."permissions_subgroup_enum"`);
        await queryRunner.query(`ALTER TABLE "permissions" DROP COLUMN "group"`);
        await queryRunner.query(`DROP TYPE "public"."permissions_group_enum"`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD "description" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD "group_id" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD CONSTRAINT "FK_f34a6308df22510d840dd3ce1fc" FOREIGN KEY ("group_id") REFERENCES "permission_groups"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
