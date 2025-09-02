import { Injectable } from '@nestjs/common';
import { Brackets, Callback, SelectQueryBuilder } from 'typeorm';

import QueryDto from '../../../common/dto/query.dto';
import { BaseFilters } from '../../../common/services/base.filters';
import { Sort as SortInterface, SortDirection } from '../../../common/types/BaseTypes';
import { safeNumeric, safeString } from '../../../helpers/sanitize-arg';
import { RequestContextService } from '../../als/services/request-context.service';
import { ComplexFilterService } from '../../complex-filters/services/complex-filter.service';
import { EntityAttributeEntity } from '../../entity-attributes/entity/entity-attribute.entity';
import { EntityAttributeService } from '../../entity-attributes/services/entity-attribute.service';
import { FileEntity } from '../../files/entities/file.entity';
import { DocumentsType } from '../../files/enums/documents.type';
import { DateFilter, Filter, Sort } from '../decorators/task-filters.decorators';
import { TaskEntity } from '../entities/task.entity';
import { TaskRolesEnum } from '../enums/task.roles.enum';
import { TaskStatus } from '../enums/task.status.enum';
import { TaskTermEnum } from '../enums/task.term.enum';

/**
 * TaskFilters class extends the BaseFilters class.
 * It provides methods to filter tasks based on various parameters.
 * @extends {BaseFilters<TaskEntity>}
 */
@Injectable()
export class TaskFilters extends BaseFilters<TaskEntity> {
  constructor(
    private readonly requestContextService: RequestContextService,
    protected readonly complexFilterService: ComplexFilterService,
    private entityAttributeService: EntityAttributeService,
  ) {
    super();
  }

  /**
   * @inheritdoc
   */
  softDelete = false;

  defaultSort = {
    deadline: 'ASC',
  } as SortInterface<TaskEntity>;

  applyMorphRelations(query: SelectQueryBuilder<TaskEntity>, queryDto: QueryDto<TaskEntity>) {
    const morphRelations = queryDto.morphRelations;
    const relationToApply = Array.isArray(morphRelations)
      ? queryDto.morphRelations
      : TaskEntity.morphRelations;

    if (relationToApply.includes('files')) {
      query.leftJoinAndMapMany(
        'task.files',
        FileEntity,
        'files',
        'files.entity_id = task.id AND files.entity_type = :entityType',
        { entityType: 'TaskEntity' },
      );
    }

    if (relationToApply.includes('creator.photo')) {
      query.leftJoinAndMapOne(
        'creator.photo',
        FileEntity,
        'creator_photo',
        'creator_photo.entity_id = creator.id AND creator_photo.entity_type = :entityType and creator_photo.type = :photoType',
        {
          entityType: 'UserEntity',
          photoType: DocumentsType.AVATARS,
        },
      );
    }

    if (relationToApply.includes('responsible.photo')) {
      query.leftJoinAndMapOne(
        'responsible.photo',
        FileEntity,
        'responsible_photo',
        'responsible_photo.entity_id = responsible.id AND responsible_photo.entity_type = :entityType and responsible_photo.type = :photoType',
        {
          entityType: 'UserEntity',
          photoType: DocumentsType.AVATARS,
        },
      );
    }

    if (relationToApply.includes('co_performers.photo')) {
      query.leftJoinAndMapOne(
        'co_performers.photo',
        FileEntity,
        'co_performer_photo',
        'co_performer_photo.entity_id = co_performers.id AND co_performer_photo.entity_type = :entityType and co_performer_photo.type = :photoType',
        {
          entityType: 'UserEntity',
          photoType: DocumentsType.AVATARS,
        },
      );
    }

    if (relationToApply.includes('observers.photo')) {
      query.leftJoinAndMapOne(
        'observers.photo',
        FileEntity,
        'observers_photo',
        'observers_photo.entity_id = observers.id AND observers_photo.entity_type = :entityType and observers_photo.type = :photoType',
        {
          entityType: 'UserEntity',
          photoType: DocumentsType.AVATARS,
        },
      );
    }
  }

