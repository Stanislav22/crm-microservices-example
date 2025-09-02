import { MigrationInterface, QueryRunner } from "typeorm";

export class RemovePermissionSubroupsTable1730454049702 implements MigrationInterface {
    name = 'RemovePermissionSubroupsTable1730454049702'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "permissions" DROP CONSTRAINT IF EXISTS "FK_73d553e7f2b3e7caaf883e90bec"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "permission_subgroups"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "permission_subgroups" (
            "id" SERIAL NOT NULL, 
            "name" character varying NOT NULL, 
            "group_id" integer NOT NULL, 
            CONSTRAINT "UQ_3430edae1a69c2749a99d27abd4" UNIQUE ("name"), 
            CONSTRAINT "PK_88749baf0b0fe2baa56b819f10a" PRIMARY KEY ("id")
        )`);

        await queryRunner.query(`ALTER TABLE "permission_subgroups" 
            ADD CONSTRAINT "FK_79f9aa1f64049f8eb186f45a84f" 
            FOREIGN KEY ("group_id") 
            REFERENCES "permission_groups"("id") 
            ON DELETE NO ACTION 
            ON UPDATE NO ACTION`
        );
    }

}
