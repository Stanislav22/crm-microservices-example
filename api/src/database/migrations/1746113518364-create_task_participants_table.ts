import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateTaskParticipantsTable1746113518364 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create the task participant role enum
    await queryRunner.query(`
      CREATE TYPE task_participant_role_enum AS ENUM (
        'creator',
        'responsible',
        'observer',
        'co_performer'
      );
    `);

    // Create the task_participants table
    await queryRunner.createTable(
      new Table({
        name: 'task_participants',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'task_id',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'user_id',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'role',
            type: 'task_participant_role_enum', // Using the enum type
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            isNullable: false,
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            isNullable: false,
            default: 'now()',
          },
        ],
        // Add a unique constraint for task_id, user_id, and role
        uniques: [
          {
            name: 'uk_task_participants_task_user_role',
            columnNames: ['task_id', 'user_id', 'role'],
          },
        ],
      }),
      true,
    );

    // Add foreign keys
    await queryRunner.createForeignKey(
      'task_participants',
      new TableForeignKey({
        columnNames: ['task_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tasks',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'task_participants',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createIndex(
      'task_participants',
      new TableIndex({
        name: 'idx_task_participants_user_task',
        columnNames: ['user_id', 'task_id'],
      }),
    );

    await queryRunner.createIndex(
      'task_participants',
      new TableIndex({
        name: 'idx_task_participants_role_task',
        columnNames: ['role', 'task_id'],
      }),
    );

    // Populate the table with existing data from creator_id and responsible_id
    await queryRunner.query(`
      -- Insert creators
      INSERT INTO task_participants (task_id, user_id, role)
      SELECT id, creator_id, 'creator'::task_participant_role_enum
      FROM tasks
      WHERE creator_id IS NOT NULL
      ON CONFLICT DO NOTHING;

      -- Insert responsibles
      INSERT INTO task_participants (task_id, user_id, role)
      SELECT id, responsible_id, 'responsible'::task_participant_role_enum
      FROM tasks
      WHERE responsible_id IS NOT NULL
      ON CONFLICT DO NOTHING;

      -- Insert observers
      INSERT INTO task_participants (task_id, user_id, role)
      SELECT task_id, observer_id, 'observer'::task_participant_role_enum
      FROM tasks_observers
      ON CONFLICT DO NOTHING;

      -- Insert co-performers
      INSERT INTO task_participants (task_id, user_id, role)
      SELECT task_id, co_performer_id, 'co_performer'::task_participant_role_enum
      FROM tasks_co_performers
      ON CONFLICT DO NOTHING;
    `);

    // Create database triggers to keep the denormalized table in sync
    await queryRunner.query(`
      -- Trigger function for tasks table
      CREATE OR REPLACE FUNCTION update_task_participants()
      RETURNS TRIGGER AS $$
      BEGIN
        -- Handle creator changes
        IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.creator_id IS DISTINCT FROM NEW.creator_id) THEN
          IF NEW.creator_id IS NOT NULL THEN
            INSERT INTO task_participants (task_id, user_id, role)
            VALUES (NEW.id, NEW.creator_id, 'creator'::task_participant_role_enum)
            ON CONFLICT (task_id, user_id, role) DO NOTHING;
          END IF;
          
          IF TG_OP = 'UPDATE' AND OLD.creator_id IS NOT NULL AND OLD.creator_id IS DISTINCT FROM NEW.creator_id THEN
            DELETE FROM task_participants 
            WHERE task_id = NEW.id AND user_id = OLD.creator_id AND role = 'creator'::task_participant_role_enum;
          END IF;
        END IF;

        -- Handle responsible changes
        IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.responsible_id IS DISTINCT FROM NEW.responsible_id) THEN
          IF NEW.responsible_id IS NOT NULL THEN
            INSERT INTO task_participants (task_id, user_id, role)
            VALUES (NEW.id, NEW.responsible_id, 'responsible'::task_participant_role_enum)
            ON CONFLICT (task_id, user_id, role) DO NOTHING;
          END IF;
          
          IF TG_OP = 'UPDATE' AND OLD.responsible_id IS NOT NULL AND OLD.responsible_id IS DISTINCT FROM NEW.responsible_id THEN
            DELETE FROM task_participants 
            WHERE task_id = NEW.id AND user_id = OLD.responsible_id AND role = 'responsible'::task_participant_role_enum;
          END IF;
        END IF;

        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      -- Trigger for tasks table
      CREATE TRIGGER tasks_update_participants
      AFTER INSERT OR UPDATE OF creator_id, responsible_id ON tasks
      FOR EACH ROW
      EXECUTE FUNCTION update_task_participants();

      -- Trigger function for tasks_observers
      CREATE OR REPLACE FUNCTION update_observer_participants()
      RETURNS TRIGGER AS $$
      BEGIN
        IF TG_OP = 'INSERT' THEN
          INSERT INTO task_participants (task_id, user_id, role)
          VALUES (NEW.task_id, NEW.observer_id, 'observer'::task_participant_role_enum)
          ON CONFLICT (task_id, user_id, role) DO NOTHING;
        ELSIF TG_OP = 'DELETE' THEN
          DELETE FROM task_participants 
          WHERE task_id = OLD.task_id AND user_id = OLD.observer_id AND role = 'observer'::task_participant_role_enum;
        END IF;
        RETURN NULL;
      END;
      $$ LANGUAGE plpgsql;

      -- Trigger for tasks_observers
      CREATE TRIGGER observers_update_participants
      AFTER INSERT OR DELETE ON tasks_observers
      FOR EACH ROW
      EXECUTE FUNCTION update_observer_participants();

      -- Trigger function for tasks_co_performers
      CREATE OR REPLACE FUNCTION update_co_performer_participants()
      RETURNS TRIGGER AS $$
      BEGIN
        IF TG_OP = 'INSERT' THEN
          INSERT INTO task_participants (task_id, user_id, role)
          VALUES (NEW.task_id, NEW.co_performer_id, 'co_performer'::task_participant_role_enum)
          ON CONFLICT (task_id, user_id, role) DO NOTHING;
        ELSIF TG_OP = 'DELETE' THEN
          DELETE FROM task_participants 
          WHERE task_id = OLD.task_id AND user_id = OLD.co_performer_id AND role = 'co_performer'::task_participant_role_enum;
        END IF;
        RETURN NULL;
      END;
      $$ LANGUAGE plpgsql;

      -- Trigger for tasks_co_performers
      CREATE TRIGGER co_performers_update_participants
      AFTER INSERT OR DELETE ON tasks_co_performers
      FOR EACH ROW
      EXECUTE FUNCTION update_co_performer_participants();
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop triggers
    await queryRunner.query('DROP TRIGGER IF EXISTS tasks_update_participants ON tasks');
    await queryRunner.query('DROP FUNCTION IF EXISTS update_task_participants()');

    await queryRunner.query(
      'DROP TRIGGER IF EXISTS observers_update_participants ON tasks_observers',
    );
    await queryRunner.query('DROP FUNCTION IF EXISTS update_observer_participants()');

    await queryRunner.query(
      'DROP TRIGGER IF EXISTS co_performers_update_participants ON tasks_co_performers',
    );
    await queryRunner.query('DROP FUNCTION IF EXISTS update_co_performer_participants()');

    // Drop the task_participants table
    await queryRunner.dropTable('task_participants', true, true, true);

    // Drop the enum type
    await queryRunner.query('DROP TYPE IF EXISTS task_participant_role_enum');
  }
}
