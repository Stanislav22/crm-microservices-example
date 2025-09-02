import { Injectable } from '@nestjs/common';
import { Brackets, SelectQueryBuilder } from 'typeorm';

import QueryDto from '../../../common/dto/query.dto';
import { BaseFilters } from '../../../common/services/base.filters';
import { Sort, SortDirection } from '../../../common/types/BaseTypes';
import {
  numericArray,
  safeDate,
  safeNumeric,
  safeString,
  stringularArray,
} from '../../../helpers/sanitize-arg';
import { ComplexFilterService } from '../../complex-filters/services/complex-filter.service';
import { EntityAttributeEntity } from '../../entity-attributes/entity/entity-attribute.entity';
import { EntityAttributeService } from '../../entity-attributes/services/entity-attribute.service';
import { FileEntity } from '../../files/entities/file.entity';
import { DocumentsType } from '../../files/enums/documents.type';
import { GroupInvitationEntity } from '../../groups/entity/group-invitation.entity';
import { UserEntity } from '../entities/user.entity';

/**
 * UserFilter class extends the BaseFilters class.
 * It provides methods to filter users based on various parameters.
 * @extends {BaseFilters<UserEntity>}
 */
@Injectable()
export class UserFilter extends BaseFilters<UserEntity> {
  constructor(
    private entityAttributeService: EntityAttributeService,
    protected readonly complexFilterService: ComplexFilterService,
  ) {
    super();
  }

  /**
   * @inheritdoc
   */
  softDelete = false;

  multiSearch: string[] = ['first_name', 'last_name', 'phone', 'email'];

  defaultSort = {
    created_at: 'DESC',
  } as Sort<UserEntity>;

  async searchFilter(query: SelectQueryBuilder<UserEntity>, search: string): Promise<void> {
    const data = safeString(search);

    if (!data) return;

    const entityAttributeTypes = (await this.entityAttributeService.findAll(
      {
        filters: { key: this.multiSearch },
        skipPagination: true,
      },
      null,
    )) as EntityAttributeEntity[];

    let subQuery =
      '' + 'SELECT 1' + ' FROM jsonb_array_elements("user"."attributes") AS elem' + ' WHERE ';
    const words = data.split(' ');
    let operator = '';

    words.forEach(word => {
      for (const entityAttributeType of entityAttributeTypes) {
        subQuery += operator;
        subQuery += `((elem->>'entity_attribute_id')::int = ${
          entityAttributeType.id
        } AND elem->>'value' ILIKE '%${safeString(word)}%')`;
        operator = ' OR ';
      }
    });

    query.andWhere(
      new Brackets(qb => {
        const searchedId = Number(data);

        if (!isNaN(searchedId)) {
          qb.orWhere(`${query.alias}.id = :searchedId`, { searchedId });
        }

        qb.orWhere(`EXISTS (${subQuery})`);
      }),
    );
  }

  async nameFilter(query: SelectQueryBuilder<UserEntity>, search: string): Promise<void> {
    const data = safeString(search);
    const entityAttributeTypes = (await this.entityAttributeService.findAll(
      {
        filters: { key: ['first_name', 'last_name'] },
        skipPagination: true,
      },
      null,
    )) as EntityAttributeEntity[];

    let subQuery =
      '' + 'SELECT 1' + ' FROM jsonb_array_elements("user"."attributes") AS elem' + ' WHERE ';
    const words = data.split(' ');
    let operator = '';

    words.forEach(word => {
      for (const entityAttributeType of entityAttributeTypes) {
        subQuery += operator;
        subQuery += `((elem->>'entity_attribute_id')::int = ${
          entityAttributeType.id
        } AND elem->>'value' ILIKE '%${safeString(word)}%')`;
        operator = ' OR ';
      }
    });

    query.andWhere(`EXISTS (${subQuery})`);
  }

  /**
   * Filters users based on their status.
   * @param {SelectQueryBuilder<UserEntity>} query - The query builder instance.
   * @param {string} status - The status to filter users by.
   */
  statusFilter(query: SelectQueryBuilder<UserEntity>, status: string | string[]): void {
    if (Array.isArray(status)) {
      query.andWhere(`${query.alias}.status IN (:...statuses)`, {
        statuses: stringularArray(status),
      });

      return;
    }

    query.andWhere(`${query.alias}.status = :statuses`, { statuses: safeString(status) });
  }

  excludeIdFilter(query: SelectQueryBuilder<UserEntity>, ids: string | string[]): void {
    if (Array.isArray(ids)) {
      query.andWhere(`${query.alias}.id NOT IN (:...ids)`, { ids: stringularArray(ids) });

      return;
    }

    query.andWhere(`${query.alias}.id != :ids`, { ids: safeNumeric(ids) });
  }

