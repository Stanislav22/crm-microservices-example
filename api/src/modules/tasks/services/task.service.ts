import {
  BadRequestException,
  Injectable,
  UnprocessableEntityException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  DeepPartial,
  EntityManager,
  In,
  IsNull,
  MoreThanOrEqual,
  Raw,
  SelectQueryBuilder,
} from 'typeorm';
import { DeleteResult } from 'typeorm/query-builder/result/DeleteResult';

import QueryDto from '../../../common/dto/query.dto';
import { Paginated } from '../../../common/interfaces/Paginated';
import { BaseService } from '../../../common/services/base.service';
import { dateFormat } from '../../../helpers/date.transform';
import { RequestContextService } from '../../als/services/request-context.service';
import { CommentEntity } from '../../comments/entities/comment.entity';
import { CommentableEntities } from '../../comments/enums/commentable-entities.enum';
import { CommentRepository } from '../../comments/repositories/comment.repository';
import { CommentResponse } from '../../comments/responses/comment.response';
import { CommentService } from '../../comments/services/comment.service';
import { EventPublisher } from '../../events/event.publisher';
import { DocumentsType } from '../../files/enums/documents.type';
import { FilesListResponse } from '../../files/responses/files-list.response';
import { FilesService } from '../../files/services/files.service';
import { UserEntity } from '../../users/entities/user.entity';
import { ChecklistCreateDto } from '../dto/checklist.create.dto';
import { TaskCreateDto } from '../dto/task.create.dto';
import { TaskUpdateDto } from '../dto/task.update.dto';
import { TaskEntity } from '../entities/task.entity';
import { TaskRegularEntity } from '../entities/task.regular.entity';
import { TasksChecklistEntity } from '../entities/tasks.checklist.entity';
import { TaskStatus } from '../enums/task.status.enum';
import { FileDeletedEvent } from '../events/file-deleted-event';
import { FileUploadedEvent } from '../events/file-uploaded.event';
import { TaskCreatedEvent } from '../events/task-created.event';
import { TaskDeletedEvent } from '../events/task-deleted.event';
import { TaskUpdatedEvent } from '../events/task-updated.event';
import { TaskFilters } from '../filters/task.filters';
import { TaskRepository } from '../repositories/task.repository';
import { TaskStatisticsResponse } from '../responses/task-statistics.response';
import { TasksListResponse } from '../responses/tasks.list.response';
import { TasksResponse } from '../responses/tasks.response';

import { TaskTreeService } from './task-tree.service';

/**
 * @class TaskService
 * @extends {BaseService<TaskEntity, TaskCreateDto, TaskUpdateDto>}
 *
 * Service class for handling tasks related operations.
 */
@Injectable()
export class TaskService extends BaseService<TaskEntity, TaskCreateDto, TaskUpdateDto> {
  /**
   * Creates an instance of TaskService.
   * @param {TaskRepository} repository - The repository to interact with tasks data.
   * @param {TaskFilters} filterClass - The class to apply filters on tasks data.
   * @param {TaskTreeService} taskTreeService
   * @param {CommentRepository} commentRepository
   * @param filesService
   * @param eventPublisher
   * @param commentService
   */
  private readonly logger = new Logger(TaskService.name);

  constructor(
    protected readonly repository: TaskRepository,
    protected filterClass: TaskFilters,
    private readonly taskTreeService: TaskTreeService,
    private readonly filesService: FilesService,
    private readonly eventPublisher: EventPublisher,
    private readonly requestContextService: RequestContextService,
    private readonly commentService: CommentService,
    private readonly commentRepository: CommentRepository,
  ) {
    super();
  }

  protected readonly responseClass = TasksResponse;

  static readonly MAX_FILES_NUMBER = 50;

  async findByParam(
    queryDto: QueryDto<TaskEntity>,
    companyId: number,
    withWrapper = true,
  ): Promise<TaskEntity> {
    const query = await this.filterClass.prepareQuery(
      this.repository.buildSearchQuery(companyId),
      queryDto,
    );

    if (this.filterClass.softDelete) {
      query.withDeleted();
    }

    const entity = await query.getOne();

    if (!entity) {
      return null;
    }

    return withWrapper ? this.responseWrapper(entity) : entity;
  }

  async findAll(
    queryDto: QueryDto<TaskEntity>,
    companyId: number,
  ): Promise<Paginated<TasksListResponse> | TasksListResponse[]> {
    const result = await super.findAll(queryDto, companyId);

    if (Array.isArray(result)) {
      return result.map(entity => {
        return plainToInstance(TasksListResponse, entity, {
          excludeExtraneousValues: true,
        });
      });
    }

    return {
      data: result.data.map(entity => {
        return plainToInstance(TasksListResponse, entity, {
          excludeExtraneousValues: true,
        });
      }),
      meta: result.meta,
    };
  }

