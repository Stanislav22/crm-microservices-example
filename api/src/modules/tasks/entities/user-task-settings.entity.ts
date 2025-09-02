import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

import { UserEntity } from '../../users/entities/user.entity';
import { NotificationTimeUnit } from '../enums/notification-time-unit.enum';

import { TaskEntity } from './task.entity';

@Entity('user_task_settings')
@Index(['task_id', 'user_id'], { unique: true })
export class UserTaskSettingsEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @Column()
  task_id: number;

  @Column({ default: false })
  is_pinned: boolean;

  @Column({ default: false })
  is_priority: boolean;

  @Column({ default: true })
  notifications_enabled: boolean;

  @Column({ type: 'int', nullable: true, default: 24 })
  reminder_time_value: number;

  @Column({
    type: 'enum',
    enum: NotificationTimeUnit,
    nullable: true,
    default: NotificationTimeUnit.HOURS,
  })
  reminder_time_unit: NotificationTimeUnit;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @ManyToOne(() => TaskEntity, task => task.user_task_settings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'task_id' })
  task: TaskEntity;
}
