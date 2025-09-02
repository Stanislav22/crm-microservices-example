import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { BaseRepository } from '../../../common/repositories/base.repository';
import { UserEntity } from '../entities/user.entity';

/**
 * @class UserRepository
 * @extends {BaseRepository<UserEntity>}
 *
 * Repository class for handling users related operations.
 */
@Injectable()
export class UserRepository extends BaseRepository<UserEntity> {
  /**
   * Creates an instance of UserRepository.
   * @param {Repository<UserEntity>} repository - The repository to interact with users data.
   */
  constructor(@InjectRepository(UserEntity) private readonly repository: Repository<UserEntity>) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  /**
   * @inheritdoc
   */
  buildSearchQuery(companyId: number = null): SelectQueryBuilder<UserEntity> {
    const query: SelectQueryBuilder<UserEntity> = this.createQueryBuilder('user');

    if (companyId) {
      return query.where(`${query.alias}.company_id = :companyId`, { companyId });
    }

    return query;
  }
}
