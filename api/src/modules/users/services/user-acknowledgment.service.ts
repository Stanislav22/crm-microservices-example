import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { BaseService } from '../../../common/services/base.service';
import { EventPublisher } from '../../events/event.publisher';
import { CreateUserAcknowledgmentDto } from '../dto/create-user-acknowledgment.dto';
import { UpdateUserAcknowledgmentDto } from '../dto/update-user-acknowledgment.dto';
import { UserAcknowledgmentHistoryEntity } from '../entities/user-acknowledgment-history.entity';
import { UserAcknowledgmentEntity } from '../entities/user-acknowledgment.entity';
import { UserEntity } from '../entities/user.entity';
import { UserThankedEvent } from '../events/user-thanked.event';
import { UserAcknowledgmentRepository } from '../repositories/user-acknowledgment.repository';
import { UserAcknowledgmentResponse } from '../responses/user-acknowledgment.response';

@Injectable()
export class UserAcknowledgmentService extends BaseService<
  UserAcknowledgmentEntity,
  CreateUserAcknowledgmentDto,
  UpdateUserAcknowledgmentDto
> {
  /**
   * Creates an instance of UserAcknowledgmentService.
   * @param {UserAcknowledgmentRepository} repository - The repository to interact with entity attributes data.
   * @param historyRepository
   * @param eventPublisher
   */
  constructor(
    protected readonly repository: UserAcknowledgmentRepository,
    @InjectRepository(UserAcknowledgmentHistoryEntity)
    protected readonly historyRepository: Repository<UserAcknowledgmentHistoryEntity>,
    private readonly eventPublisher: EventPublisher,
  ) {
    super();
  }

  protected readonly responseClass = UserAcknowledgmentResponse;

  async create(dto: CreateUserAcknowledgmentDto, user: UserEntity) {
    let acknowledgment = await this.repository.findOne({
      where: {
        user_id: dto.receiver_id,
        acknowledgment: dto.acknowledgment,
      },
    });

    if (acknowledgment) {
      acknowledgment.quantity += 1;

      await this.repository.save(acknowledgment);
    } else {
      acknowledgment = this.repository.create({
        user_id: dto.receiver_id,
        acknowledgment: dto.acknowledgment,
        quantity: 1,
      });

      await this.repository.save(acknowledgment);
    }

    await this.createUserAcknowledgmentHistory(acknowledgment, dto);

    await this.eventPublisher.publish(new UserThankedEvent(acknowledgment.user_id));

    return this.responseWrapper(acknowledgment);
  }

  async createUserAcknowledgmentHistory(
    acknowledgment: UserAcknowledgmentEntity,
    dto: CreateUserAcknowledgmentDto,
  ) {
    const acknowledgmentHistory = this.historyRepository.create({
      sender_id: dto.sender_id,
      receiver_id: acknowledgment.user_id,
      acknowledgment_id: +acknowledgment.id,
    });

    await this.historyRepository.save(acknowledgmentHistory);
  }
}