  async getStatistics(): Promise<TaskStatisticsResponse> {
    const userId = this.requestContextService.getUser().id;

    try {
      const qb: SelectQueryBuilder<TaskEntity> = this.repository.buildSearchQuery();

      qb.leftJoin('tasks_observers', 'task_observers', 'task_observers.task_id = task.id');
      qb.leftJoin(
        'tasks_co_performers',
        'task_co_performers',
        'task_co_performers.task_id = task.id',
      );
      qb.leftJoin(
        'user_task_settings',
        'user_task_settings',
        'user_task_settings.task_id = task.id',
      );

      this.filterClass.userTakesPartFilter(qb, userId);

      qb.select([
        'COUNT(DISTINCT task.id) AS total',
        'COUNT(*) FILTER (WHERE user_task_settings.is_pinned = true) AS pinned',
        "COUNT(DISTINCT CASE WHEN task.status = 'completed' THEN task.id ELSE NULL END) AS completed",
        "COUNT(DISTINCT CASE WHEN DATE(task.deadline) < CURRENT_DATE AND task.status != 'completed' THEN task.id ELSE NULL END) AS overdue",
      ]);

      const rawResult = await qb.getRawOne();

      const rawData = {
        user_id: userId,
        tasks_statistics: {
          total: Number(rawResult.total) || 0,
          pinned: Number(rawResult.pinned) || 0,
          completed: Number(rawResult.completed) || 0,
          overdue: Number(rawResult.overdue) || 0,
        },
      };

      return plainToInstance(TaskStatisticsResponse, rawData, {
        excludeExtraneousValues: true,
        enableCircularCheck: true,
      });
    } catch (error) {
      this.logger.error(`Failed to get task statistics for userId=${userId}`, error);
      throw new InternalServerErrorException(`Failed to get task statistics for userId=${userId}`);
    }
  }

  /**
   * @inheritdoc
   */
  async create(dto: TaskCreateDto, user: UserEntity): Promise<TaskEntity> {
    const task = await this.repository.transaction(async manager => {
      const repository = manager.getTreeRepository(TaskEntity);

      const task = repository.create({
        ...dto,
        ...(!dto.deadline && { deadline: this.getDefaultDeadline() }),
        ...(!dto.responsible_id && { responsible: user }),
        company_id: user.company_id,
      } as DeepPartial<TaskEntity>);

      if (task.parent_id) {
        const parent = await repository.findOne({
          where: {
            id: task.parent_id,
          },
          relations: ['parent'],
        });

        if (this.wasParentDeadlineExceeded(dto.deadline, parent.deadline)) {
          throw new UnprocessableEntityException(
            `Крайній термін перевищує крайній термін основного завдання - ${dateFormat(
              parent.deadline,
            )}`,
          );
        }

        task.parent = parent;
      }

      if (dto.observers && dto.observers.length > 0) {
        const userRepository = manager.getRepository(UserEntity);

        task.observers = await userRepository.find({
          where: {
            id: In(dto.observers),
          },
        });
      }

      if (dto.co_performers && dto.co_performers.length > 0) {
        const userRepository = manager.getRepository(UserEntity);

        task.co_performers = await userRepository.find({
          where: {
            id: In(dto.co_performers),
          },
        });
      }

      if (dto.checklists?.length > 0) {
        const checklistsData = this.makeChecklistsData(dto.checklists, task);

        if (checklistsData.length > 0) {
          task.checklists = checklistsData as TasksChecklistEntity[];
        }
      }

      await repository.save(task);
      await this.eventPublisher.publish(new TaskCreatedEvent(task.id, task, user.id));

      return task;
    });

    return this.responseWrapper(task);
  }

