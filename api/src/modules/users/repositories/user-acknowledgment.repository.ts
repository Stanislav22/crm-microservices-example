import { BaseRepository } from '../../../common/repositories/base.repository';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { UserAcknowledgmentEntity } from '../entities/user-acknowledgment.entity';

/**
 * @class UserAcknowledgmentRepository
 * @extends {BaseRepository<UserAcknowledgmentEntity>}
 *
 * Repository class for handling user acknowledgment data related operations.
 */
@Injectable()
export class UserAcknowledgmentRepository extends BaseRepository<UserAcknowledgmentEntity> {
  /**
   * Creates an instance of UserAcknowledgmentRepository.
   * @param {Repository<UserAcknowledgmentEntity>} repository - The repository to interact with user acknowledgments data.
   */
  constructor(@InjectRepository(UserAcknowledgmentEntity) private readonly repository: Repository<UserAcknowledgmentEntity>) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  /**
   * @inheritdoc
   */
  buildSearchQuery(): SelectQueryBuilder<UserAcknowledgmentEntity> {
    return this.createQueryBuilder();
  }
}