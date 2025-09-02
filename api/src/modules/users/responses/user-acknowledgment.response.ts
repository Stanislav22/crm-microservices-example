import { Exclude, Expose, Type } from 'class-transformer';
import { UserResponse } from './user.response';
import { UserAcknowledgmentHistoryResponse } from './user-acknowledgment-history.response';

export class UserAcknowledgmentResponse {
  @Expose()
  id: number;

  @Expose()
  acknowledgment: string;

  @Expose()
  user_id: number;

  @Expose()
  @Type(() => UserResponse)
  user: UserResponse;

  @Expose()
  quantity: number;

  @Expose()
  @Type(() => UserAcknowledgmentHistoryResponse)
  acknowledgment_history: UserAcknowledgmentHistoryResponse[];

  @Exclude()
  created_at: number;
}