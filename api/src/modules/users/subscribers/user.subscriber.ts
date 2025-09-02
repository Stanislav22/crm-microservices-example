import {
  forwardRef,
  Inject,
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  DataSource,
  EntitySubscriberInterface,
  EventSubscriber,
  UpdateEvent,
  SoftRemoveEvent,
} from 'typeorm';

import { GroupInvitationRepository } from 'src/modules/groups/repositories/group-invitation.repository';

import { SystemGroupService } from '../../groups/services/system-group.service';
import { UserEntity } from '../entities/user.entity';
import { UserTypeEnum } from '../enums/user-type.enum';

@Injectable()
@EventSubscriber()
export class UserSubscriber implements EntitySubscriberInterface<UserEntity> {
  constructor(
    private readonly dataSource: DataSource,
    @Inject(forwardRef(() => SystemGroupService))
    private readonly systemGroupService: SystemGroupService,
    private readonly groupInvitationRepository: GroupInvitationRepository,
  ) {
    dataSource.subscribers.push(this);
  }

  listenTo(): typeof UserEntity {
    return UserEntity;
  }

  async afterUpdate(event: UpdateEvent<UserEntity>): Promise<void> {
    try {
      // Проверяем, изменился ли тип пользователя на EXTRANET
      if (
        event.entity.type !== undefined &&
        event.entity.type !== event.databaseEntity.type &&
        event.entity.type === UserTypeEnum.EXTRANET
      ) {
        await this.systemGroupService.processUserTypeChange(
          event.manager,
          event.databaseEntity.id,
          event.entity.type,
          event.databaseEntity.type,
        );
      }
    } catch (error) {
      throw new InternalServerErrorException('Failed to process user type change after update.');
    }
  }

  async afterSoftRemove(event: SoftRemoveEvent<UserEntity>): Promise<void> {
    const userId = event.entity?.id ?? event.databaseEntity?.id;

    if (!userId) {
      throw new BadRequestException('Unable to determine user ID for group invitation cleanup.');
    }

    try {
      await this.groupInvitationRepository.delete({ user_id: userId });
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to delete group invitations after user soft delete.',
      );
    }
  }
}
