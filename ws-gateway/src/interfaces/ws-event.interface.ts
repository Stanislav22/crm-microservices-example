export interface WsEvent {
  type: string;
  userId: string;
  payload: any;
  metadata?: {
    messageId?: string;
    timestamp?: number;
    [key: string]: any;
  };
}
