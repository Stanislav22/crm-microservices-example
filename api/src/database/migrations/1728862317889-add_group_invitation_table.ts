import { MigrationInterface, QueryRunner } from "typeorm";

export class AddGroupInvitationTable1728862317889 implements MigrationInterface {
    name = 'AddGroupInvitationTable1728862317889'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."group_invitation_status_enum" AS ENUM('not_member', 'pending', 'invited', 'member')`);
        await queryRunner.query(`CREATE TABLE "group_invitation" ("id" SERIAL NOT NULL, "group_id" integer NOT NULL, "status" "public"."group_invitation_status_enum" NOT NULL, "user_id" integer NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_355b6961ab356c14344bf323764" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_021beede432c1ccc1e33f2cf3d" ON "group_invitation" ("user_id", "group_id") `);
        await queryRunner.query(`ALTER TABLE "group_invitation" ADD CONSTRAINT "FK_eb10d33ede2fa8dce934492c5a7" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "group_invitation" ADD CONSTRAINT "FK_effbac15d76385eb44272abfd65" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "group_invitation" DROP CONSTRAINT "FK_effbac15d76385eb44272abfd65"`);
        await queryRunner.query(`ALTER TABLE "group_invitation" DROP CONSTRAINT "FK_eb10d33ede2fa8dce934492c5a7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_021beede432c1ccc1e33f2cf3d"`);
        await queryRunner.query(`DROP TABLE "group_invitation"`);
        await queryRunner.query(`DROP TYPE "public"."group_invitation_status_enum"`);
    }

}
