import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder, TreeRepository } from 'typeorm';

import { BaseRepository } from '../../../common/repositories/base.repository';
import { TaskEntity } from '../entities/task.entity';

/**
 * @class TaskRepository
 * @extends {BaseRepository<TaskEntity>}
 *
 * Repository class for handling tasks related operations.
 */
@Injectable()
export class TaskRepository extends BaseRepository<TaskEntity> {
  private treeRepository: TreeRepository<TaskEntity>;

  /**
   * Creates an instance of TaskRepository.
   * @param {Repository<TaskEntity>} repository - The repository to interact with tasks data.
   */
  constructor(@InjectRepository(TaskEntity) private readonly repository: Repository<TaskEntity>) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  /**
   * @inheritdoc
   */
  buildSearchQuery(companyId: number = null, onlyMain = false): SelectQueryBuilder<TaskEntity> {
    const query: SelectQueryBuilder<TaskEntity> = this.createQueryBuilder('task');

    query.loadRelationCountAndMap('task.subtasks_count', 'task.children');

    if (companyId) {
      query.where(`${query.alias}.company_id = :companyId`, { companyId });
    }

    if (onlyMain) {
      query.where(`${query.alias}.parent_id IS NULL`);
    } else {
      query.addSelect(`${query.alias}.parent_id`);
    }

    return query;
  }
}
