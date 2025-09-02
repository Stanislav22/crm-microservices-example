import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIndexesToTasksAndRelatedEntities1741193617796 implements MigrationInterface {
  name = 'AddIndexesToTasksAndRelatedEntities1741193617796';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE INDEX "idx_comment_reactions_comment_id" ON "comment_reactions" ("comment_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_comment_reactions_user_id" ON "comment_reactions" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_comment_reactions_type" ON "comment_reactions" ("reaction_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_comment_views_comment_id" ON "comment_views" ("comment_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_comment_views_user_id" ON "comment_views" ("user_id") `,
    );
    await queryRunner.query(`CREATE INDEX "idx_comments_task_id" ON "comments" ("task_id") `);
    await queryRunner.query(`CREATE INDEX "idx_comments_parent_id" ON "comments" ("parent_id") `);
    await queryRunner.query(`CREATE INDEX "idx_comments_author_id" ON "comments" ("author_id") `);
    await queryRunner.query(
      `CREATE INDEX "idx_task_checklists_task_id" ON "task_checklists" ("task_id") `,
    );
    await queryRunner.query(`CREATE INDEX "idx_tasks_parent_id" ON "tasks" ("parent_id") `);
    await queryRunner.query(`CREATE INDEX "idx_tasks_creator_id" ON "tasks" ("creator_id") `);
    await queryRunner.query(
      `CREATE INDEX "idx_tasks_responsible_id" ON "tasks" ("responsible_id") `,
    );
    await queryRunner.query(`CREATE INDEX "idx_tasks_company_id" ON "tasks" ("company_id") `);
    await queryRunner.query(`CREATE INDEX "idx_tasks_group_id" ON "tasks" ("group_id") `);
    await queryRunner.query(`CREATE INDEX "idx_tasks_status" ON "tasks" ("status") `);
    await queryRunner.query(`CREATE INDEX "idx_tasks_deleted_at" ON "tasks" ("deleted_at") `);
    await queryRunner.query(`CREATE INDEX "idx_tasks_deadline" ON "tasks" ("deadline") `);
    await queryRunner.query(
      `CREATE INDEX "idx_tasks_company_status" ON "tasks" ("company_id", "status") `,
    );
    await queryRunner.query(`CREATE INDEX "idx_files_company_id" ON "files" ("company_id") `);
    await queryRunner.query(`CREATE INDEX "idx_files_entity_type" ON "files" ("entity_type") `);
    await queryRunner.query(`CREATE INDEX "idx_files_entity_id" ON "files" ("entity_id") `);
    await queryRunner.query(`CREATE INDEX "idx_files_type" ON "files" ("type") `);
    await queryRunner.query(
      `CREATE INDEX "idx_files_entity_relation" ON "files" ("entity_id", "entity_type") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."idx_files_entity_relation"`);
    await queryRunner.query(`DROP INDEX "public"."idx_files_type"`);
    await queryRunner.query(`DROP INDEX "public"."idx_files_entity_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_files_entity_type"`);
    await queryRunner.query(`DROP INDEX "public"."idx_files_company_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_company_status"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_deadline"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_deleted_at"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_status"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_group_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_company_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_responsible_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_creator_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_parent_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_task_checklists_task_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_comments_author_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_comments_parent_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_comments_task_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_comment_views_user_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_comment_views_comment_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_comment_reactions_type"`);
    await queryRunner.query(`DROP INDEX "public"."idx_comment_reactions_user_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_comment_reactions_comment_id"`);
  }
}
