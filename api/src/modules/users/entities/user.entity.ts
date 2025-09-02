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
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { SessionEntity } from '../../auth/entities/session.entity';
import { CommentReactionEntity } from '../../comments/entities/comment-reactions.entity';
import { CommentViewEntity } from '../../comments/entities/comment-views.entity';
import { CommentEntity } from '../../comments/entities/comment.entity';
import { CompanyEntity } from '../../company/entity/company.entity';
import { ComplexFilterEntity } from '../../complex-filters/entities/complex-filter.entity';
import { DepartmentEntity } from '../../departments/entities/department.entity';
import { FileEntity } from '../../files/entities/file.entity';
import { GroupInvitationEntity } from '../../groups/entity/group-invitation.entity';
import { GroupEntity } from '../../groups/entity/group.entity';
import { RoleEntity } from '../../roles/entities/role.entity';
import { TableSettingEntity } from '../../table-settings/entities/table-setting.entity';
import { TaskEntity } from '../../tasks/entities/task.entity';
import { UserStatusEnum } from '../enums/user-status.enum';
import { UserTypeEnum } from '../enums/user-type.enum';

import { UserAcknowledgmentEntity } from './user-acknowledgment.entity';
import { UserEmploymentEntity } from './user-employment.entity';

@Entity('users')
export class UserEntity {
  static defaultRelationSet = [
    'role',
    'acknowledgments',
    'acknowledgments.acknowledgment_history.sender',
    'subordinates',
    'employments',
    'group_invitations',
    'head_departments',
  ];

  @PrimaryGeneratedColumn()
  id: number;



  photo: FileEntity;

  @Column({ nullable: true })
  parent_id: number;

  @ManyToOne(() => UserEntity, user => user.children)
  @JoinColumn({ name: 'parent_id' })
  parent: UserEntity;

  @Column()
  company_id: number;

  @ManyToOne(() => CompanyEntity, company => company.users)
  @JoinColumn({ name: 'company_id' })
  company: CompanyEntity;

  @Column()
  role_id: number;

  @ManyToOne(() => RoleEntity, roleEntity => roleEntity.users)
  @JoinColumn({ name: 'role_id' })
  role: RoleEntity;

  @Column({
    type: 'enum',
    enum: UserTypeEnum,
  })
  type: UserTypeEnum;

  @Column({
    type: 'enum',
    enum: UserStatusEnum,
  })
  status: UserStatusEnum;

  @Column()
  phone: string;

  @Column()
  phone_country_code: string;

  @Index()
  @Column()
  email: string;

  @Column()
  password: string;

  @Column({ default: false })
  is_online: boolean;

  @Column({ type: 'timestamp', nullable: true, default: null })
  last_online_at: Date;

  @Column('jsonb')
  attributes: Array<{
    entity_attribute_id: number;
    value: any;
  }>;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;

  @DeleteDateColumn({
    type: 'timestamp',
    default: null,
  })
  deleted_at: Date;

  @ManyToMany(() => TaskEntity, task => task.observers)
  tasks_observers: TaskEntity[];

  @ManyToMany(() => TaskEntity, task => task.co_performers)
  tasks_co_performers: TaskEntity[];

  @OneToMany(() => UserAcknowledgmentEntity, userAcknowledgment => userAcknowledgment.user)
  acknowledgments: UserAcknowledgmentEntity[];

  @OneToMany(() => GroupInvitationEntity, groupInvitation => groupInvitation.user)
  group_invitations: GroupInvitationEntity[];

  @OneToMany(() => TableSettingEntity, tableSetting => tableSetting.user)
  table_settings: TableSettingEntity[];

  @OneToMany(() => UserEntity, user => user.parent)
  children: UserEntity[];

  @ManyToMany(() => GroupEntity, groups => groups.moderators)
  groups_moderators: GroupEntity[];

  @OneToMany(() => ComplexFilterEntity, complex_filters => complex_filters.user)
  complex_filters: ComplexFilterEntity[];

  @OneToMany(() => SessionEntity, sessions => sessions.user, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  sessions: SessionEntity[];

  @OneToMany(() => CommentEntity, comment => comment.author)
  comments: CommentEntity[];

  @OneToMany(() => CommentViewEntity, view => view.user)
  viewedComments: CommentViewEntity[];

  @OneToMany(() => CommentReactionEntity, reaction => reaction.user)
  commentReactions: CommentReactionEntity[];

  @OneToMany(() => DepartmentEntity, department => department.head)
  head_departments: DepartmentEntity[];

  @ManyToMany(() => UserEntity, user => user.managers, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinTable({
    name: 'user_subordinate',
    joinColumn: {
      name: 'user_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'subordinated_user_id',
      referencedColumnName: 'id',
    },
  })
  subordinates: UserEntity[];

  @ManyToMany(() => UserEntity, user => user.subordinates)
  managers: UserEntity[];

  @OneToMany(() => UserEmploymentEntity, userEmployment => userEmployment.user, {
    eager: false,
    cascade: ['insert', 'update', 'remove'],
  })
  employments: UserEmploymentEntity[];
}