  /**
   * Filters users based on their type.
   * @param {SelectQueryBuilder<UserEntity>} query - The query builder instance.
   * @param {string} type - The type to filter users by.
   */
  typeFilter(query: SelectQueryBuilder<UserEntity>, type: string | string[]): void {
    if (Array.isArray(type)) {
      if (!type.includes('company')) {
        query.andWhere(`${query.alias}.type IN (:...types)`, { types: stringularArray(type) });
      }

      return;
    }

    if (type !== 'company') {
      query.andWhere(`${query.alias}.type = :types`, { types: safeString(type) });
    }
  }

  /**
   * Filters users based on their creation date.
   * @param {SelectQueryBuilder<UserEntity>} query - The query builder instance.
   * @param {string} created_at - The creation date to filter users by.
   */
  createdAtFilter(query: SelectQueryBuilder<UserEntity>, created_at: string): void {
    query.andWhere(`${query.alias}.created_at = :created_at`, { created_at: safeDate(created_at) });
  }

  attributesSorting(
    query: SelectQueryBuilder<UserEntity>,
    attributeSort: Record<string, string>,
  ): void {
    const { attribute_id, sort_direction } = attributeSort;

    const rawSubQuery = `
        SELECT "user"."id" AS "userId",
               elem->>'value' AS "attrValue"
        FROM "users" "user",
             jsonb_array_elements("user"."attributes") elem
        WHERE (elem->>'entity_attribute_id')::int = :entityAttributeId
    `;

    query
      .addSelect(`COALESCE("subQuery"."attrValue", '')`, 'sorted_attribute_value')
      .leftJoin(`(${rawSubQuery})`, 'subQuery', '"user"."id" = "subQuery"."userId"', {
        entityAttributeId: attribute_id,
      })
      .orderBy('sorted_attribute_value', sort_direction as 'ASC' | 'DESC', 'NULLS LAST');
  }

  applyMorphRelations(query: SelectQueryBuilder<UserEntity>, queryDto: QueryDto<UserEntity>) {
    if (queryDto.morphRelations?.includes('photo')) {
      query
        .leftJoinAndMapOne(
          'user.photo',
          FileEntity,
          'photo',
          `user.id = photo.entity_id and photo.entity_type = :entityType and photo.type = :photoType`,
          {
            entityType: 'UserEntity',
            photoType: DocumentsType.AVATARS,
          },
        )
        .orderBy('photo.created_at', 'DESC');
    }
  }

  statusSorting(query: SelectQueryBuilder<UserEntity>, order: SortDirection): void {
    query.orderBy(`${query.alias}.status`, order);
  }

  usersWithoutGroupFilter(query: SelectQueryBuilder<UserEntity>, group_id: number): void {
    query.andWhere(qb => {
      const subQuery = qb
        .subQuery()
        .select('group_invitation.user_id')
        .from(GroupInvitationEntity, 'group_invitation')
        .where('group_invitation.group_id = :groupId', { groupId: safeNumeric(group_id) })
        .andWhere('group_invitation.status != :status', { status: 'not_member' })
        .getQuery();

      return `${query.alias}.id NOT IN (${subQuery})`;
    });
  }

  async departmentAttributeFilter(
    query: SelectQueryBuilder<UserEntity>,
    departmentIds: number[],
  ): Promise<void> {
    const departmentEntityAttribute = (await this.entityAttributeService.findByParam(
      {
        filters: { key: 'department' },
      },
      null,
    )) as EntityAttributeEntity;

    if (departmentEntityAttribute) {
      const condition = `(elem->>'entity_attribute_id')::int = ${
        departmentEntityAttribute.id
      } AND EXISTS (SELECT 1
        FROM jsonb_array_elements(elem -> 'value') value_elem
        WHERE(value_elem ->> 'entity_id') :: int IN (${numericArray(departmentIds)}))`;

      const jsonbQuery = `EXISTS (SELECT 1 FROM jsonb_array_elements(user.attributes) elem WHERE ${condition})`;

      query.andWhere(jsonbQuery);
    }
  }

  async managerAttributeFilter(
    query: SelectQueryBuilder<UserEntity>,
    managerIds: number[],
  ): Promise<void> {
    const departmentEntityAttribute = (await this.entityAttributeService.findByParam(
      {
        filters: { key: 'manager' },
      },
      null,
    )) as EntityAttributeEntity;

    if (departmentEntityAttribute) {
      const condition = `(elem->>'entity_attribute_id')::int = ${
        departmentEntityAttribute.id
      } AND EXISTS (SELECT 1
        FROM jsonb_array_elements(elem -> 'value') value_elem
        WHERE(value_elem ->> 'entity_id') :: int IN (${numericArray(managerIds)}))`;

      const jsonbQuery = `EXISTS (SELECT 1 FROM jsonb_array_elements(user.attributes) elem WHERE ${condition})`;

      query.andWhere(jsonbQuery);
    }
  }

