import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  CategorySettings,
  NotificationSettings,
  NOTIFICATION_EVENTS,
} from './types';
import { NotificationCategory, Notification } from '@prisma/client';
import { Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { NotificationCacheService } from './cache/notification-cache.service';
import {
  GetNotificationsOptions,
  NotificationMetadata,
  NotificationPayload,
  PaginatedResponse,
} from './types/notification.types';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);
  private readonly DEFAULT_PAGE_SIZE = 20;

  constructor(
    @Inject('WEBSOCKET_SERVICE') private readonly wsClient: ClientProxy,
    private readonly prisma: PrismaService,
    private readonly cacheService: NotificationCacheService,
  ) {}

  private createNotificationPayload(
    notification: Notification,
  ): NotificationPayload {
    return {
      id: notification.id,
      title: notification.title,
      message: notification.message,
      category: notification.category,
      triggeredByUser: notification.triggeredByUserInfo as any,
      triggeredByUserId: notification.triggeredByUserId,
      sourceType: notification.sourceType,
      sourceName: notification.sourceName,
      sourceLink: notification.sourceLink,
      additionalInfo: notification.additionalInfo as Record<string, any>,
      isPinned: notification.isPinned,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
    };
  }

  private validateNotificationEvent(
    category: NotificationCategory,
    event?: string,
  ): boolean {
    if (!event) return true;
    const categoryEvents = NOTIFICATION_EVENTS[category];
    return categoryEvents
      ? Object.values(categoryEvents).includes(event)
      : true;
  }

  private async emitWebsocketNotification(
    notification: Notification,
    settings: CategorySettings,
  ): Promise<void> {
    const metadata: NotificationMetadata = {
      sound: settings.sound,
      popup: settings.popup,
      messageId: notification.id,
      timestamp: notification.createdAt.getTime(),
    };

    await firstValueFrom(
      this.wsClient.emit('ws.notification', {
        type: 'notification',
        userId: notification.userId,
        payload: this.createNotificationPayload(notification),
        metadata,
      }),
    );
  }

  async createNotification(data: CreateNotificationDto) {
    if (data.userId === data.triggeredByUserId) {
      return null;
    }

    if (
      data.event &&
      !this.validateNotificationEvent(data.category, data.event)
    ) {
      this.logger.warn(
        `Invalid event ${data.event} for category ${data.category}`,
      );
      return null;
    }

    const settings = await this.getUserSettings(data.userId);
    const categorySettings = settings[data.category];

    if (
      !categorySettings?.enabled ||
      (data.event &&
        categorySettings.events &&
        !categorySettings.events[data.event])
    ) {
      return null;
    }

    try {
      const notification = await this.prisma.$transaction(async (prisma) => {
        const created = await prisma.notification.create({
          data: {
            userId: data.userId,
            triggeredByUserId: data.triggeredByUserId,
            triggeredByUserInfo: data.triggeredByUserInfo as Record<
              string,
              any
            >,
            category: data.category,
            title: data.title,
            message: data.message,
            sourceType: data.sourceType,
            sourceId: data.sourceId,
            sourceName: data.sourceName,
            sourceLink: data.sourceLink,
            additionalInfo: data.additionalInfo,
          },
        });

        await this.emitWebsocketNotification(created, categorySettings);
        return created;
      });

      return notification;
    } catch (error) {
      this.logger.error('Failed to create notification:', { error, data });
      throw error;
    }
  }

  async getNotifications(
    userId: number,
    options: GetNotificationsOptions,
  ): Promise<PaginatedResponse<Notification>> {
    const {
      category,
      onlyUnread = false,
      skip = 0,
      take = this.DEFAULT_PAGE_SIZE,
    } = options;

    try {
      const whereClause = {
        userId,
        ...(category && { category }),
        ...(onlyUnread && { isRead: false }),
      };

      const [notifications, total] = await Promise.all([
        this.prisma.notification.findMany({
          where: whereClause,
          orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
          skip,
          take,
        }),
        this.prisma.notification.count({ where: whereClause }),
      ]);

      const pageSize = take;
      const page = Math.floor(skip / pageSize) + 1;
      const pageCount = Math.ceil(total / pageSize);

      return {
        data: notifications,
        meta: {
          total,
          page,
          pageSize,
          pageCount,
        },
      };
    } catch (error) {
      this.logger.error('Failed to get notifications:', {
        error,
        userId,
        options,
      });
      throw error;
    }
  }

  async getNotificationById(userId: number, notificationId: string) {
    try {
      return await this.prisma.notification.findFirst({
        where: {
          id: notificationId,
          userId,
        },
      });
    } catch (error) {
      this.logger.error('Failed to get notification by id:', {
        error,
        userId,
        notificationId,
      });
      throw error;
    }
  }

  async deleteNotification(userId: number, notificationId: string) {
    try {
      const payload = await this.prisma.notification.delete({
        where: {
          id: notificationId,
          userId,
        },
      });

      this.wsClient.emit('ws.notification_delete', {
        type: 'notification',
        userId: userId,
        payload: {
          notificationIds: [notificationId],
        },
        metadata: {
          sound: false,
          popup: false,
        },
      });

      return payload;
    } catch (error) {
      this.logger.error('Failed to delete notification:', {
        error,
        userId,
        notificationId,
      });
      throw error;
    }
  }

  async deleteAllNotifications(
    userId: number,
    category?: NotificationCategory,
  ) {
    try {
      const notificationIds = await this.prisma.notification.findMany({
        where: {
          userId,
          ...(category && { category }),
        },
        select: { id: true },
      });

      const idsToDelete = notificationIds.map((n) => n.id);

      return await this.deleteManyNotifications(userId, idsToDelete);
    } catch (error) {
      this.logger.error('Failed to delete all notifications:', {
        error,
        userId,
        category,
      });
      throw error;
    }
  }

  async deleteManyNotifications(userId: number, notificationIds?: string[]) {
    try {
      if (!notificationIds.length) return { count: 0 };

      const payload = await this.prisma.notification.deleteMany({
        where: {
          userId,
          id: { in: notificationIds },
        },
      });

      this.wsClient.emit('ws.notification_delete', {
        type: 'notification',
        userId: userId,
        payload: {
          notificationIds: notificationIds,
        },
        metadata: {
          sound: false,
          popup: false,
        },
      });

      return payload;
    } catch (error) {
      this.logger.error('Failed to delete many notifications:', {
        error,
        userId,
        notificationIds,
      });
      throw error;
    }
  }

  async markAsRead(userId: number, notificationId: string) {
    try {
      return await this.prisma.notification.update({
        where: {
          id: notificationId,
          userId,
        },
        data: { isRead: true },
      });
    } catch (error) {
      this.logger.error('Failed to mark notification as read:', {
        error,
        userId,
        notificationId,
      });
      throw error;
    }
  }

  async markAllAsRead(userId: number, category?: NotificationCategory) {
    try {
      return await this.prisma.notification.updateMany({
        where: {
          userId,
          ...(category && { category }),
        },
        data: { isRead: true },
      });
    } catch (error) {
      this.logger.error('Failed to mark notifications as read:', {
        error,
        userId,
        category,
      });
      throw error;
    }
  }

  async togglePin(userId: number, notificationId: string) {
    try {
      return await this.prisma.$transaction(async (prisma) => {
        const notification = await prisma.notification.findFirst({
          where: {
            id: notificationId,
            userId,
          },
        });

        if (!notification) {
          throw new Error('Notification not found');
        }

        return await prisma.notification.update({
          where: { id: notificationId },
          data: { isPinned: !notification.isPinned },
        });
      });
    } catch (error) {
      this.logger.error('Failed to toggle notification pin:', {
        error,
        userId,
        notificationId,
      });
      throw error;
    }
  }

  async getUnreadCount(userId: number) {
    try {
      const counts = await this.prisma.notification.groupBy({
        by: ['category'],
        where: {
          userId,
          isRead: false,
        },
        _count: true,
      });

      return counts.reduce(
        (acc, curr) => ({
          ...acc,
          [curr.category]: curr._count,
        }),
        {} as Record<NotificationCategory, number>,
      );
    } catch (error) {
      this.logger.error('Failed to get unread count:', { error, userId });
      throw error;
    }
  }

  async getUserSettings(userId: number): Promise<NotificationSettings> {
    const cacheKey = this.cacheService.getUserSettingsKey(userId);
    const cachedSettings =
      this.cacheService.get<NotificationSettings>(cacheKey);

    if (cachedSettings) {
      return cachedSettings;
    }

    try {
      const settings = await this.prisma.notificationSettings.findUnique({
        where: { userId },
      });

      if (!settings) {
        const created = await this.prisma.notificationSettings.create({
          data: {
            userId,
            settings: DEFAULT_NOTIFICATION_SETTINGS as unknown as Record<
              string,
              any
            >,
          },
        });
        const newSettings = created.settings as unknown as NotificationSettings;
        this.cacheService.set(cacheKey, newSettings);
        return newSettings;
      }

      const userSettings = settings.settings as unknown as NotificationSettings;
      this.cacheService.set(cacheKey, userSettings);
      return userSettings;
    } catch (error) {
      this.logger.error('Failed to get user settings:', { error, userId });
      throw error;
    }
  }

  async updateUserSettings(
    userId: number,
    category: NotificationCategory,
    categorySettings: CategorySettings,
  ) {
    try {
      const currentSettings = await this.getUserSettings(userId);
      const updatedSettings = {
        ...currentSettings,
        [category]: categorySettings,
      };

      const result = await this.prisma.notificationSettings.update({
        where: { userId },
        data: {
          settings: updatedSettings as unknown as Record<string, any>,
        },
      });

      const cacheKey = this.cacheService.getUserSettingsKey(userId);
      this.cacheService.set(cacheKey, updatedSettings);

      return result;
    } catch (error) {
      this.logger.error('Failed to update user settings:', {
        error,
        userId,
        category,
      });
      throw error;
    }
  }

  async updateAllUserSettings(userId: number, settings: NotificationSettings) {
    try {
      const result = await this.prisma.notificationSettings.update({
        where: { userId },
        data: {
          settings: settings as unknown as Record<string, any>,
        },
      });

      // Update cache
      const cacheKey = this.cacheService.getUserSettingsKey(userId);
      this.cacheService.set(cacheKey, settings);

      return result;
    } catch (error) {
      this.logger.error('Failed to update all user settings:', {
        error,
        userId,
      });
      throw error;
    }
  }
}
