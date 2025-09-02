import { BaseEvent } from 'src/common/events/base.event';

import { TaskEventType } from '../enums/task-events.enum';

export class TaskCreatedEvent extends BaseEvent {
  constructor(entityId: string | number, payload: any, triggeredBy: number) {
    super(TaskEventType.CREATED, entityId, payload, { triggeredBy });
  }
}
