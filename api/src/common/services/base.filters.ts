import { isEmpty } from 'lodash';
import { Brackets, SelectQueryBuilder } from 'typeorm';
import { ColumnMetadata } from 'typeorm/metadata/ColumnMetadata';
import { camelCase } from 'typeorm/util/StringUtils';

import { numericArray, safeBoolean, safeNumeric, safeString } from '../../helpers/sanitize-arg';
import { ComplexFilterService } from '../../modules/complex-filters/services/complex-filter.service';
import {
  FilterField,
  ComplexFilters,
} from '../../modules/complex-filters/types/filter-config.type';
import { EntityAttributeTypes } from '../../modules/entity-attributes/enums/types';
import { UserEntity } from '../../modules/users/entities/user.entity';
import QueryDto from '../dto/query.dto';
import { AttributeSort, Filter, Select, Sort, SortDirection } from '../types/BaseTypes';

/**
 * BaseFilters is an abstract class that provides methods to apply filters and sorting to a query.
 * @template Entity The type of the entity that the filters will be applied to.
 */
export abstract class BaseFilters<Entity> {
  protected complexFilterService: ComplexFilterService = null;

  defaultSort: Sort<Entity> = {};

  /**
   * A flag indicating whether to include soft deleted entities in the results.
   * @type {boolean}
   */

  softDelete = false;

  /**
   * Prepares the query by applying filters and sorting.
   * @param {SelectQueryBuilder<Entity>} query - The query builder instance.
   * @param {QueryDto<Entity>} queryDto - The data transfer object containing the filters and sort parameters.
   * @returns {Promise<SelectQueryBuilder<Entity>>} The modified query builder instance.
   */
  async prepareQuery(
    query: SelectQueryBuilder<Entity>,
    queryDto: QueryDto<Entity>,
  ): Promise<SelectQueryBuilder<Entity>> {
    this.applySelect(query, queryDto.select);
    this.applyRelations(query, queryDto.relations);
    this.applyMorphRelations(query, queryDto);
    await this.applyFilters(query, queryDto.filters);
    this.applySorting(query, queryDto.sort, queryDto.attributeSort, queryDto.select);

    return query;
  }

  /**
   * Applies the select columns to the query.
   * @param {SelectQueryBuilder<Entity>} query - The query builder instance.
   * @param {(keyof Entity)[]} select - The columns to select.
   */
  applySelect(query: SelectQueryBuilder<Entity>, select: Select<Entity>): void {
    if (!select || !select.length) {
      return;
    }

    query.select(select.map((column: keyof Entity) => `${query.alias}.${column as string}`));
  }

  /**
   * Applies the relations to the query.
   * @param {SelectQueryBuilder<Entity>} query - The query builder instance.
   * @param {string[]} relations - The relations to apply.
   */
  applyRelations(query: SelectQueryBuilder<Entity>, relations: string[] | null): void {
    if (relations === null) {
      return;
    }

    const entity: Entity = query.expressionMap.mainAlias.target as Entity;
    const defaultRelationSet: string[] = entity['defaultRelationSet'] ?? [];

    const relationsToApply = relations || defaultRelationSet;

    const applyNestedRelations = (
      alias: string,
      relationPath: string,
      aliasCounter: Record<string, string>,
    ): void => {
      const [relation, ...nestedRelations] = relationPath.split('.');

      const baseAlias = aliasCounter.hasOwnProperty(alias) ? `${alias}_${relation}` : relation;

      const fullRelationPath = `${alias}.${relation}`;

      if (!aliasCounter.hasOwnProperty(baseAlias)) {
        query.leftJoinAndSelect(fullRelationPath, baseAlias);
      }

      aliasCounter[baseAlias] = fullRelationPath;

      if (nestedRelations.length > 0) {
        applyNestedRelations(baseAlias, nestedRelations.join('.'), aliasCounter);
      }
    };

    const aliasCounter = {};

    relationsToApply.forEach((relation: string) => {
      if (defaultRelationSet.includes(relation)) {
        applyNestedRelations(query.alias, relation, aliasCounter);
      }
    });
  }

  /* eslint-disable @typescript-eslint/no-unused-vars */
  applyMorphRelations(query: SelectQueryBuilder<Entity>, queryDto: QueryDto<Entity>): void {
    return;
  }

