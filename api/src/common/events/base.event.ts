import { EventInterface } from '../interfaces/event.interface';

export abstract class BaseEvent implements EventInterface {
  protected constructor(
    public readonly type: string,
    public readonly entityId?: string | number,
    public readonly payload?: any,
    public readonly metadata?: Record<string, any>,
  ) {
    this.timestamp = new Date();
  }

  public readonly timestamp: Date;
}
