import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { BaseRepository } from '../../../common/repositories/base.repository';
import { SessionEntity } from '../entities/session.entity';

/**
 * @class SessionRepository
 * @extends {BaseRepository<SessionEntity>}
 *
 * Repository class for handling users related operations.
 */
@Injectable()
export class SessionRepository extends BaseRepository<SessionEntity> {
  /**
   * Creates an instance of UserRepository.
   * @param {Repository<SessionEntity>} repository - The repository to interact with users data.
   */
  constructor(
    @InjectRepository(SessionEntity) private readonly repository: Repository<SessionEntity>,
  ) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  /**
   * @inheritdoc
   */
  buildSearchQuery(): SelectQueryBuilder<SessionEntity> {
    return this.createQueryBuilder('user');
  }
}