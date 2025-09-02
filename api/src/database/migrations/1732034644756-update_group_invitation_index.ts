import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateGroupInvitationIndex1732034644756 implements MigrationInterface {
    name = 'UpdateGroupInvitationIndex1732034644756'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_021beede432c1ccc1e33f2cf3d"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_35d5efa4074badb52215618e42" ON "group_invitation" ("user_id", "group_id", "status", "role") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_35d5efa4074badb52215618e42"`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_021beede432c1ccc1e33f2cf3d" ON "group_invitation" ("group_id", "user_id") `);
    }

}
