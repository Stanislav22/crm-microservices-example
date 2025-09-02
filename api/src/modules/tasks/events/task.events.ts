import { TaskEventType } from '../enums/task-events.enum';

export class TaskEvent {
  constructor(
    public readonly type: TaskEventType,
    public readonly taskId: number,
    public readonly payload: any,
    public readonly metadata: {
      triggeredBy: number;
      timestamp: Date;
    },
  ) {}
}
