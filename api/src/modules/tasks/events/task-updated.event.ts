import { BaseEvent } from 'src/common/events/base.event';

import { TaskEntity } from '../entities/task.entity';
import { TaskEventType } from '../enums/task-events.enum';

export class TaskUpdatedEvent extends BaseEvent {
  constructor(
    entityId: string | number,
    oldTask: TaskEntity,
    newTask: TaskEntity,
    triggeredBy: number,
  ) {
    super(TaskEventType.UPDATED, entityId, { oldTask, newTask }, { triggeredBy });
  }
}
