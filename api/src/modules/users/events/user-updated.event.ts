import { BaseEvent } from 'src/common/events/base.event';

import { UserEntity } from '../entities/user.entity';
import { UserEventEnum } from '../enums/user-events.enum';

export class UserUpdatedEvent extends BaseEvent {
  constructor(
    entityId: string | number,
    oldUser: UserEntity,
    newUser: UserEntity,
    triggeredBy: number,
  ) {
    super(UserEventEnum.UPDATED, entityId, { oldUser, newUser }, { triggeredBy });
  }
}
