import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIndexedToGroupInvitations1741882388459 implements MigrationInterface {
  name = 'AddIndexedToGroupInvitations1741882388459';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX "idx_group_invitation_group_id" ON "group_invitation" ("group_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_group_invitation_status" ON "group_invitation" ("status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_group_invitation_user_id" ON "group_invitation" ("user_id") `,
    );
    await queryRunner.query(`CREATE INDEX "idx_group_is_archived" ON "groups" ("is_archived") `);
    await queryRunner.query(`CREATE INDEX "idx_group_is_system" ON "groups" ("is_system") `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_group_is_system"`);
    await queryRunner.query(`DROP INDEX "public"."idx_group_is_archived"`);
    await queryRunner.query(`DROP INDEX "public"."idx_group_invitation_user_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_group_invitation_status"`);
    await queryRunner.query(`DROP INDEX "public"."idx_group_invitation_group_id"`);
  }
}
