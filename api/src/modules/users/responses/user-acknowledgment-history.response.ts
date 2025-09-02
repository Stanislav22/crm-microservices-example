import { Expose, Type } from 'class-transformer';
import { UserResponse } from './user.response';
import { UserAcknowledgmentResponse } from './user-acknowledgment.response';

export class UserAcknowledgmentHistoryResponse {
  @Expose()
  id: number;

  @Expose()
  receiver_id: number;

  @Expose()
  sender_id: number;

  @Expose()
  @Type(() => UserResponse)
  sender: UserResponse;

  @Expose()
  acknowledgment_id: number;

  @Expose()
  @Type(() => UserAcknowledgmentResponse)
  acknowledgment: UserAcknowledgmentResponse;

  @Expose()
  created_at: Date;
}