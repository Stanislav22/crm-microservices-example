import { NotificationCategory } from '@prisma/client';

export interface NotificationPayload {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  triggeredByUser: any;
  triggeredByUserId: number;
  sourceType: string;
  sourceName: string;
  sourceLink?: string;
  additionalInfo?: Record<string, any>;
  isPinned: boolean;
  isRead: boolean;
  createdAt: Date;
}

export interface GetNotificationsOptions {
  category?: NotificationCategory;
  onlyUnread?: boolean;
  skip?: number;
  take?: number;
  includeRead?: boolean;
}

export interface PaginationInfo {
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationInfo;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

export interface NotificationMetadata {
  sound: boolean;
  popup: boolean;
  messageId: string;
  timestamp: number;
}
