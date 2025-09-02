import { Injectable, Logger } from '@nestjs/common';

import { EventPublisher } from '../../events/event.publisher';
import { TaskEntity } from '../entities/task.entity';
import { NotificationTimeUnit } from '../enums/notification-time-unit.enum';
import { TaskStatus } from '../enums/task.status.enum';
import { TaskDeadlineReminderEvent } from '../events/task-deadline-reminder.event';
import { TaskRepository } from '../repositories/task.repository';
import { TaskSettingsResponse } from '../responses/task-settings.response';

import { TaskSettingsService } from './task-settings.service';

@Injectable()
export class TaskDeadlineNotificationService {
  private readonly logger = new Logger(TaskDeadlineNotificationService.name);

  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly taskSettingsService: TaskSettingsService,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async checkDeadlines(): Promise<void> {
    try {
      const tasks = await this.taskRepository
        .createQueryBuilder('task')
        .where('task.status != :status', { status: TaskStatus.COMPLETED })
        .leftJoinAndSelect('task.co_performers', 'co_performers')
        .getMany();

      const now = new Date();

      const taskUserPairs: { taskId: number; userId: number }[] = [];

      tasks.forEach(task => {
        const userIds = Array.from(this.getAllTaskUsers(task));

        userIds.forEach(userId => {
          taskUserPairs.push({ taskId: task.id, userId });
        });
      });

      const uniqueTaskIds = [...new Set(taskUserPairs.map(pair => pair.taskId))];
      const uniqueUserIds = [...new Set(taskUserPairs.map(pair => pair.userId))];

      const settingsList = await this.taskSettingsService.getTaskSettingsForTasksAndUsers(
        uniqueTaskIds,
        uniqueUserIds,
      );

      const settingsLookup = new Map<string, TaskSettingsResponse>();

      settingsList.forEach(settings => {
        settingsLookup.set(`${settings.task_id}_${settings.user_id}`, settings);
      });

      for (const task of tasks) {
        const deadline = new Date(task.deadline);
        const userIds = Array.from(this.getAllTaskUsers(task));

        for (const userId of userIds) {
          const key = `${task.id}_${userId}`;
          const settings = settingsLookup.get(key);
          let shouldNotify = false;

          if (settings?.notifications_enabled) {
            const notificationTime = this.calculateNotificationTime(
              deadline,
              settings.reminder_time_value,
              settings.reminder_time_unit,
            );

            shouldNotify = this.isTimeToNotify(now, notificationTime, deadline);
          } else {
            const defaultNotificationTime = this.calculateNotificationTime(
              deadline,
              24,
              NotificationTimeUnit.HOURS,
            );

            shouldNotify = this.isTimeToNotify(now, defaultNotificationTime, deadline);
          }

          if (shouldNotify) {
            await this.eventPublisher.publish(new TaskDeadlineReminderEvent(task, userId));
          }
        }
      }
    } catch (error) {
      this.logger.error('Failed to process deadline notifications:', error);
    }
  }

  private getAllTaskUsers(task: TaskEntity): Set<number> {
    const userIds = new Set<number>();

    if (task.creator_id) {
      userIds.add(task.creator_id);
    }

    if (task.responsible_id) {
      userIds.add(task.responsible_id);
    }

    if (task.co_performers?.length) {
      task.co_performers.forEach(cp => userIds.add(cp.id));
    }

    return userIds;
  }

  private calculateNotificationTime(
    deadline: Date,
    value: number,
    unit: NotificationTimeUnit,
  ): Date {
    const notificationTime = new Date(deadline);

    switch (unit) {
      case NotificationTimeUnit.HOURS:
        notificationTime.setHours(notificationTime.getHours() - value);
        break;
      case NotificationTimeUnit.DAYS:
        notificationTime.setDate(notificationTime.getDate() - value);
        break;
      case NotificationTimeUnit.WEEKS:
        notificationTime.setDate(notificationTime.getDate() - value * 7);
        break;
    }

    return notificationTime;
  }

  private isTimeToNotify(now: Date, notificationTime: Date, deadline: Date): boolean {
    const roundedNow = new Date(now.setSeconds(0, 0));
    const roundedNotificationTime = new Date(notificationTime.setSeconds(0, 0));

    return roundedNow.getTime() === roundedNotificationTime.getTime() && roundedNow < deadline;
  }
}