  @Filter('id', 'exclude')
  excludeIdFilter(query: SelectQueryBuilder<TaskEntity>, title: string): void {}

  @Filter('title', 'ILIKE')
  describeFilter(query: SelectQueryBuilder<TaskEntity>, title: string): void {}

  @Filter('priority')
  priorityFilter(query: SelectQueryBuilder<TaskEntity>, priority: number): void {}

  @Filter('creator_id')
  creatorFilter(query: SelectQueryBuilder<TaskEntity>, creator: number): void {}

  @Filter('group_id')
  groupIdFilter(query: SelectQueryBuilder<TaskEntity>, group: number): void {}

  @Filter('parent_id')
  parentIdFilter(query: SelectQueryBuilder<TaskEntity>, parentId: number): void {}

  @Filter('responsible_id')
  responsibleFilter(query: SelectQueryBuilder<TaskEntity>, responsible: number): void {}

  @DateFilter('deadline', 'gte')
  deadlineFromFilter(query: SelectQueryBuilder<TaskEntity>, deadline: string): void {}

  @DateFilter('deadline', 'lte')
  deadlineToFilter(query: SelectQueryBuilder<TaskEntity>, deadline: string): void {}

  @DateFilter('created_at')
  createdAtFilter(query: SelectQueryBuilder<TaskEntity>, created_at: string): void {}

  @DateFilter('completed_at')
  completedAtFilter(query: SelectQueryBuilder<TaskEntity>, completed_at: string): void {}

  async searchFilter(query: SelectQueryBuilder<TaskEntity>, search: string) {
    const data = safeString(search);

    if (!data) return;

    const nameAttributes = (await this.entityAttributeService.findAll(
      {
        filters: { key: ['first_name', 'last_name'] },
        skipPagination: true,
      },
      null,
    )) as EntityAttributeEntity[];

    const firstNameAttr = nameAttributes.find(attr => attr.key === 'first_name');
    const lastNameAttr = nameAttributes.find(attr => attr.key === 'last_name');

    if (!firstNameAttr || !lastNameAttr) {
      return;
    }

    const searchParams = {
      searchString: `%${data}%`,
      searchNumber: Number(data),
      firstNameAttrId: firstNameAttr.id.toString(),
      lastNameAttrId: lastNameAttr.id.toString(),
    };

    query.addCommonTableExpression(
      `
        SELECT DISTINCT u.id
        FROM users u,
             jsonb_array_elements(u.attributes) first_name_attr,
             jsonb_array_elements(u.attributes) last_name_attr
        WHERE u.deleted_at IS NULL
          AND (first_name_attr ->> 'entity_attribute_id')::int = :firstNameAttrId
          AND (last_name_attr ->> 'entity_attribute_id')::int = :lastNameAttrId
          AND CONCAT(
                first_name_attr ->> 'value',
                ' ',
                last_name_attr ->> 'value'
              ) ILIKE :searchString
      `,
      'matched_users',
    );

    query.setParameters(searchParams);

    query.andWhere(
      new Brackets(qb => {
        if (!isNaN(searchParams.searchNumber)) {
          qb.orWhere(`${query.alias}.id = :searchNumber`, searchParams);
        }

        qb.orWhere(`${query.alias}.title ILIKE :searchString`, searchParams);

        qb.orWhere(`${query.alias}.creator_id IN (SELECT id FROM matched_users)`);
        qb.orWhere(`${query.alias}.responsible_id IN (SELECT id FROM matched_users)`);

        qb.orWhere(
          `EXISTS (
          SELECT 1 
          FROM tasks_observers to2 
          WHERE to2.task_id = ${query.alias}.id 
          AND to2.observer_id IN (SELECT id FROM matched_users)
        )`,
        );

        qb.orWhere(
          `EXISTS (
          SELECT 1 
          FROM tasks_co_performers tcp 
          WHERE tcp.task_id = ${query.alias}.id 
          AND tcp.co_performer_id IN (SELECT id FROM matched_users)
        )`,
        );
      }),
    );
  }

