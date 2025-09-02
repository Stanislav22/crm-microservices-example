import { MigrationInterface, QueryRunner } from "typeorm";

export class AddColumnRequiresResultCommentToTaskTable1738935155000 implements MigrationInterface {
    name = 'AddColumnRequiresResultCommentToTaskTable1738935155000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tasks" ADD "requires_result_comment" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`DROP INDEX "public"."IDX_35d5efa4074badb52215618e42"`);
        await queryRunner.query(`ALTER TYPE "public"."group_invitation_status_enum" RENAME TO "group_invitation_status_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."group_invitation_status_enum" AS ENUM('not_member', 'pending', 'invited', 'member', 'current')`);
        await queryRunner.query(`ALTER TABLE "group_invitation" ALTER COLUMN "status" TYPE "public"."group_invitation_status_enum" USING "status"::"text"::"public"."group_invitation_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."group_invitation_status_enum_old"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_35d5efa4074badb52215618e42" ON "group_invitation" ("user_id", "group_id", "status", "role") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_35d5efa4074badb52215618e42"`);
        await queryRunner.query(`CREATE TYPE "public"."group_invitation_status_enum_old" AS ENUM('not_member', 'pending', 'invited', 'member')`);
        await queryRunner.query(`ALTER TABLE "group_invitation" ALTER COLUMN "status" TYPE "public"."group_invitation_status_enum_old" USING "status"::"text"::"public"."group_invitation_status_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."group_invitation_status_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."group_invitation_status_enum_old" RENAME TO "group_invitation_status_enum"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_35d5efa4074badb52215618e42" ON "group_invitation" ("group_id", "status", "user_id", "role") `);
        await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "requires_result_comment"`);
    }

}
