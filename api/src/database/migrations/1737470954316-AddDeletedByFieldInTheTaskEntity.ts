import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeletedByFieldInTheTaskEntity1737470954316 implements MigrationInterface {
    name = 'AddDeletedByFieldInTheTaskEntity1737470954316'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tasks" ADD "deletion_initiator_id" integer`);
        await queryRunner.query(`ALTER TABLE "tasks" ADD CONSTRAINT "FK_d06678430496196ff31d42d8b2a" FOREIGN KEY ("deletion_initiator_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tasks" DROP CONSTRAINT "FK_d06678430496196ff31d42d8b2a"`);
        await queryRunner.query(`ALTER TABLE "tasks" DROP COLUMN "deletion_initiator_id"`);
    }

}