  /**
   * Applies the filters to the query.
   * @param {SelectQueryBuilder<Entity>} query - The query builder instance.
   * @param {any} filters - The filters to apply.
   * @returns {SelectQueryBuilder<Entity>} The modified query builder instance.
   */
  async applyFilters(
    query: SelectQueryBuilder<Entity>,
    filters: Filter,
  ): Promise<SelectQueryBuilder<Entity>> {
    for (const key in filters) {
      if (filters[key] === 'undefined') {
        continue;
      }

      if (typeof this[`${camelCase(key)}Filter`] === 'function') {
        await this[`${camelCase(key)}Filter`](query, filters[key]);
      }
    }

    return query;
  }

  /**
   * Applies the sorting to the query.
   * @param {SelectQueryBuilder<Entity>} query - The query builder instance.
   * @param {Sort<Entity>} sort - The sorting parameters.
   * @param attributeSort - The sorting for attributed entities
   * @param {Select<Entity>} select - The columns to select.
   * @returns {SelectQueryBuilder<Entity>} The modified query builder instance.
   */
  applySorting(
    query: SelectQueryBuilder<Entity>,
    sort: Sort<Entity>,
    attributeSort: AttributeSort,
    select: Select<Entity>,
  ): SelectQueryBuilder<Entity> {
    if (!sort) {
      sort = this.defaultSort;
    }

    if (!sort && !attributeSort) {
      return query;
    }

    if (!attributeSort) {
      // Get the columns of the entity
      const columns: (keyof Entity)[] = query.expressionMap.mainAlias.metadata.columns.map(
        (column: ColumnMetadata) => column.propertyName as keyof Entity,
      );

      for (const key in sort) {
        if (typeof this[`${camelCase(key)}Sorting`] === 'function') {
          this[`${camelCase(key)}Sorting`](query, sort[key]);
        }

        //pass only columns that are in the columns and select array
        if (!columns.includes(key)) {
          continue;
        }

        // this is workout for error from query builder when order by column that is not in the select array
        if (select && select.length && !select.includes(key)) {
          continue;
        }

        query.addOrderBy(`${query.alias}.${key}`, sort[key]);
      }
    } else {
      if (typeof this['attributesSorting'] === 'function') {
        this['attributesSorting'](query, attributeSort);
      }
    }

    return query;
  }

  /**
   * Filters entities based on their ID.
   * @param {SelectQueryBuilder<Entity>} query - The query builder instance.
   * @param {string | number[]} value - The ID or IDs to filter entities by.
   */
  idFilter(query: SelectQueryBuilder<Entity>, value: string | number | number[]): void {
    if (Array.isArray(value)) {
      query.where(`${query.alias}.id IN (:...id)`, { id: numericArray(value) });

      return;
    }

    query.where(`${query.alias}.id = :id`, { id: safeNumeric(value) });
  }

  /**
   * Filters entities by passing the required ID.
   * @param {SelectQueryBuilder<Entity>} query - The query builder instance.
   * @param {string | number[]} value - The ID or IDs to skip.
   */
  skipIdFilter(query: SelectQueryBuilder<Entity>, value: string | number | number[]): void {
    if (Array.isArray(value)) {
      query.andWhere(`${query.alias}.id NOT IN (:...id)`, { id: numericArray(value) });

      return;
    }

    query.andWhere(`${query.alias}.id != :id`, { id: safeNumeric(value) });
  }

  /**
   * Filters entities based on their company ID.
   * @param {SelectQueryBuilder<Entity>} query - The query builder instance.
   * @param {number} value - The company ID to filter entities by.
   */
  companyIdFilter(query: SelectQueryBuilder<Entity>, value: number): void {
    query.andWhere(`${query.alias}.company_id = :company_id`, { company_id: safeNumeric(value) });
  }

  /**
   * Orders entities based on id.
   * @param query
   * @param order
   */
  idSorting(query: SelectQueryBuilder<Entity>, order: SortDirection): void {
    query.orderBy(`${query.alias}.id`, order);
  }

  async complexFiltersFilter(
    query: SelectQueryBuilder<Entity>,
    complexFilters: ComplexFilters,
  ): Promise<void> {
    let filters: FilterField[] = [];

    if (safeBoolean(complexFilters.useDefault)) {
      filters = complexFilters.filters || [];
    } else if (safeNumeric(complexFilters.filterId)) {
      const complexFilter = await this.complexFilterService.findOne(complexFilters.filterId);

      filters = complexFilter.filters || [];
    }

    if (filters?.length === 0) {
      return;
    }

    const filterFields = filters.filter(item => !item.hasOwnProperty('entity_attribute_id'));
    const filterAttributes = filters.filter(item => item.hasOwnProperty('entity_attribute_id'));

    if (filterFields?.length) {
      for (const field of filterFields) {
        this.applyComplexFilterField(query, field);
      }
    }

    this.applyAttributesFilter(query, filterAttributes);
  }

