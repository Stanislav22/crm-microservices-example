import { BaseEvent } from 'src/common/events/base.event';

import { UserEntity } from '../entities/user.entity';
import { UserEventEnum } from '../enums/user-events.enum';

export class UserCreatedEvent extends BaseEvent {
  constructor(entityId: string | number, payload: UserEntity, triggeredBy: number) {
    super(UserEventEnum.CREATED, entityId, payload, { triggeredBy });
  }
}
