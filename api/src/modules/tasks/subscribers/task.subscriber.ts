import { Injectable } from '@nestjs/common';
import {
  DataSource,
  EntitySubscriberInterface,
  EventSubscriber,
  RecoverEvent,
  RemoveEvent,
  SoftRemoveEvent,
} from 'typeorm';

import { RequestContextService } from '../../als/services/request-context.service';
import { CommentService } from '../../comments/services/comment.service';
import { FilesService } from '../../files/services/files.service';
import { TaskEntity } from '../entities/task.entity';
import { TaskRepository } from '../repositories/task.repository';
import { TaskService } from '../services/task.service';

@Injectable()
@EventSubscriber()
export class TaskSubscriber implements EntitySubscriberInterface<TaskEntity> {
  private readonly ENTITY_TYPE = 'TaskEntity';

  constructor(
    private readonly dataSource: DataSource,
    private readonly filesService: FilesService,
    private readonly commentService: CommentService,
    protected readonly repository: TaskRepository,
    private readonly requestContextService: RequestContextService,
    private readonly taskService: TaskService,
  ) {
    dataSource.subscribers.push(this);
  }

  listenTo(): typeof TaskEntity {
    return TaskEntity;
  }

  async beforeRemove(event: RemoveEvent<TaskEntity>): Promise<void> {
    await this.validateRemoval(event.entity);
  }

  async afterRemove(event: RemoveEvent<TaskEntity>): Promise<void> {
    const task = event.entity?.id ? event.entity : event.databaseEntity;

    if (!task) {
      throw new Error('Unable to determine task for cleanup');
    }

    await this.cleanupRelatedData(task);
  }

  async beforeSoftRemove(event: SoftRemoveEvent<TaskEntity>): Promise<void> {
    await this.validateRemoval(event.entity);
    await this.setDeletedBy(event.entity);
  }

  async afterSoftRemove(event: SoftRemoveEvent<TaskEntity>): Promise<void> {
    const task = event.entity?.id ? event.entity : event.databaseEntity;

    if (!task) {
      throw new Error('Unable to determine task for cleanup');
    }

    await this.cleanupRelatedData(task, true);
  }

  async beforeRecover(event: RecoverEvent<TaskEntity>): Promise<void> {
    await this.validateRecover(event.entity);
  }

  async afterRecover(event: RecoverEvent<TaskEntity>): Promise<void> {
    //
  }

  // Validation and Cleanup Methods
  private async validateRemoval(task: TaskEntity): Promise<void> {
    const user = this.requestContextService.getUser();

    if (user.role?.is_system) {
      return;
    }
  }

  private async validateRecover(task: TaskEntity): Promise<void> {
    const user = this.requestContextService.getUser();

    if (!user.role?.is_system) {
      throw new Error(`Only admin can restore task`);
    }
  }

  private async setDeletedBy(task: TaskEntity): Promise<void> {
    const user = this.requestContextService.getUser();

    task.deletion_initiator = user;
    await this.repository.save(task);
  }

  private async cleanupRelatedData(task: TaskEntity, softDelete = false): Promise<void> {
    try {
      if (!softDelete) {
        await this.commentService.removeByEntity(task.id, 'TaskEntity');
        await this.filesService.deleteRelated(task);
      }

      const childrenTasks = await this.repository.find({
        where: { parent_id: task.id },
        select: ['id'],
      });

      if (childrenTasks.length > 0) {
        await this.taskService.remove(
          childrenTasks.map(child => child.id),
          softDelete,
        );
      }
    } catch (error) {
      throw error;
    }
  }
}
