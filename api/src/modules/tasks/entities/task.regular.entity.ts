import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

import { TaskEndRegularType } from '../enums/task.end-regular.types.enum';
import { TaskRegularType } from '../enums/task.regular.types.enum';

import { TaskEntity } from './task.entity';

@Entity('task_regular')
export class TaskRegularEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: TaskRegularType,
    default: TaskRegularType.WEEK,
  })
  regular_type: TaskRegularType;

  @Column({ type: 'jsonb', nullable: true })
  regular_value: any;

  @Column({
    type: 'enum',
    enum: TaskEndRegularType,
    default: TaskEndRegularType.NEWER,
  })
  end_regular_type: TaskEndRegularType;

  @Column({ type: 'jsonb', nullable: true })
  end_regular_value: any;

  @Column()
  days_from_task_creation: number;

  @Column()
  task_id: number;

  @OneToOne(() => TaskEntity, task => task.regular, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'task_id' })
  task: TaskEntity;
}