  /**
   * @inheritdoc
   */
  async update<K extends keyof TaskEntity>(
    id: TaskEntity[K],
    dto: TaskUpdateDto,
    ...args: any[]
  ): Promise<TaskEntity> {
    const [user] = args;
    const isExists = await this.repository.exists({
      where: {
        id: id as number,
      },
    });

    if (!isExists) {
      throw new BadRequestException('Task does not exist');
    }

    const task = await this.repository.transaction(async manager => {
      const taskData: DeepPartial<TaskEntity> = this.makeTaskData(dto);
      const task = new TaskEntity();

      task.id = id as number;
      const repository = manager.getTreeRepository(TaskEntity);

      repository.merge(task, taskData);

      const currentTask = await repository.findOne({
        where: { id: id as number },
        relations: ['parent', 'regular', 'checklists', 'co_performers', 'observers'],
      });

      if (dto.parent_id === null && currentTask.parent) {
        task.parent = null;
        task.parent_id = null;
      }

      if (taskData.parent_id) {
        const parent = await repository.findOne({
          where: {
            id: taskData.parent_id,
          },
          relations: ['parent'],
        });

        if (this.wasParentDeadlineExceeded(dto.deadline, parent.deadline)) {
          throw new UnprocessableEntityException(
            'Subtask deadline cannot exceed parent task deadline',
          );
        }

        task.parent = parent;
      }

      if (dto.observers?.length > 0) {
        task.observers = await manager.find(UserEntity, {
          where: {
            id: In(dto.observers),
          },
        });
      } else if (dto.observers?.length === 0) {
        task.observers = [];
      }

      if (dto.co_performers?.length > 0) {
        task.co_performers = await manager.find(UserEntity, {
          where: {
            id: In(dto.co_performers),
          },
        });
      } else if (dto.co_performers?.length === 0) {
        task.co_performers = [];
      }

      if (dto.status) {
        await this.changeStatus(dto.status, task);

        if (dto.status === TaskStatus.COMPLETED) {
          task.completed_at = new Date();
        }
      }

      if (dto.hasOwnProperty('regular')) {
        if (dto.regular) {
          task.regular = Object.assign(new TaskRegularEntity(), dto.regular);
        } else {
          await this.repository.manager.remove(currentTask.regular);
          task.regular = null;
        }
      }

      await this.repository.save(task);

      if (dto.hasOwnProperty('checklists')) {
        await this.updateChecklists(dto, task, manager);
      }

      await this.eventPublisher.publish(new TaskUpdatedEvent(task.id, currentTask, task, user.id));

      return task;
    });

    return this.responseWrapper(task as TaskEntity);
  }

  async findUserTasks(
    queryDto: QueryDto<TaskEntity>,
    user: UserEntity,
  ): Promise<Paginated<TasksListResponse> | TasksListResponse[]> {
    const query: SelectQueryBuilder<TaskEntity> = this.repository.buildSearchQuery(user.company_id);

    query
      .addCommonTableExpression(
        `
          SELECT tp.task_id
          FROM task_participants tp
          WHERE tp.user_id = :userId
        `,
        'user_tasks',
      )
      .setParameter('userId', user.id);

    // Apply default filters
    if (this.shouldBuildTree(queryDto)) {
      queryDto = {
        ...queryDto,
        filters: {
          ...queryDto.filters,
          ...(queryDto.filters ? {} : { status: 'exclude_completed' }),
        },
      };

      // Simplified query using denormalized task_participants table

      query.andWhere(qb => {
        const subQuery = qb.subQuery().select('ut.task_id').from('user_tasks', 'ut').getQuery();

        // Return top-level tasks or tasks without parent in the list
        return `(
          (task.id IN ${subQuery} AND task.parent_id IS NULL)
          OR 
          (task.id IN ${subQuery} AND task.parent_id NOT IN ${subQuery})
        )`;
      });

      if (queryDto.filters?.group_id) {
        query.andWhere('task.group_id = :groupId', {
          groupId: queryDto.filters.group_id,
        });
      }
    } else {
      if (queryDto.filters?.forTerms) {
        queryDto = {
          ...queryDto,
          filters: {
            ...queryDto.filters,
            ...(queryDto.filters.status
              ? { status: queryDto.filters.status }
              : { status: 'exclude_completed' }),
          },
        };
      }

      // Simple inner join with the denormalized table
      query.innerJoin('user_tasks', 'ut', 'ut.task_id = task.id');
    }

    const preparedQuery = await this.filterClass.prepareQuery(query, queryDto);

    if (this.filterClass.softDelete) {
      preparedQuery.withDeleted();
    }

    if (queryDto.skipPagination) {
      const result: TaskEntity[] = await preparedQuery.getMany();

      return result.map(entity => {
        return plainToInstance(TasksListResponse, entity, {
          excludeExtraneousValues: true,
        });
      });
    }

    const result: Paginated<TaskEntity> = await this.repository.paginate(
      preparedQuery,
      queryDto.take,
      queryDto.skip,
    );

    return {
      data: result.data.map(entity => {
        return plainToInstance(TasksListResponse, entity, {
          excludeExtraneousValues: true,
        });
      }),
      meta: result.meta,
    };
  }

