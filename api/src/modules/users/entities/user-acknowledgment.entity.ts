import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { AcknowledgmentsEnum } from '../enums/acknowledgments.enum';

import { UserAcknowledgmentHistoryEntity } from './user-acknowledgment-history.entity';
import { UserEntity } from './user.entity';

@Entity('user_acknowledgments')
export class UserAcknowledgmentEntity {
  @PrimaryGeneratedColumn()
  id: number | string;

  @Column({
    type: 'enum',
    enum: AcknowledgmentsEnum,
    nullable: false,
  })
  acknowledgment: string;

  @Column({ nullable: false })
  user_id: number;

  @ManyToOne(() => UserEntity, user => user.acknowledgments)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ nullable: false, unsigned: true })
  quantity: number;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;

  @OneToMany(
    () => UserAcknowledgmentHistoryEntity,
    UserAcknowledgmentHistory => UserAcknowledgmentHistory.acknowledgment,
    {
      eager: false,
    },
  )
  acknowledgment_history: UserAcknowledgmentHistoryEntity[];
}
