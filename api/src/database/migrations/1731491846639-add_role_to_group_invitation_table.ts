import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRoleToGroupInvitationTable1731491846639 implements MigrationInterface {
    name = 'AddRoleToGroupInvitationTable1731491846639'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."group_invitation_role_enum" AS ENUM('moderator', 'owner', 'member')`);
        await queryRunner.query(`ALTER TABLE "group_invitation" ADD "role" "public"."group_invitation_role_enum" NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "group_invitation" DROP COLUMN "role"`);
        await queryRunner.query(`DROP TYPE "public"."group_invitation_role_enum"`);
    }

}
