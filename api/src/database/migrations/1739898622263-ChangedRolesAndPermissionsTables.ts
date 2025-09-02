import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangedRolesAndPermissionsTables1739898622263 implements MigrationInterface {
    name = 'ChangedRolesAndPermissionsTables1739898622263'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "is_intranet"`);
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "is_extranet"`);
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "key"`);
        await queryRunner.query(`CREATE TYPE "public"."permissions_additional_enum" AS ENUM('CREATOR', 'RESPONSIBLE', 'CO_PERFORMER', 'OBSERVER')`);
        await queryRunner.query(`ALTER TABLE "permissions" ADD "additional" "public"."permissions_additional_enum" array`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "is_system" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TYPE "public"."files_type_enum" RENAME TO "files_type_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."files_type_enum" AS ENUM('pictures', 'documents', 'avatars')`);
        await queryRunner.query(`ALTER TABLE "files" ALTER COLUMN "type" TYPE "public"."files_type_enum" USING "type"::"text"::"public"."files_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."files_type_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."files_type_enum_old" AS ENUM('pictures', 'documents', 'avatars')`);
        await queryRunner.query(`ALTER TABLE "files" ALTER COLUMN "type" TYPE "public"."files_type_enum_old" USING "type"::"text"::"public"."files_type_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."files_type_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."files_type_enum_old" RENAME TO "files_type_enum"`);
        await queryRunner.query(`ALTER TABLE "roles" DROP COLUMN "is_system"`);
        await queryRunner.query(`ALTER TABLE "permissions" DROP COLUMN "additional"`);
        await queryRunner.query(`DROP TYPE "public"."permissions_additional_enum"`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "key" character varying`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "is_extranet" boolean NOT NULL`);
        await queryRunner.query(`ALTER TABLE "roles" ADD "is_intranet" boolean NOT NULL`);
    }

}
