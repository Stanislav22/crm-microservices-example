import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUserSubordinateTable1732724479688 implements MigrationInterface {
    name = 'CreateUserSubordinateTable1732724479688'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user_subordinate" ("user_id" integer NOT NULL, "subordinated_user_id" integer NOT NULL, CONSTRAINT "PK_f8526281732606d99e153c54e54" PRIMARY KEY ("user_id", "subordinated_user_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_8526403ecd8af35a3857874f8a" ON "user_subordinate" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_665e3757c6c81c918bb5f18cb9" ON "user_subordinate" ("subordinated_user_id") `);
        await queryRunner.query(`ALTER TABLE "groups" ALTER COLUMN "deadline" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "groups" ALTER COLUMN "deadline" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user_subordinate" ADD CONSTRAINT "FK_8526403ecd8af35a3857874f8af" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_subordinate" ADD CONSTRAINT "FK_665e3757c6c81c918bb5f18cb9a" FOREIGN KEY ("subordinated_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_subordinate" DROP CONSTRAINT "FK_665e3757c6c81c918bb5f18cb9a"`);
        await queryRunner.query(`ALTER TABLE "user_subordinate" DROP CONSTRAINT "FK_8526403ecd8af35a3857874f8af"`);
        await queryRunner.query(`ALTER TABLE "groups" ALTER COLUMN "deadline" SET DEFAULT ('now'::text)::date`);
        await queryRunner.query(`ALTER TABLE "groups" ALTER COLUMN "deadline" SET NOT NULL`);
        await queryRunner.query(`DROP INDEX "public"."IDX_665e3757c6c81c918bb5f18cb9"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8526403ecd8af35a3857874f8a"`);
        await queryRunner.query(`DROP TABLE "user_subordinate"`);
    }

}