  protected applyComplexFilterField(query: SelectQueryBuilder<Entity>, field: FilterField): void {
    if (
      !field.value ||
      (Array.isArray(field.value) && field.value.every((val: unknown) => !val)) ||
      field.disabled
    ) {
      return;
    }

    switch (field.type) {
      case 'text':
        query.andWhere(`${query.alias}.${field.name} ILIKE :${field.name}`, {
          [field.name]: `%${field.value}%`,
        });
        break;

      case 'number':
        query.andWhere(`${query.alias}.${field.name} = :${field.name}`, {
          [field.name]: field.value,
        });
        break;

      case 'date':
        if (Array.isArray(field.value) && field.value.length === 2) {
          query.andWhere(
            `${query.alias}.${field.name} BETWEEN :${field.name}From AND :${field.name}To`,
            {
              [`${field.name}From`]: field.value[0] ? new Date(field.value[0]) : null,
              [`${field.name}To`]: field.value[1] ? new Date(field.value[1]) : null,
            },
          );
        } else {
          const dateValue = Array.isArray(field.value) ? field.value[0] : field.value;

          query.andWhere(`${query.alias}.${field.name} >= :${field.name}`, {
            [field.name]: new Date(dateValue),
          });
        }

        break;

      case 'select':
        if (Array.isArray(field.value)) {
          query.andWhere(`${query.alias}.${field.name} IN (:...${field.name})`, {
            [field.name]: field.value,
          });
        } else {
          query.andWhere(`${query.alias}.${field.name} = :${field.name}`, {
            [field.name]: field.value,
          });
        }

        break;

      case 'manyToOne':
        const relatedEntity = this.getManyToOneRelation(field.name);
        const entitySubQuery = query
          .subQuery()
          .createQueryBuilder()
          .select('1')
          .from(relatedEntity, 'relatedEntity')
          .where(
            `relatedEntity.id ${
              Array.isArray(field.value) ? `IN (:...${field.name}_ids)` : `= :${field.name}_id`
            }`,
          )
          .andWhere(`${query.alias}.${field.name}_id = relatedEntity.id`);

        query
          .andWhere(`EXISTS (${entitySubQuery.getQuery()})`)
          .setParameters(
            Array.isArray(field.value)
              ? { [`${field.name}_ids`]: field.value }
              : { [`${field.name}_id`]: field.value },
          );
        break;

      case 'user_relation':
        const userAlias = `${field.name}_user`;

        query.leftJoin('users', userAlias, `${userAlias}.id = ${query.alias}.${field.name}`);

        if (Array.isArray(field.value)) {
          query.andWhere(`${userAlias}.id IN (:...${field.name}UserIds)`, {
            [`${field.name}UserIds`]: field.value,
          });
        } else {
          query.andWhere(`${userAlias}.id = :${field.name}UserId`, {
            [`${field.name}UserId`]: field.value,
          });
        }

        break;

      case 'department_relation':
        const departmentIds = field.value;

        query.andWhere(
          new Brackets(qb => {
            const departmentFilter = `
      EXISTS (
        SELECT 1
        FROM users u,
             jsonb_array_elements(u.attributes) attr
        WHERE u.id = ${query.alias}.creator_id
          AND (attr->>'entity_attribute_id')::int = (
            SELECT id FROM entity_attributes WHERE key = 'department'
          )
          AND EXISTS (
            SELECT 1
            FROM jsonb_array_elements(attr->'value') val
            WHERE (val->>'entity_id')::int IN (:...departmentIds)
          )
      )
      OR EXISTS (
        SELECT 1
        FROM users u,
             jsonb_array_elements(u.attributes) attr
        WHERE u.id = ${query.alias}.responsible_id
          AND (attr->>'entity_attribute_id')::int = (
            SELECT id FROM entity_attributes WHERE key = 'department'
          )
          AND EXISTS (
            SELECT 1
            FROM jsonb_array_elements(attr->'value') val
            WHERE (val->>'entity_id')::int IN (:...departmentIds)
          )
      )
      OR EXISTS (
        SELECT 1
        FROM tasks_co_performers tcp
        JOIN users u ON u.id = tcp.co_performer_id,
             jsonb_array_elements(u.attributes) attr
        WHERE tcp.task_id = ${query.alias}.id
          AND (attr->>'entity_attribute_id')::int = (
            SELECT id FROM entity_attributes WHERE key = 'department'
          )
          AND EXISTS (
            SELECT 1
            FROM jsonb_array_elements(attr->'value') val
            WHERE (val->>'entity_id')::int IN (:...departmentIds)
          )
      )
    `;

            qb.orWhere(departmentFilter, { departmentIds });
          }),
        );

        break;

      case 'group_relation':
        if (Array.isArray(field.value)) {
          query.andWhere(`${query.alias}.group_id IN (:...groupIds)`, { groupIds: field.value });
        } else {
          query.andWhere(`${query.alias}.group_id = :groupId`, { groupId: field.value });
        }

        break;

      case 'file':
        const fileAlias = `${field.name}_file`;

        query.leftJoin(
          'files',
          fileAlias,
          `${fileAlias}.entity_id = ${query.alias}.id AND ${fileAlias}.entity_type = :entityType`,
          { entityType: 'TaskEntity' },
        );
        query.andWhere(`${fileAlias}.name ILIKE :${field.name}FileName`, {
          [`${field.name}FileName`]: `%${field.value}%`,
        });

        break;

      case 'enum':
        if (Array.isArray(field.value)) {
          query.andWhere(`${query.alias}.${field.name} IN (:...${field.name})`, {
            [field.name]: field.value,
          });
        } else {
          query.andWhere(`${query.alias}.${field.name} = :${field.name}`, {
            [field.name]: field.value,
          });
        }

        break;

      case 'manyToMany':
        if (!Array.isArray(field.value) || field.value.length === 0) {
          return;
        }

        const relationConfig = this.getManyToManyRelationConfig(field.name);

        if (!relationConfig) {
          return;
        }

        const joinColumn = this.getJoinColumnForEntity(query.alias);

        if (!joinColumn) {
          return;
        }

        const entitiesSubQuery = query
          .subQuery()
          .createQueryBuilder()
          .select('1')
          .from(relationConfig.tableName, 'rel')
          .where(`rel.${joinColumn} = ${query.alias}.id`)
          .andWhere(`rel.${relationConfig.columnName} IN (:...${field.name}Ids)`);

        query
          .andWhere(`EXISTS (${entitiesSubQuery.getQuery()})`)
          .setParameter(`${field.name}Ids`, field.value);
        break;
      case 'comment_content':
        const commentAlias = `${field.name}_comment`;
        const stringSearch = safeString(field.value).trim();
        const wordsSearch = stringSearch.split(' ').map(word => `%${word}%`);

        query.leftJoin('comments', commentAlias, `${commentAlias}.task_id = ${query.alias}.id`);

        if (wordsSearch.length > 0) {
          query.andWhere(`${commentAlias}.content ILIKE ANY (ARRAY[:...${field.name}Words])`, {
            [`${field.name}Words`]: wordsSearch,
          });
        }

        break;
      case 'employment_start_date':
        if (Array.isArray(field.value)) {
          const [startDateFrom, startDateTo] = field.value;

          query.andWhere(
            new Brackets(qb => {
              qb.where(
                `(SELECT MAX(e.start_date)
                FROM ${query.alias}_employments e
                WHERE e.id = (
                  SELECT MAX(sub_e.id)
                  FROM ${query.alias}_employments sub_e
                  WHERE sub_e.user_id = "${query.alias}".id
                )
              ) IS NOT NULL`,
              );

              if (startDateFrom) {
                qb.andWhere(
                  `(SELECT e.start_date
                  FROM ${query.alias}_employments e
                  WHERE e.id = (
                    SELECT MAX(sub_e.id)
                    FROM ${query.alias}_employments sub_e
                    WHERE sub_e.user_id = "${query.alias}".id
                  )
                ) >= :startDateFrom`,
                  { startDateFrom: new Date(startDateFrom) },
                );
              }

              if (startDateTo) {
                qb.andWhere(
                  `(SELECT e.start_date
                  FROM ${query.alias}_employments e
                  WHERE e.id = (
                    SELECT MAX(sub_e.id)
                    FROM ${query.alias}_employments sub_e
                    WHERE sub_e.user_id = "${query.alias}".id
                  )
                ) <= :startDateTo`,
                  { startDateTo: new Date(startDateTo) },
                );
              }
            }),
          );
        }

        break;
      case 'employment_end_date':
        if (Array.isArray(field.value)) {
          const [endDateFrom, endDateTo] = field.value;

          query.andWhere(
            new Brackets(qb => {
              qb.where(
                `(SELECT MAX(e.end_date)
                FROM ${query.alias}_employments e
                WHERE e.id = (
                  SELECT MAX(sub_e.id)
                  FROM ${query.alias}_employments sub_e
                  WHERE sub_e.user_id = "${query.alias}".id
                )
              ) IS NOT NULL`,
              );

              if (endDateFrom) {
                qb.andWhere(
                  `(SELECT e.end_date
                  FROM ${query.alias}_employments e
                  WHERE e.id = (
                    SELECT MAX(sub_e.id)
                    FROM ${query.alias}_employments sub_e
                    WHERE sub_e.user_id = "${query.alias}".id
                  )
                ) >= :endDateFrom`,
                  { endDateFrom: new Date(endDateFrom) },
                );
              }

              if (endDateTo) {
                qb.andWhere(
                  `(SELECT e.end_date
                  FROM ${query.alias}_employments e
                  WHERE e.id = (
                    SELECT MAX(sub_e.id)
                    FROM ${query.alias}_employments sub_e
                    WHERE sub_e.user_id = "${query.alias}".id
                  )
                ) <= :endDateTo`,
                  { endDateTo: new Date(endDateTo) },
                );
              }
            }),
          );
        }

        break;
      case 'employment_current_employment':
        if (Array.isArray(field.value)) {
          const [minMonths, maxMonths] = field.value;

          query.andWhere(
            new Brackets(qb => {
              qb.where(
                `(SELECT MAX(e.id)
                  FROM ${query.alias}_employments e
                  WHERE e.user_id = "${query.alias}".id
                ) IS NOT NULL`,
              );

              const durationSubQuery = `
                  SELECT CASE
                             WHEN e.end_date IS NOT NULL
                                 THEN EXTRACT(YEAR FROM AGE(e.end_date, e.start_date)) * 12
                                 + EXTRACT(MONTH FROM AGE(e.end_date, e.start_date))
                             ELSE EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.start_date)) * 12
                                 + EXTRACT(MONTH FROM AGE(CURRENT_DATE, e.start_date))
                             END AS months
                  FROM ${query.alias}_employments e
                  WHERE e.id = (SELECT MAX(sub_e.id)
                                FROM ${query.alias}_employments sub_e
                                WHERE sub_e.user_id = "${query.alias}".id)
              `;

              if (minMonths !== null) {
                qb.andWhere(`(${durationSubQuery}) >= :minMonths`, { minMonths });
              }

              if (maxMonths !== null) {
                qb.andWhere(`(${durationSubQuery}) <= :maxMonths`, { maxMonths });
              }
            }),
          );
        }

        break;
      case 'employment_full_employment':
        if (Array.isArray(field.value)) {
          const [minMonths, maxMonths] = field.value;

          query.andWhere(
            new Brackets(qb => {
              qb.where(
                `EXISTS (
                  SELECT 1 
                  FROM ${query.alias}_employments e
                  WHERE e.user_id = "${query.alias}".id
                )`,
              );

              const totalDurationSubQuery = `
                  SELECT COALESCE(SUM(
                                          CASE
                                              WHEN e.end_date IS NOT NULL
                                                  THEN EXTRACT(YEAR FROM AGE(e.end_date, e.start_date)) * 12
                                                  + EXTRACT(MONTH FROM AGE(e.end_date, e.start_date))
                                              ELSE EXTRACT(YEAR FROM AGE(CURRENT_DATE, e.start_date)) * 12
                                                  + EXTRACT(MONTH FROM AGE(CURRENT_DATE, e.start_date))
                                              END
                                  ), 0)
                  FROM ${query.alias}_employments e
                  WHERE e.user_id = "${query.alias}".id
              `;

              if (minMonths !== null) {
                qb.andWhere(`(${totalDurationSubQuery}) >= :minMonths`, { minMonths });
              }

              if (maxMonths !== null) {
                qb.andWhere(`(${totalDurationSubQuery}) <= :maxMonths`, { maxMonths });
              }
            }),
          );
        }

        break;
      default:
        throw new Error(`Unsupported field type: ${field.type}`);
    }
  }

