import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { CompanyEntity } from '../../company/entity/company.entity';
import { FileEntity } from '../../files/entities/file.entity';
import { GroupEntity } from '../../groups/entity/group.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { TaskStatus } from '../enums/task.status.enum';

import { TaskRegularEntity } from './task.regular.entity';
import { TasksChecklistEntity } from './tasks.checklist.entity';
import { UserTaskSettingsEntity } from './user-task-settings.entity';

@Entity('tasks')
@Index('idx_tasks_company_status', ['company_id', 'status'])
@Index('idx_tasks_deadline', ['deadline'])
export class TaskEntity {
  static defaultRelationSet = [
    'creator',
    'responsible',
    'observers',
    'co_performers',
    'checklists',
    'group',
    'deletion_initiator',
    'regular',
    'user_task_settings',
  ];

  static morphRelations = ['files'];

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  @Index('idx_tasks_parent_id')
  parent_id: number;

  @Column({ nullable: true })
  @Index('idx_tasks_creator_id')
  creator_id: number;

  @Column({ nullable: true })
  @Index('idx_tasks_responsible_id')
  responsible_id: number;

  @Column({ nullable: false })
  @Index('idx_tasks_company_id')
  company_id: number;

  @Column({ nullable: true })
  @Index('idx_tasks_group_id')
  group_id: number;



  @Column({ default: false })
  is_imported: boolean;

  @Column({ nullable: true })
  deletion_initiator_id: number;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.NEW,
  })
  @Index('idx_tasks_status')
  status: TaskStatus;

  @Column({ default: false })
  requires_supervision: boolean;

  @Column({ default: false })
  requires_result_comment: boolean;

  @Column({ default: false })
  responsible_can_change_deadline: boolean;

  @Column({ nullable: false })
  title: string;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column({ nullable: false })
  priority: number;

  @Column({ nullable: false })
  deadline: Date;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;

  @DeleteDateColumn({
    type: 'timestamp',
    default: null,
  })
  @Index('idx_tasks_deleted_at')
  deleted_at: Date;

  @DeleteDateColumn({
    type: 'timestamp',
    default: null,
  })
  completed_at: Date;

  /*
   * Relations
   * */

  @OneToMany(() => TaskEntity, task => task.parent)
  children: TaskEntity[];

  @ManyToOne(() => TaskEntity, task => task.children, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'parent_id' })
  parent: TaskEntity;

  @ManyToOne(() => CompanyEntity, company => company.tasks, {
    eager: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'company_id' })
  company: CompanyEntity;

  @ManyToOne(() => GroupEntity, group => group, {
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'group_id' })
  group: GroupEntity;

  @ManyToOne(() => UserEntity, user => user, {
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'creator_id' })
  creator: UserEntity;

  @ManyToOne(() => UserEntity, user => user, {
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'responsible_id' })
  responsible: UserEntity;

  @ManyToOne(() => UserEntity, user => user, {
    eager: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'deletion_initiator_id' })
  deletion_initiator: UserEntity;

  @OneToMany(() => TasksChecklistEntity, data => data.task, {
    eager: false,
    cascade: ['insert', 'update', 'remove'],
  })
  checklists: TasksChecklistEntity[];

  @ManyToMany(() => UserEntity, observers => observers.tasks_observers, {
    eager: false,
    onDelete: 'CASCADE',
  })
  @JoinTable({
    name: 'tasks_observers',
    joinColumn: {
      name: 'task_id',
    },
    inverseJoinColumn: {
      name: 'observer_id',
    },
  })
  observers: UserEntity[];

  @ManyToMany(() => UserEntity, co_performers => co_performers.tasks_co_performers, {
    eager: false,
    onDelete: 'CASCADE',
  })
  @JoinTable({
    name: 'tasks_co_performers',
    joinColumn: {
      name: 'task_id',
    },
    inverseJoinColumn: {
      name: 'co_performer_id',
    },
  })
  co_performers: UserEntity[];

  // morphMany
  files: FileEntity[];

  @OneToOne(() => TaskRegularEntity, regular => regular.task, {
    cascade: ['insert', 'update', 'remove'],
    eager: false,
    nullable: true,
  })
  regular: TaskRegularEntity;

  @OneToMany(() => UserTaskSettingsEntity, settings => settings.task, {
    cascade: ['remove'],
  })
  user_task_settings: UserTaskSettingsEntity[];
}
