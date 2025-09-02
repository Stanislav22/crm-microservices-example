import { Injectable } from '@nestjs/common';

import { BaseService } from '../../../common/services/base.service';
import { TaskSettingsUpdateDto } from '../dto/task-settings.update.dto';
import { UserTaskSettingsEntity } from '../entities/user-task-settings.entity';
import { TaskSettingsRepository } from '../repositories/task-settings.repository';
import { TaskSettingsResponse } from '../responses/task-settings.response';

@Injectable()
export class TaskSettingsService extends BaseService<
  UserTaskSettingsEntity,
  null,
  TaskSettingsUpdateDto
> {
  constructor(protected readonly repository: TaskSettingsRepository) {
    super();
  }

  protected readonly responseClass = TaskSettingsResponse;

  async getTaskSettingsByUser(userId: number, taskId: number): Promise<TaskSettingsResponse> {
    const taskSettings = await this.repository.getTaskSettingsByUser(userId, taskId);

    return this.responseWrapper(taskSettings || new UserTaskSettingsEntity());
  }

  async updateTaskSettings(
    userId: number,
    taskId: number,
    dto: TaskSettingsUpdateDto,
  ): Promise<TaskSettingsResponse> {
    let settings = await this.repository.getTaskSettingsByUser(userId, taskId);

    if (!settings) {
      settings = await this.repository.save({
        user_id: userId,
        task_id: taskId,
        ...dto,
      });
    } else {
      await this.repository.update(settings.id, dto);
      settings = await this.repository.getTaskSettingsByUser(userId, taskId);
    }

    return this.responseWrapper(settings);
  }

  async getTaskSettingsForTasksAndUsers(
    taskIds: number[],
    userIds: number[],
  ): Promise<TaskSettingsResponse[]> {
    const settings = await this.repository.getTaskSettingsForTasksAndUsers(taskIds, userIds);

    return settings.map(s => this.responseWrapper(s));
  }
}