  /**
   * Prepares the task data for updating a task entity.
   *
   * @param {TaskUpdateDto} dto - The data transfer object containing the task details.
   * @returns {DeepPartial<TaskEntity>} - The partial task entity with the updated data.
   */
  private makeTaskData(dto: TaskUpdateDto): DeepPartial<TaskEntity> {
    const data: DeepPartial<TaskEntity> = Object.assign({}, dto as DeepPartial<TaskEntity>);
    const relations = TaskEntity.defaultRelationSet;

    for (const relation of relations) {
      delete data[relation];
    }

    delete data['status'];

    return data;
  }

  /**
   * Updates the checklists associated with a task.
   *
   * @param {TaskUpdateDto} dto - The data transfer object containing the updated checklist information.
   * @param {TaskEntity} task - The task entity to which the checklists belong.
   * @param {EntityManager} manager - The entity manager to handle database operations.
   * @returns {Promise<void>} - A promise that resolves when the checklists have been updated.
   */
  private async updateChecklists(
    dto: TaskUpdateDto,
    task: TaskEntity,
    manager: EntityManager,
  ): Promise<void> {
    const ids = dto.checklists.filter(checklist => checklist.id).map(checklist => checklist.id);
    const checkListRepository = manager.getRepository(TasksChecklistEntity);
    const checklistsToDelete = await checkListRepository.find({
      where: {
        task_id: task.id,
        ...(ids.length > 0 && { id: Raw(alias => `${alias} NOT IN (:...ids)`, { ids }) }),
      },
    });

    await manager.remove(checklistsToDelete);

    const checklists = this.makeChecklistsData(dto.checklists, task);

    if (checklists.length > 0) {
      await manager.save(checklists);
      task.checklists = checklists as TasksChecklistEntity[];
    }
  }

  /**
   * Prepares the checklists data for creating or updating a task entity.
   * @param {ChecklistCreateDto[]} checklistDtos
   * @param {TaskEntity} task
   * @private
   */
  private makeChecklistsData(
    checklistDtos: ChecklistCreateDto[],
    task: TaskEntity,
  ): DeepPartial<TasksChecklistEntity>[] {
    return checklistDtos.map(dto => {
      if (dto.options.length > 20) {
        throw new UnprocessableEntityException('Допустима кільскість опцій 20');
      }

      const checklist = new TasksChecklistEntity();

      if (dto.id) {
        checklist.id = dto.id;
      }

      checklist.created_by = dto.created_by;
      checklist.task_id = task.id;
      checklist.title = dto.title;
      checklist.done = false;
      checklist.options = dto.options.map((option, index) => ({
        title: option.title,
        done: option.done || false,
        order: index + 1,
      }));

      return checklist;
    });
  }

  async changeStatus(status: TaskStatus, task: TaskEntity): Promise<void> {
    const fullTask = await this.repository.preload(task);

    switch (fullTask.status) {
      case TaskStatus.NEW:
        if (![TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED].includes(status)) {
          throw new UnprocessableEntityException(
            'Available statuses is only "IN PROGRESS" or "COMPLETED"',
          );
        }

        break;
      case TaskStatus.IN_PROGRESS:
        if (fullTask.requires_supervision) {
          if (fullTask.requires_result_comment) {
            const doesExistResultComment = await this.commentRepository.exists({
              where: {
                entity_id: fullTask.id,
                entity_type: 'TaskEntity',
                is_result: true,
              },
            });

            if (!doesExistResultComment) {
              throw new UnprocessableEntityException('This task requires result comment');
            }
          }

          if (status !== TaskStatus.UNDER_REVIEW) {
            throw new UnprocessableEntityException('This task requires review');
          }

          break;
        }

        if (status !== TaskStatus.COMPLETED) {
          throw new UnprocessableEntityException('Available status is only "COMPLETED"');
        }

        break;
    }

    task.status = status;
  }

  private getDefaultDeadline(): Date {
    const deadline = new Date();

    deadline.setDate(deadline.getDate() + 1);
    deadline.setHours(23, 59, 59, 999);

    return deadline;
  }

  private wasParentDeadlineExceeded(taskDeadline: Date, mainDeadline: Date) {
    const subtaskDeadline = new Date(taskDeadline);
    const parentDeadline = new Date(mainDeadline);

    return subtaskDeadline > parentDeadline;
  }