  managerFilter(query: SelectQueryBuilder<UserEntity>, managerIds: number[]): void {
    if (numericArray(managerIds).length > 0) {
      query.andWhere(
        `EXISTS (
        SELECT 1
        FROM "user_subordinate" "us"
        WHERE "us"."subordinated_user_id" = "${query.alias}".id
          AND "us"."user_id" IN (:...managerIds)
      )`,
        { managerIds: numericArray(managerIds) },
      );
    }
  }

  async complexManagerFilter(
    query: SelectQueryBuilder<UserEntity>,
    managerIds: number[],
  ): Promise<void> {
    const departmentEntityAttribute = (await this.entityAttributeService.findByParam(
      {
        filters: { key: 'manager' },
      },
      null,
    )) as EntityAttributeEntity;

    if (departmentEntityAttribute && numericArray(managerIds).length) {
      query.andWhere(
        new Brackets(async qb => {
          const condition = `(elem->>'entity_attribute_id')::int = ${
            departmentEntityAttribute.id
          } AND EXISTS (SELECT 1
            FROM jsonb_array_elements(elem -> 'value') value_elem
            WHERE(value_elem ->> 'entity_id') :: int IN (${numericArray(managerIds)})
            AND (
              (value_elem ? 'disabled' AND (value_elem ->> 'disabled')::bool != TRUE) OR 
              NOT (value_elem ? 'disabled')
            )
          )`;

          const jsonbQuery = `EXISTS (SELECT 1 FROM jsonb_array_elements(user.attributes) elem WHERE ${condition})`;

          qb.orWhere(jsonbQuery);

          qb.orWhere(
            `EXISTS (
            SELECT 1
            FROM "user_subordinate" "us"
            WHERE "us"."subordinated_user_id" = "${query.alias}".id
              AND "us"."user_id" IN (:...managerIds)
          )`,
            { managerIds: numericArray(managerIds) },
          );
        }),
      );
    }
  }

  employmentStartDateSorting(query: SelectQueryBuilder<UserEntity>, order: SortDirection): void {
    query.addSelect(
      `(SELECT MAX(e.start_date)
      FROM user_employments e
      WHERE e.user_id = "${query.alias}".id)`,
      'employment_start_date',
    );

    query.orderBy('employment_start_date', order);
  }

  employmentEndDateSorting(query: SelectQueryBuilder<UserEntity>, order: SortDirection): void {
    query.addSelect(
      `(SELECT MAX(e.end_date)
      FROM user_employments e
      WHERE e.user_id = "${query.alias}".id)`,
      'employment_end_date',
    );

    query.orderBy('employment_end_date', order);
  }

  employmentCurrentEmploymentSorting(
    query: SelectQueryBuilder<UserEntity>,
    order: SortDirection,
  ): void {
    query.addSelect(
      `(SELECT CASE
              WHEN e.end_date IS NOT NULL
                THEN EXTRACT(YEAR FROM AGE(e.end_date, e.start_date)) * 12
                     + EXTRACT(MONTH FROM AGE(e.end_date, e.start_date))
              ELSE EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.start_date)) * 12
                     + EXTRACT(MONTH FROM AGE(CURRENT_DATE, e.start_date))
            END
      FROM ${query.alias}_employments e
      WHERE e.id = (
        SELECT MAX(sub_e.id)
        FROM ${query.alias}_employments sub_e
        WHERE sub_e.user_id = "${query.alias}".id
      ))`,
      'employment_current_employment',
    );

    query.orderBy('employment_current_employment', order);
  }

  employmentFullEmploymentSorting(
    query: SelectQueryBuilder<UserEntity>,
    order: SortDirection,
  ): void {
    query.addSelect(
      `(SELECT COALESCE(SUM(
              CASE
                WHEN e.end_date IS NOT NULL
                  THEN EXTRACT(YEAR FROM AGE(e.end_date, e.start_date)) * 12
                       + EXTRACT(MONTH FROM AGE(e.end_date, e.start_date))
                ELSE EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.start_date)) * 12
                       + EXTRACT(MONTH FROM AGE(CURRENT_DATE, e.start_date))
              END
          ), 0)
      FROM ${query.alias}_employments e
      WHERE e.user_id = "${query.alias}".id)`,
      'employment_full_employment',
    );

    query.orderBy('employment_full_employment', order);
  }
}
