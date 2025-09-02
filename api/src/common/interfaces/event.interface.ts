export class EventInterface {
  type: string;

  entityId?: string | number;

  payload?: any;

  timestamp: Date;

  metadata?: {
    triggeredBy?: number;
  };
}
