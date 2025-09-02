import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { TaskEntity } from './task.entity';

@Entity('task_checklists')
export class TasksChecklistEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false })
  @Index('idx_task_checklists_task_id')
  task_id: number;

  @Column({ nullable: true })
  created_by: number;

  @Column({ nullable: false })
  title: string;

  @Column({ nullable: false })
  done: boolean;

  @Column({ type: 'jsonb', nullable: true })
  options: any;

  @Column({ nullable: true })
  created_at: Date;

  @Column({ nullable: true })
  updated_at: Date;

  /*
   * Relations
   * */

  @ManyToOne(() => TaskEntity, task => task.checklists, {
    eager: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'task_id' })
  task: TaskEntity;
}
