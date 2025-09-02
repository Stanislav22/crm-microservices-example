import { NotificationCategory } from '@prisma/client';
import { TriggeredByUserInfo } from '../types';

export class CreateNotificationDto {
  userId: number;
  triggeredByUserId?: number;
  triggeredByUserInfo?: TriggeredByUserInfo;
  category: NotificationCategory;
  event?: string;
  title: string;
  message: string;
  sourceType: string;
  sourceId: number;
  sourceName: string;
  sourceLink?: string;
  additionalInfo?: Record<string, any>;
}
