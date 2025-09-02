import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { ChangeHistoryService } from '../../change-history/services/change-history.service';
import { CommentEventType } from '../../comments/enums/comment-events.enum';
import { CommentCreatedEvent } from '../../comments/events/comment-created.event';
import { CommentDeletedEvent } from '../../comments/events/comment-deleted.event';
import { CommentPinnedEvent } from '../../comments/events/comment-pinned.event';
import { CommentResultedEvent } from '../../comments/events/comment-resulted.event';
import { CommentUnpinnedEvent } from '../../comments/events/comment-unpinned.event';
import { CommentUnresultedEvent } from '../../comments/events/comment-unresulted.event';
import { CommentUpdatedEvent } from '../../comments/events/comment-updated.event';
import { TaskEntity } from '../entities/task.entity';
import { FileEventType } from '../enums/file-events.enum';
import { TaskEventType } from '../enums/task-events.enum';
import { FileDeletedEvent } from '../events/file-deleted-event';
import { FileUploadedEvent } from '../events/file-uploaded.event';
import { TaskCreatedEvent } from '../events/task-created.event';
import { TaskUpdatedEvent } from '../events/task-updated.event';
import { TaskRepository } from '../repositories/task.repository';

@Injectable()
export class TaskChangeHistorySubscriber {
  constructor(
    private readonly changeHistoryService: ChangeHistoryService,
    private readonly taskRepository: TaskRepository,
  ) {}

  @OnEvent(TaskEventType.CREATED)
  async handleTaskCreated(event: TaskCreatedEvent) {
    const { payload } = event;

    if (payload.parent_id) {
      const newTask = {
        id: payload.parent_id,
        subtask: payload,
      };

      const oldTask = {
        id: payload.parent_id,
        subtask: null,
      };

      await this.changeHistoryService.trackUpdated(
        oldTask,
        newTask,
        'TaskEntity',
        event.metadata.triggeredBy,
      );
    }

    await this.changeHistoryService.trackCreated(payload, 'TaskEntity', event.metadata.triggeredBy);
  }

  @OnEvent(TaskEventType.UPDATED)
  async handleTaskUpdated(event: TaskUpdatedEvent) {
    const { oldTask, newTask } = event.payload;
    const task = await this.getTask(newTask.id);

    if (oldTask.parent_id !== task.parent_id) {
      const parentId = oldTask.parent_id ?? task.parent_id;
      const newParentTask = {
        id: parentId,
        subtask: newTask.parent_id ? task : null,
      };

      const oldParentTask = {
        id: parentId,
        subtask: oldTask.parent_id ? oldTask : null,
      };

      await this.changeHistoryService.trackUpdated(
        newParentTask,
        oldParentTask,
        'TaskEntity',
        event.metadata.triggeredBy,
      );
    }

    await this.changeHistoryService.trackUpdated(
      oldTask,
      task,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  @OnEvent(CommentEventType.CREATED)
  async handleCommentCreated(event: CommentCreatedEvent) {
    const { payload } = event;
    const newTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        content: payload.content,
      },
    };

    const oldTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        content: null,
      },
    };

    await this.changeHistoryService.trackUpdated(
      oldTask,
      newTask,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  @OnEvent(CommentEventType.UPDATED)
  async handleCommentUpdated(event: CommentUpdatedEvent) {
    const { oldComment, newComment } = event.payload;
    const newTask = {
      id: newComment.entity_id,
      comment: {
        id: newComment.id,
        content: newComment.content,
      },
    };

    const oldTask = {
      id: oldComment.entity_id,
      comment: {
        id: oldComment.id,
        content: oldComment.content,
      },
    };

    await this.changeHistoryService.trackUpdated(
      oldTask,
      newTask,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  @OnEvent(CommentEventType.DELETED)
  async handleCommentDeleted(event: CommentDeletedEvent) {
    const { payload } = event;
    const newTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        content: null,
      },
    };

    const oldTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        content: payload.content,
      },
    };

    await this.changeHistoryService.trackUpdated(
      oldTask,
      newTask,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  @OnEvent(CommentEventType.PINNED)
  async handleCommentPinned(event: CommentPinnedEvent) {
    const { payload } = event;
    const newTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        is_pinned: payload.content,
      },
    };

    const oldTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        is_pinned: null,
      },
    };

    await this.changeHistoryService.trackUpdated(
      oldTask,
      newTask,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  @OnEvent(CommentEventType.UNPINNED)
  async handleCommentUnpinned(event: CommentUnpinnedEvent) {
    const { payload } = event;
    const newTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        is_pinned: null,
      },
    };

    const oldTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        is_pinned: payload.content,
      },
    };

    await this.changeHistoryService.trackUpdated(
      oldTask,
      newTask,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  @OnEvent(CommentEventType.RESULTED)
  async handleCommentResulted(event: CommentResultedEvent) {
    const { payload } = event;
    const newTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        is_result: payload.content,
      },
    };

    const oldTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        is_result: null,
      },
    };

    await this.changeHistoryService.trackUpdated(
      oldTask,
      newTask,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  @OnEvent(CommentEventType.UNRESULTED)
  async handleCommentUnresulted(event: CommentUnresultedEvent) {
    const { payload } = event;
    const newTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        is_result: null,
      },
    };

    const oldTask = {
      id: payload.entity_id,
      comment: {
        id: payload.id,
        is_result: payload.content,
      },
    };

    await this.changeHistoryService.trackUpdated(
      oldTask,
      newTask,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  @OnEvent(FileEventType.UPLOADED)
  async handleFilesUploaded(event: FileUploadedEvent) {
    const { payload, entityId } = event;
    const newTask = {
      id: entityId,
      files: payload.map(item => ({ id: item.id, name: item.name })),
    };

    const oldTask = {
      id: entityId,
      files: null,
    };

    await this.changeHistoryService.trackUpdated(
      oldTask,
      newTask,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  @OnEvent(FileEventType.DELETED)
  async handleFileDeleted(event: FileDeletedEvent) {
    const { payload, entityId } = event;
    const newTask = {
      id: entityId,
      files: null,
    };

    const oldTask = {
      id: entityId,
      files: [
        {
          id: payload.id,
          name: payload.name,
        },
      ],
    };

    await this.changeHistoryService.trackUpdated(
      oldTask,
      newTask,
      'TaskEntity',
      event.metadata.triggeredBy,
    );
  }

  private async getTask(id: number): Promise<TaskEntity> {
    return this.taskRepository.findOne({
      where: {
        id,
      },
      relations: ['observers', 'co_performers', 'checklists', 'group', 'regular'],
      relationLoadStrategy: 'query',
    });
  }
}
