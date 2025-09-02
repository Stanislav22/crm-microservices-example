import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeDepartmentHeadUserRelation1730029447156 implements MigrationInterface {
    name = 'ChangeDepartmentHeadUserRelation1730029447156'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "departments" DROP CONSTRAINT "FK_8a78ebfafe22243a64d0b91239c"`);
        await queryRunner.query(`ALTER TABLE "departments" DROP CONSTRAINT "REL_8a78ebfafe22243a64d0b91239"`);
        await queryRunner.query(`ALTER TABLE "departments" ADD CONSTRAINT "FK_8a78ebfafe22243a64d0b91239c" FOREIGN KEY ("head_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "departments" DROP CONSTRAINT "FK_8a78ebfafe22243a64d0b91239c"`);
        await queryRunner.query(`ALTER TABLE "departments" ADD CONSTRAINT "REL_8a78ebfafe22243a64d0b91239" UNIQUE ("head_id")`);
        await queryRunner.query(`ALTER TABLE "departments" ADD CONSTRAINT "FK_8a78ebfafe22243a64d0b91239c" FOREIGN KEY ("head_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