  roleFilter(query: SelectQueryBuilder<TaskEntity>, role: string | string[]) {
    const user = this.requestContextService.getUser();
    const roles = new Set(Array.isArray(role) ? role : [role]);

    if (roles.has(TaskRolesEnum.ALL_AVAILABLE)) {
      return;
    }

    const parameters: Record<string, any> = { user_id: user.id };

    const roleConditions: Record<string, Callback> = {
      [TaskRolesEnum.WORKING_ON]: () => `${query.alias}.responsible_id = :user_id`,
      [TaskRolesEnum.DELEGATED]: () => `${query.alias}.creator_id = :user_id`,
      [TaskRolesEnum.ASSIST]: () => {
        query.leftJoin('tasks_co_performers', 'tsk_perf', 'tsk_perf.task_id = task.id');

        return `tsk_perf.co_performer_id = :user_id`;
      },
      [TaskRolesEnum.OBSERVE]: () => {
        query.leftJoin('tasks_observers', 'tsk_ob', 'tsk_ob.task_id = task.id');

        return `tsk_ob.observer_id = :user_id`;
      },
    };

    const conditions = Object.keys(roleConditions)
      .filter(roleKey => roles.has(roleKey))
      .map(roleKey => roleConditions[roleKey]());

    if (conditions.length) {
      query.andWhere(`(${conditions.join(' OR ')})`, parameters);
    }
  }

  statusFilter(query: SelectQueryBuilder<TaskEntity>, status: string | string[]): void {
    const statuses = Array.isArray(status) ? status : [status];

    const conditions: string[] = [];
    const parameters: Record<string, any> = {};

    const allowedStatuses = [TaskStatus.NEW, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED];
    const matchingStatuses = statuses.filter((status): status is TaskStatus =>
      allowedStatuses.includes(status as TaskStatus),
    );

    if (matchingStatuses.length) {
      conditions.push(`${query.alias}.status IN (:...statusValues)`);
      parameters.statusValues = matchingStatuses;
    }

    if (statuses.includes('requires_supervision')) {
      conditions.push(`${query.alias}.requires_supervision = true`);
    }

    if (statuses.includes('exclude_completed')) {
      conditions.push(`${query.alias}.status != :excludedStatus`);
      parameters.excludedStatus = TaskStatus.COMPLETED;
    }

    if (conditions.length) {
      query.andWhere(`(${conditions.join(' OR ')})`, parameters);
    }
  }

  termFilter(query: SelectQueryBuilder<TaskEntity>, term: string | string[]): void {
    const today = new Date().toISOString().split('T')[0]; // Get current date in YYYY-MM-DD format
    const terms = Array.isArray(term) ? term : [term];

    const conditions: Brackets[] = [];

    if (terms.includes(TaskTermEnum.ACTUAL)) {
      conditions.push(
        new Brackets(qb => {
          qb.andWhere(`DATE(${query.alias}.deadline) >= :today`, { today });
          qb.andWhere(`${query.alias}.status != '${TaskStatus.COMPLETED}'`);
        }),
      );
    }

    if (terms.includes(TaskTermEnum.OVERDUE)) {
      conditions.push(
        new Brackets(qb => {
          qb.andWhere(`DATE(${query.alias}.deadline) < :today`, { today });
          qb.andWhere(`${query.alias}.status != '${TaskStatus.COMPLETED}'`);
        }),
      );
    }

    if (conditions.length) {
      query.andWhere(new Brackets(qb => conditions.forEach(condition => qb.orWhere(condition))));
    }
  }

