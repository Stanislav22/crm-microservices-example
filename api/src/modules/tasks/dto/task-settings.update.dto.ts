import { IsBoolean, IsEnum, IsNumber, IsOptional } from 'class-validator';

import { NotificationTimeUnit } from '../enums/notification-time-unit.enum';

export class TaskSettingsUpdateDto {
  @IsOptional()
  @IsBoolean()
  is_pinned?: boolean;

  @IsOptional()
  @IsBoolean()
  is_priority?: boolean;

  @IsOptional()
  @IsBoolean()
  notifications_enabled?: boolean;

  @IsOptional()
  @IsNumber()
  reminder_time_value?: number;

  @IsOptional()
  @IsEnum(NotificationTimeUnit)
  reminder_time_unit?: NotificationTimeUnit;
}
