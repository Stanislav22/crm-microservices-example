import { Expose } from 'class-transformer';

export class UserEmploymentResponse {
  @Expose()
  id: number;

  @Expose()
  start_date: Date;

  @Expose()
  end_date: Date;

  @Expose()
  user_id: number;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;

  @Expose()
  deleted_at: Date;
}