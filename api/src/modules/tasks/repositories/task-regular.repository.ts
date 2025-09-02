import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { BaseRepository } from '../../../common/repositories/base.repository';
import { TaskRegularEntity } from '../entities/task.regular.entity';

/**
 * @class TaskRegularRepository
 * @extends {BaseRepository<TaskRegularEntity>}
 *
 * Repository class for handling task regular data related operations.
 */
@Injectable()
export class TaskRegularRepository extends BaseRepository<TaskRegularEntity> {
  /**
   * Creates an instance of TaskRegularRepository.
   * @param {Repository<TaskRegularEntity>} repository - The repository to interact with task regular data.
   */
  constructor(
    @InjectRepository(TaskRegularEntity) private readonly repository: Repository<TaskRegularEntity>,
  ) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  /**
   * @inheritdoc
   */
  buildSearchQuery(): SelectQueryBuilder<TaskRegularEntity> {
    return this.createQueryBuilder();
  }
}
