import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { BaseEvent } from '../../../common/events/base.event';
import { ChangeHistoryService } from '../../change-history/services/change-history.service';
import { UserEventEnum } from '../enums/user-events.enum';

@Injectable()
export class UserChangeHistorySubscriber {
  constructor(private readonly changeHistoryService: ChangeHistoryService) {}

  @OnEvent(UserEventEnum.CREATED)
  async handleUserCreated(event: BaseEvent): Promise<void> {
    const { payload } = event;

    await this.changeHistoryService.trackCreated(payload, 'UserEntity', event.metadata.triggeredBy);
  }

  @OnEvent(UserEventEnum.UPDATED)
  async handleUserUpdated(event: BaseEvent): Promise<void> {
    const { oldUser, newUser } = event.payload;

    await this.changeHistoryService.trackUpdated(
      oldUser,
      newUser,
      'UserEntity',
      event.metadata.triggeredBy,
    );
  }
}
