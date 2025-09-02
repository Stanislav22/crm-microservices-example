import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCasscadeDeleteToUserInvitations1741805839235 implements MigrationInterface {
  name = 'AddCasscadeDeleteToUserInvitations1741805839235';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "group_invitation"
        DROP CONSTRAINT "FK_effbac15d76385eb44272abfd65"`);
    await queryRunner.query(`ALTER TABLE "group_invitation"
        ADD CONSTRAINT "FK_effbac15d76385eb44272abfd65" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "group_invitation"
        DROP CONSTRAINT "FK_effbac15d76385eb44272abfd65"`);
    await queryRunner.query(`ALTER TABLE "group_invitation"
        ADD CONSTRAINT "FK_effbac15d76385eb44272abfd65" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
  }
}
