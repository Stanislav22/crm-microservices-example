import { BaseEvent } from '../../../common/events/base.event';
import { TaskEntity } from '../entities/task.entity';
import { TaskEventType } from '../enums/task-events.enum';

export class TaskDeletedEvent extends BaseEvent {
  constructor(task: TaskEntity) {
    super(TaskEventType.DELETED, task.id, task);
  }
}
