import { Expose } from 'class-transformer';

import { NotificationTimeUnit } from '../enums/notification-time-unit.enum';

export class TaskSettingsResponse {
  @Expose()
  id: number;

  @Expose()
  task_id: number;

  @Expose()
  user_id: number;

  @Expose()
  is_pinned: boolean;

  @Expose()
  is_priority: boolean;

  @Expose()
  notifications_enabled: boolean;

  @Expose()
  reminder_time_value: number;

  @Expose()
  reminder_time_unit: NotificationTimeUnit;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}
