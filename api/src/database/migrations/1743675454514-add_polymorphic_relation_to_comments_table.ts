import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPolymorphicRelationToCommentsTable1743675454514 implements MigrationInterface {
  name = 'AddPolymorphicRelationToCommentsTable1743675454514';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Step 1: Add new columns (nullable initially)
    await queryRunner.query(`ALTER TABLE "comments"
        ADD "entity_type" character varying`);
    await queryRunner.query(`ALTER TABLE "comments"
        ADD "entity_id" integer`);

    // Step 2: Migrate data in batches
    const batchSize = 50000;

    // Find the min and max IDs
    const rangeResult = await queryRunner.query(`
        SELECT MIN(id) as min_id, MAX(id) as max_id
        FROM "comments"
        WHERE "task_id" IS NOT NULL
    `);

    if (rangeResult.length > 0 && rangeResult[0].min_id !== null) {
      const minId = parseInt(rangeResult[0].min_id);
      const maxId = parseInt(rangeResult[0].max_id);
      const totalComments = maxId - minId + 1;

      console.log(
        `Starting migration of comments from ID ${minId} to ${maxId} (estimated ${totalComments} records)`,
      );

      // Process in ID ranges
      for (let startId = minId; startId <= maxId; startId += batchSize) {
        const endId = Math.min(startId + batchSize - 1, maxId);

        await queryRunner.query(`
            UPDATE "comments"
            SET "entity_type" = 'TaskEntity',
                "entity_id"   = "task_id"
            WHERE id BETWEEN ${startId} AND ${endId}
              AND "task_id" IS NOT NULL
              AND "entity_type" IS NULL
        `);

        console.log(`Processed comments with IDs ${startId} to ${endId}`);
      }

      // Verify migration success
      const unmigrated = await queryRunner.query(`
          SELECT COUNT(*) as count
          FROM "comments"
          WHERE "task_id" IS NOT NULL
            AND ("entity_id" IS NULL OR "entity_type" IS NULL)
      `);

      if (parseInt(unmigrated[0].count) > 0) {
        throw new Error(
          `Migration failed: ${unmigrated[0].count} comments were not migrated properly`,
        );
      }

      console.log('Data migration completed successfully');
    } else {
      console.log('No comments with task_id found to migrate');
    }

    // Step 3: Set NOT NULL constraints after data migration
    await queryRunner.query(`ALTER TABLE "comments"
        ALTER COLUMN "entity_type" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "comments"
        ALTER COLUMN "entity_id" SET NOT NULL`);

    // Step 4: Create index for the new polymorphic fields
    await queryRunner.query(
      `CREATE INDEX "idx_comments_entity" ON "comments" ("entity_type", "entity_id")`,
    );

    // Step 5: Drop the task_id column
    await queryRunner.query(`ALTER TABLE "comments"
        DROP COLUMN "task_id"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Step 1: Recreate task_id column
    await queryRunner.query(`ALTER TABLE "comments"
        ADD "task_id" integer`);

    // Step 2: Restore data in batches for TaskEntity types
    const batchSize = 50000;

    // Find the min and max IDs
    const rangeResult = await queryRunner.query(`
        SELECT MIN(id) as min_id, MAX(id) as max_id
        FROM "comments"
        WHERE "entity_type" = 'TaskEntity'
    `);

    if (rangeResult.length > 0 && rangeResult[0].min_id !== null) {
      const minId = parseInt(rangeResult[0].min_id);
      const maxId = parseInt(rangeResult[0].max_id);

      console.log(`Starting rollback of comments from ID ${minId} to ${maxId}`);

      // Process in ID ranges
      for (let startId = minId; startId <= maxId; startId += batchSize) {
        const endId = Math.min(startId + batchSize - 1, maxId);

        await queryRunner.query(`
            UPDATE "comments"
            SET "task_id" = "entity_id"
            WHERE id BETWEEN ${startId} AND ${endId}
              AND "entity_type" = 'TaskEntity'
        `);

        console.log(`Rolled back comments with IDs ${startId} to ${endId}`);
      }

      console.log('Rollback completed successfully');
    } else {
      console.log('No TaskEntity comments found to roll back');
    }

    // Step 3: Drop the created index
    await queryRunner.query(`DROP INDEX "public"."idx_comments_entity"`);

    // Step 4: Drop the polymorphic columns
    await queryRunner.query(`ALTER TABLE "comments"
        DROP COLUMN "entity_id"`);
    await queryRunner.query(`ALTER TABLE "comments"
        DROP COLUMN "entity_type"`);
  }
}
