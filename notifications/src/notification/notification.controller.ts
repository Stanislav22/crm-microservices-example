import { Controller, Logger } from '@nestjs/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationCategory } from '@prisma/client';
import { CategorySettings } from './types';

@Controller()
export class NotificationController {
  private readonly logger = new Logger(NotificationController.name);

  constructor(private readonly notificationService: NotificationService) {}

  @MessagePattern({ cmd: 'notification.create' })
  async handleNotificationCreate(@Payload() data: CreateNotificationDto) {
    try {
      return await this.notificationService.createNotification(data);
    } catch (error) {
      this.logger.error('Failed to create notification:', error);
      throw error;
    }
  }

  @MessagePattern({ cmd: 'get_notifications' })
  async handleGetNotifications(
    @Payload()
    data: {
      userId: number;
      category?: NotificationCategory;
      onlyUnread?: boolean;
      skip?: number;
      take?: number;
    },
  ) {
    try {
      return await this.notificationService.getNotifications(data.userId, {
        category: data.category,
        skip: data.skip,
        take: data.take,
        onlyUnread: data.onlyUnread,
      });
    } catch (error) {
      this.logger.error('Failed to get notifications:', error);
      throw error;
    }
  }

  // @MessagePattern({ cmd: 'get_notification_by_id' })
  // async handleGetNotificationById(
  //   @Payload() data: { userId: number; notificationId: string },
  // ) {
  //   try {
  //     return await this.notificationService.getNotificationsById(
  //       data.userId,
  //       data.notificationId,
  //     );
  //   } catch (error) {
  //     this.logger.error('Failed to get notification by id:', error);
  //     throw error;
  //   }
  // }

  @EventPattern('notification.mark_read')
  async handleMarkAsRead(
    @Payload() data: { userId: number; notificationId: string },
  ) {
    try {
      return await this.notificationService.markAsRead(
        data.userId,
        data.notificationId,
      );
    } catch (error) {
      this.logger.error('Failed to mark notification as read:', error);
      throw error;
    }
  }

  @EventPattern('notification.mark_all_read')
  async handleMarkAllAsRead(
    @Payload() data: { userId: number; category?: NotificationCategory },
  ) {
    try {
      return await this.notificationService.markAllAsRead(
        data.userId,
        data.category,
      );
    } catch (error) {
      this.logger.error('Failed to mark all notifications as read:', error);
      throw error;
    }
  }

  @MessagePattern({ cmd: 'get_unread_count' })
  async handleGetUnreadCount(@Payload() data: { userId: number }) {
    try {
      return await this.notificationService.getUnreadCount(data.userId);
    } catch (error) {
      this.logger.error('Failed to get unread count:', error);
      throw error;
    }
  }

  @EventPattern('notification.toggle_pin')
  async handleTogglePin(
    @Payload() data: { userId: number; notificationId: string },
  ) {
    try {
      return await this.notificationService.togglePin(
        data.userId,
        data.notificationId,
      );
    } catch (error) {
      this.logger.error('Failed to toggle notification pin:', error);
      throw error;
    }
  }

  @EventPattern('notification.delete')
  async handleDeleteNotification(
    @Payload() data: { userId: number; notificationId: string },
  ) {
    try {
      return await this.notificationService.deleteNotification(
        data.userId,
        data.notificationId,
      );
    } catch (error) {
      this.logger.error('Failed to delete notification:', error);
      throw error;
    }
  }

  @EventPattern('notification.delete_all')
  async handleDeleteAllNotifications(
    @Payload() data: { userId: number; category?: NotificationCategory },
  ) {
    try {
      return await this.notificationService.deleteAllNotifications(
        data.userId,
        data.category,
      );
    } catch (error) {
      this.logger.error('Failed to delete all notifications:', error);
      throw error;
    }
  }

  @EventPattern('notification.delete_many')
  async handleDeleteManyNotifications(
    @Payload() data: { userId: number; notificationIds?: string[] },
  ) {
    try {
      return await this.notificationService.deleteManyNotifications(
        data.userId,
        data.notificationIds,
      );
    } catch (error) {
      this.logger.error('Failed to delete many notifications:', error);
      throw error;
    }
  }

  @MessagePattern({ cmd: 'get_notification_settings' })
  async handleGetSettings(
    @Payload() data: { userId: number; isGeneral?: boolean },
  ) {
    try {
      return await this.notificationService.getUserSettings(data.userId);
    } catch (error) {
      this.logger.error('Failed to get notification settings:', error);
      throw error;
    }
  }

  @EventPattern('notification.settings.update')
  async handleUpdateSettings(
    @Payload()
    data: {
      userId: number;
      category: NotificationCategory;
      settings: CategorySettings;
    },
  ) {
    try {
      return await this.notificationService.updateUserSettings(
        data.userId,
        data.category,
        data.settings,
      );
    } catch (error) {
      this.logger.error('Failed to update notification settings:', error);
      throw error;
    }
  }

  @EventPattern('notification.settings.update_all')
  async handleUpdateAllSettings(
    @Payload()
    data: {
      userId: number;
      settings: Record<NotificationCategory, CategorySettings>;
    },
  ) {
    try {
      return await this.notificationService.updateAllUserSettings(
        data.userId,
        data.settings,
      );
    } catch (error) {
      this.logger.error('Failed to update all notification settings:', error);
      throw error;
    }
  }
}
