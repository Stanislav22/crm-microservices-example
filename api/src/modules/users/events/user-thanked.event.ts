import { BaseEvent } from 'src/common/events/base.event';

import { UserEventEnum } from '../enums/user-events.enum';

export class UserThankedEvent extends BaseEvent {
  constructor(receiverId: number) {
    super(UserEventEnum.THANKED, null, receiverId);
  }
}