  isPinnedFilter(query: SelectQueryBuilder<TaskEntity>, isPinned: boolean): void {
    const user = this.requestContextService.getUser();

    query.andWhere(
      new Brackets(qb => {
        qb.where(
          'user_task_settings.is_pinned = :isPinned AND user_task_settings.user_id = :userId',
          {
            isPinned,
            userId: user.id,
          },
        );
      }),
    );
  }

  /**
   * Filters tasks where a specific user takes part.
   * @param {SelectQueryBuilder<TaskEntity>} query - The query builder instance.
   * @param {number} value - The user's ID to filter tasks by.
   */
  userTakesPartFilter(query: SelectQueryBuilder<TaskEntity>, value: number): void {
    query.andWhere(
      `(${query.alias}.creator_id = :userId
            OR ${query.alias}.responsible_id = :userId
            OR task_observers.observer_id = :userId
            OR task_co_performers.co_performer_id = :userId)`,
      {
        userId: safeNumeric(value),
      },
    );
  }

  onlyMainFilter(query: SelectQueryBuilder<TaskEntity>, value: number): void {
    if (!value) return;

    query.andWhere(`${query.alias}.parent_id IS NULL`);
  }

  deletedFilter(query: SelectQueryBuilder<TaskEntity>, deleted: boolean): void {
    if (!deleted) return;

    query.withDeleted();
    query.andWhere(`${query.alias}.deleted_at IS NOT NULL`);
  }

  @Sort('title')
  titleSorting(query: SelectQueryBuilder<TaskEntity>, order: 'ASC' | 'DESC'): void {}

  @Sort('status')
  statusSorting(query: SelectQueryBuilder<TaskEntity>, order: 'ASC' | 'DESC'): void {}

  @Sort('priority')
  prioritySorting(query: SelectQueryBuilder<TaskEntity>, order: 'ASC' | 'DESC'): void {}

  @Sort('deadline')
  deadlineSorting(query: SelectQueryBuilder<TaskEntity>, order: 'ASC' | 'DESC'): void {}

  @Sort('created_at')
  createdAtSorting(query: SelectQueryBuilder<TaskEntity>, order: 'ASC' | 'DESC'): void {}

  /**
   *
   * @param query
   * @param order
   */
  creatorSorting(query: SelectQueryBuilder<TaskEntity>, order: SortDirection): void {
    query.leftJoin('task.creator', 'creator_sort').addSelect(
      `(
        SELECT value
        FROM jsonb_array_elements(creator_sort.attributes) attr
        WHERE (attr->>'entity_attribute_id')::int = (
          SELECT id FROM entity_attributes WHERE key = 'first_name'
        )
      )`,
      'creator_first_name',
    );
    query.orderBy('creator_first_name', order);
  }

  /**
   *
   * @param query
   * @param order
   */
  responsibleSorting(query: SelectQueryBuilder<TaskEntity>, order: SortDirection): void {
    query.leftJoin('task.responsible', 'responsible_sort').addSelect(
      `(
        SELECT value
        FROM jsonb_array_elements(responsible_sort.attributes) attr
        WHERE (attr->>'entity_attribute_id')::int = (
          SELECT id FROM entity_attributes WHERE key = 'first_name'
        )
      )`,
      'responsible_first_name',
    );
    query.orderBy('responsible_first_name', order);
  }

  /**
   *
   * @param query
   * @param order
   */
  deletion_initiatorSorting(query: SelectQueryBuilder<TaskEntity>, order: SortDirection): void {
    query.leftJoin('task.deletion_initiator', 'deletion_initiator_sort').addSelect(
      `(
        SELECT value
        FROM jsonb_array_elements(deletion_initiator_sort.attributes) attr
        WHERE (attr->>'entity_attribute_id')::int = (
          SELECT id FROM entity_attributes WHERE key = 'first_name'
        )
      )`,
      'deletion_initiator_first_name',
    );
    query.orderBy('deletion_initiator_first_name', order);
  }
}