  protected getJoinColumnForEntity(entityAlias: string): string {
    const joinColumns = {
      tasks: 'task_id',
      groups: 'group_id',
    };

    return joinColumns[entityAlias] || `${entityAlias}_id`;
  }

  protected getManyToManyRelationConfig(
    relationName: string,
  ): { tableName: string; columnName: string } | null {
    const config = {
      co_performers: { tableName: 'tasks_co_performers', columnName: 'co_performer_id' },
      observers: { tableName: 'tasks_observers', columnName: 'observer_id' },
      invitations: { tableName: 'group_invitation', columnName: 'user_id' },
    };

    return config[relationName] || null;
  }

  protected getManyToOneRelation(relationName: string): typeof UserEntity | null {
    const config = {
      creator: UserEntity,
      responsible: UserEntity,
      owner: UserEntity,
    };

    return config[relationName] || null;
  }

  applyAttributesFilter(query: SelectQueryBuilder<Entity>, filterAttributes: FilterField[]): void {
    const conditions = [];

    for (const filter of filterAttributes) {
      const attributeId = filter.entity_attribute_id;
      const attributeType = filter.type;
      const value = filter.value;
      const disabled = filter.disabled;

      if (!attributeType || isEmpty(value) || disabled) continue;

      let condition: string;

      switch (attributeType) {
        case EntityAttributeTypes.SELECT:
          const paramKey = `attr_${attributeId}_vals`;
          const attrIdKey = `attr_${attributeId}_id`;

          condition = `(elem->>'entity_attribute_id')::int = :${attrIdKey} AND elem->>'value' IN (:...${paramKey})`;

          query.setParameters({
            [attrIdKey]: attributeId,
            [paramKey]: numericArray(value),
          });

          break;
        case EntityAttributeTypes.TEXT:
        case EntityAttributeTypes.MAIL:
        case EntityAttributeTypes.PHONE:
          condition = `(elem->>'entity_attribute_id')::int = ${attributeId} AND elem->>'value' ILIKE '%${value}%'`;
          break;
        case EntityAttributeTypes.DATE:
        case EntityAttributeTypes.DATETIME:
          if (Array.isArray(value) && value.length === 2) {
            condition = `(elem->>'entity_attribute_id')::int = ${attributeId} AND 
                        (
                            CASE 
                                WHEN elem->>'value' ~ '^\\d{4}-\\d{2}-\\d{2}' 
                                THEN (elem->>'value')::timestamp 
                                BETWEEN '${value[0]}'::timestamp AND '${value[1]}'::timestamp
                                ELSE false
                            END
                        )`;
          } else {
            const dateValue = Array.isArray(value) ? value[0] : value;

            condition = `(elem->>'entity_attribute_id')::int = ${attributeId} AND 
                        (
                            CASE 
                                WHEN elem->>'value' ~ '^\\d{4}-\\d{2}-\\d{2}' 
                                THEN (elem->>'value')::timestamp = '${dateValue}'::timestamp
                                ELSE false
                            END
                        )`;
          }

          break;

        case EntityAttributeTypes.AGE:
          if (Array.isArray(value)) {
            const [ageFrom, ageTo] = value;

            condition = `(elem->>'entity_attribute_id')::int = ${attributeId} AND (elem->>'value')::int BETWEEN ${ageFrom} AND ${ageTo}`;
          } else {
            condition = `(elem->>'entity_attribute_id')::int = ${attributeId} AND (elem->>'value')::int = ${value}`;
          }

          break;

        case EntityAttributeTypes.USER_RELATION:
        case EntityAttributeTypes.DEPARTMENT_RELATION:
        case EntityAttributeTypes.FILE:
          const fileParamKey = `attr_${attributeId}_file_vals`;
          const fileAttrIdKey = `attr_${attributeId}_id`;

          condition = `
              (elem->>'entity_attribute_id')::int = :${fileAttrIdKey} AND EXISTS (
                SELECT 1
                FROM jsonb_array_elements(elem -> 'value') value_elem
                WHERE (value_elem ->> 'entity_id')::int IN (:...${fileParamKey})
              )
            `;

          query.setParameters({
            [fileAttrIdKey]: attributeId,
            [fileParamKey]: numericArray(value),
          });

          break;
        default:
          condition = `(elem->>'entity_attribute_id')::int = ${attributeId} AND elem->>'value' = '${value}'`;
      }

      conditions.push(condition);
    }

    if (conditions.length > 0) {
      const jsonbQuery = conditions
        .map(cond => `EXISTS (SELECT 1 FROM jsonb_array_elements(attributes) elem WHERE ${cond})`)
        .join(' AND ');

      query.andWhere(jsonbQuery);
    }
  }
}