  async uploadFiles(
    task: TaskEntity,
    user: UserEntity,
    files: Express.Multer.File[][],
    type: DocumentsType = null,
  ) {
    const count = await this.filesService.countRelatedFiles({
      id: task.id,
      entity: 'TaskEntity',
      ...(type && { type: type }),
    });

    if (count + files.length >= TaskService.MAX_FILES_NUMBER) {
      throw new UnprocessableEntityException(
        `Перевищена допустима кількість файлів, ${TaskService.MAX_FILES_NUMBER} дозоволено`,
      );
    }

    const result = await this.filesService.uploadFiles(task, user, files);

    await this.eventPublisher.publish(new FileUploadedEvent(task.id, result, user.id));

    return plainToInstance(FilesListResponse, result, {
      excludeExtraneousValues: true,
    });
  }

  async deleteFile(task_id: number, file_id: number, user: UserEntity): Promise<DeleteResult> {
    const fileEntity = await this.filesService.getFileEntity(file_id);
    const deletedResponse = await this.filesService.delete(file_id, true);

    await this.eventPublisher.publish(new FileDeletedEvent(task_id, fileEntity, user.id));

    return deletedResponse;
  }

  async remove(id: number | number[], softDelete = true): Promise<TaskEntity | TaskEntity[]> {
    const result = await super.remove(id, softDelete);

    if (!Array.isArray(result)) {
      await this.eventPublisher.publish(new TaskDeletedEvent(result));

      return result;
    }

    for (const task of result) {
      await this.eventPublisher.publish(new TaskDeletedEvent(task));
    }

    return result;
  }

  async dropWastebasket() {
    const result = await this.findAll({ filters: { deleted: true }, skipPagination: true }, null);
    let tasksId;

    if (Array.isArray(result)) {
      tasksId = result.map(({ id }) => id);
    } else {
      tasksId = result.data.map(({ id }) => id);
    }

    return this.remove(tasksId);
  }

  async restore(id: number) {
    const task: TaskEntity = await this.repository.findEntity(id as any, ['children'], true);

    await this.loadTaskDescendants(task, null, true);
    this.repository.recover(task);
  }

  private async loadTaskDescendants(
    task: TaskEntity,
    userId: number = null,
    withDeleted = false,
    groupId: number = null,
  ): Promise<void> {
    let parentTask: TaskEntity | null = null;

    if (task.parent_id) {
      parentTask = await this.findOne(
        task.parent_id,
        false,
        ['creator', 'responsible', 'observers', 'co_performers'],
        withDeleted,
      );
    }

    return this.taskTreeService.loadTaskDescendants(task, parentTask, userId, withDeleted, groupId);
  }

  private shouldBuildTree(queryDto: QueryDto<TaskEntity>): boolean {
    const filters = queryDto.filters;

    if (!filters) return true;

    if (
      filters.search ||
      filters.is_pinned ||
      filters.complexFilters ||
      filters.forTerms ||
      filters.parent_id
    )
      return false;

    return !('role' in queryDto.filters);
  }

  async findAllComments(
    queryDto: QueryDto<CommentEntity>,
    taskId: number,
  ): Promise<CommentResponse[] | { data: CommentResponse[]; meta: any }> {
    let results;
    const existComment = queryDto.filters.commentId
      ? await this.commentRepository.exists({
          where: {
            id: queryDto.filters.commentId,
          },
        })
      : false;

    if (existComment) {
      const commentId = queryDto.filters.commentId;

      delete queryDto.filters.commentId;

      const commentsCount = await this.commentRepository.count({
        where: {
          id: MoreThanOrEqual(commentId),
          entity_id: taskId,
          entity_type: CommentableEntities.TASK,
          parent_id: IsNull(),
        },
      });

      const pageSize = 10;

      const pageNumber = Math.ceil(commentsCount / pageSize);

      queryDto.skip = pageNumber * pageSize;
      queryDto.take = 1;

      results = await this.commentService.findAllCommentsByEntity(queryDto);

      results.meta.itemsPerPage = pageSize;
      results.meta.currentPage = pageNumber;
      results.meta.totalPages = Math.floor(results.meta.totalItems / pageSize);
    } else {
      results = await this.commentService.findAllCommentsByEntity(queryDto);
    }

    return results;
  }

  async findCommentTreads(
    queryDto: QueryDto<CommentEntity>,
    commentId: number,
  ): Promise<CommentResponse[] | Paginated<CommentResponse>> {
    const existComment = await this.commentRepository.exists({
      where: {
        id: commentId,
      },
    });

    if (!existComment) throw new BadRequestException('Comment does not exist');

    queryDto.filters.parentId = commentId;

    const results = await this.commentService.findAllCommentsByEntity(queryDto);

    return results;
  }
}
