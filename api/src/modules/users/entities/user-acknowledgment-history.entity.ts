import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { UserAcknowledgmentEntity } from './user-acknowledgment.entity';
import { UserEntity } from './user.entity';

@Entity('user_acknowledgments_history')
export class UserAcknowledgmentHistoryEntity {
  @PrimaryGeneratedColumn()
  id: number | string;

  @Column()
  receiver_id: number;

  @Column()
  sender_id: number;

  @ManyToOne(() => UserEntity, userEntity => userEntity, {
    eager: false,
  })
  @JoinColumn({ name: 'sender_id' })
  sender: UserEntity;

  @Column()
  acknowledgment_id: number;

  @ManyToOne(() => UserAcknowledgmentEntity, userAcknowledgmentEntity => userAcknowledgmentEntity)
  @JoinColumn({ name: 'acknowledgment_id' })
  acknowledgment: UserAcknowledgmentEntity;

  @CreateDateColumn({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  created_at: Date;
}
