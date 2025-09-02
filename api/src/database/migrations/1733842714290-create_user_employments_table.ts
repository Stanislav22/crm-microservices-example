import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUserEmploymentsTable1733842714290 implements MigrationInterface {
    name = 'CreateUserEmploymentsTable1733842714290'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user_employments" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "start_date" TIMESTAMP NOT NULL, "end_date" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "PK_0d89d040cc8966c33acb4ed7d00" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user_employments" ADD CONSTRAINT "FK_717b9ce0e72affcd1dee1926cc4" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_employments" DROP CONSTRAINT "FK_717b9ce0e72affcd1dee1926cc4"`);
        await queryRunner.query(`DROP TABLE "user_employments"`);
    }

}
