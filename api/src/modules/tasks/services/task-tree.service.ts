import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { EntityLoader } from '../../entity-loader/services/entity.loader';
import { FileEntity } from '../../files/entities/file.entity';
import { TaskEntity } from '../entities/task.entity';

interface TaskUserPhotos {
  [key: number]: FileEntity;
}

@Injectable()
export class TaskTreeService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly entityLoader: EntityLoader,
  ) {}

  /**
   * Loads all task descendants and their related data
   */
  async loadTaskDescendants(
    task: TaskEntity,
    parentTask: TaskEntity | null = null,
    userId: number = null,
    withDeleted = false,
    groupId: number = null,
  ): Promise<void> {
    try {
      // Load photos for the main task's users
      await this.loadMainTaskUserPhotos(task);

      if (parentTask) {
        await this.loadParentTaskUserPhotos(parentTask);
      }

      // Load descendants with their relations
      const descendants = await this.loadDescendantsWithRelations(
        task,
        userId,
        withDeleted,
        groupId,
      );

      if (!descendants?.length) {
        return;
      }

      // Load photos for all descendants' users
      await this.loadDescendantPhotos(descendants);

      // Build the complete task tree
      this.buildTaskTree(task, descendants);
    } catch (error) {
      throw new Error(`Failed to load task descendants: ${error.message}`);
    }
  }

  /**
   * Loads and assigns photos for the main task's users
   */
  private async loadMainTaskUserPhotos(task: TaskEntity): Promise<void> {
    const userIds = this.collectTaskUserIds(task);
    const loadedPhotos = await this.loadUserPhotos(userIds);

    this.assignUserPhotos(task, loadedPhotos);
  }

  /**
   * Loads and assigns photos for the main task's users
   */
  private async loadParentTaskUserPhotos(task: TaskEntity): Promise<void> {
    const userIds = this.collectTaskUserIds(task);
    const loadedPhotos = await this.loadUserPhotos(userIds);

    this.assignUserPhotos(task, loadedPhotos);
  }

  /**
   * Collects unique user IDs from a task entity
   */
  private collectTaskUserIds(task: TaskEntity): number[] {
    const userIds = new Set<number>();

    if (task.responsible?.id) userIds.add(task.responsible.id);

    if (task.creator?.id) userIds.add(task.creator.id);

    task.co_performers?.forEach(user => userIds.add(user.id));
    task.observers?.forEach(user => userIds.add(user.id));

    return Array.from(userIds);
  }

  /**
   * Loads photos for given user IDs
   */
  private async loadUserPhotos(userIds: number[]): Promise<TaskUserPhotos> {
    const photos: any[] = await this.entityLoader.loadEntityWithoutCache('Photo', userIds);

    return photos.filter(Boolean).reduce((acc, photo: FileEntity) => {
      acc[photo.entity_id] = photo;

      return acc;
    }, {} as TaskUserPhotos);
  }

  /**
   * Assigns loaded photos to task users
   */
  private assignUserPhotos(task: TaskEntity, photos: TaskUserPhotos): void {
    if (task.responsible) {
      task.responsible.photo = photos[task.responsible.id];
    }

    if (task.creator) {
      task.creator.photo = photos[task.creator.id];
    }

    task.observers?.forEach(user => {
      user.photo = photos[user.id];
    });

    task.co_performers?.forEach(user => {
      user.photo = photos[user.id];
    });
  }

  /**
   * Loads task descendants with their relations
   */
  private async loadDescendantsWithRelations(
    task: TaskEntity,
    userId: number,
    withDeleted: boolean,
    groupId: number = null,
  ): Promise<TaskEntity[]> {
    const treeRepository = this.dataSource.getTreeRepository(TaskEntity);
    const query = treeRepository
      .createDescendantsQueryBuilder('task', 'taskClosure', task)
      .leftJoinAndSelect('task.creator', 'creator')
      .leftJoinAndSelect('task.responsible', 'responsible')
      .leftJoinAndSelect('task.co_performers', 'co_performers')
      .leftJoinAndSelect('task.observers', 'observers');

    if (withDeleted) {
      query.withDeleted();
    }

    if (groupId) {
      query.andWhere('task.group_id = :group_id', { group_id: groupId });
    }

    if (userId) {
      query.andWhere(
        `(task.creator_id = :userId
            OR task.responsible_id = :userId
            OR observers.id = :userId
            OR co_performers.id = :userId)`,
        { userId },
      );
    }

    return query.getMany();
  }

  /**
   * Loads and assigns photos for descendant tasks
   */
  private async loadDescendantPhotos(descendants: TaskEntity[]): Promise<void> {
    const userIds = this.collectDescendantUserIds(descendants);
    const loadedPhotos = await this.loadUserPhotos(userIds);

    this.assignDescendantPhotos(descendants, loadedPhotos);
  }

  /**
   * Collects user IDs from all descendant tasks
   */
  private collectDescendantUserIds(descendants: TaskEntity[]): number[] {
    const userIds = new Set<number>();

    descendants.forEach(task => {
      if (task.responsible_id) userIds.add(task.responsible_id);

      if (task.creator_id) userIds.add(task.creator_id);

      task.co_performers?.forEach(user => userIds.add(user.id));
      task.observers?.forEach(user => userIds.add(user.id));
    });

    return Array.from(userIds);
  }

  /**
   * Assigns photos to users in descendant tasks
   */
  private assignDescendantPhotos(descendants: TaskEntity[], photos: TaskUserPhotos): void {
    descendants.forEach(task => {
      if (task.responsible) {
        task.responsible.photo = photos[task.responsible_id];
      }

      if (task.creator) {
        task.creator.photo = photos[task.creator_id];
      }

      task.observers?.forEach(user => {
        user.photo = photos[user.id];
      });

      task.co_performers?.forEach(user => {
        user.photo = photos[user.id];
      });
    });
  }

  /**
   * Builds a task tree from flat list of descendants
   */
  private buildTaskTree(parent: TaskEntity, allTasks: TaskEntity[]): void {
    const buildChildren = (parentTask: TaskEntity, remainingTasks: TaskEntity[]): void => {
      const directChildren = remainingTasks.filter(task => task.parent_id === parentTask.id);

      if (!directChildren.length) {
        return;
      }

      parentTask.children = directChildren;
      const tasksToProcess = remainingTasks.filter(
        task => !directChildren.map(child => child.id).includes(task.id),
      );

      parentTask.children.forEach(child => buildChildren(child, tasksToProcess));
    };

    buildChildren(parent, allTasks);
  }
}
