import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { BaseRepository } from '../../../common/repositories/base.repository';
import { TaskSettingsUpdateDto } from '../dto/task-settings.update.dto';
import { UserTaskSettingsEntity } from '../entities/user-task-settings.entity';

/**
 * @class TaskRepository
 * @extends {BaseRepository<TaskEntity>}
 *
 * Repository class for handling tasks related operations.
 */
@Injectable()
export class TaskSettingsRepository extends BaseRepository<UserTaskSettingsEntity> {
  constructor(
    @InjectRepository(UserTaskSettingsEntity)
    private readonly repository: Repository<UserTaskSettingsEntity>,
  ) {
    super(repository.target, repository.manager, repository.queryRunner);
  }

  buildSearchQuery(): SelectQueryBuilder<UserTaskSettingsEntity> {
    return this.createQueryBuilder('user_task_settings');
  }

  async getTaskSettingsByUser(userId: number, taskId: number): Promise<UserTaskSettingsEntity> {
    return this.findOne({
      where: {
        user_id: userId,
        task_id: taskId,
      },
    });
  }

  async updateTaskSettings(
    userId: number,
    taskId: number,
    settings: TaskSettingsUpdateDto,
  ): Promise<UserTaskSettingsEntity> {
    const existingSettings = await this.getTaskSettingsByUser(userId, taskId);

    if (!existingSettings) {
      return this.save({
        user_id: userId,
        task_id: taskId,
        ...settings,
      });
    }

    await this.update(existingSettings.id, settings);

    return this.getTaskSettingsByUser(userId, taskId);
  }

  async getTaskSettingsForTasksAndUsers(
    taskIds: number[],
    userIds: number[],
  ): Promise<UserTaskSettingsEntity[]> {
    return this.createQueryBuilder('settings')
      .where('settings.task_id IN (:...taskIds)', { taskIds })
      .andWhere('settings.user_id IN (:...userIds)', { userIds })
      .getMany();
  }
}
