import { BaseEvent } from '../../../common/events/base.event';
import { TaskEntity } from '../entities/task.entity';
import { TaskEventType } from '../enums/task-events.enum';

export class TaskDeadlineReminderEvent extends BaseEvent {
  constructor(task: TaskEntity, userId: number) {
    super(TaskEventType.DEADLINE_REMINDER, task.id, {
      task,
      userId,
    });
  }
}
