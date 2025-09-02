import { Type } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { DeepPartial, In, SelectQueryBuilder } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { DeleteResult } from 'typeorm/query-builder/result/DeleteResult';

import { UserEntity } from '../../modules/users/entities/user.entity';
import QueryDto from '../dto/query.dto';
import { Paginated } from '../interfaces/Paginated';
import { BaseRepository } from '../repositories/base.repository';

import { BaseFilters } from './base.filters';

/**
 * @class BaseService
 *
 * Abstract base service class that provides common functionality for all services.
 *
 * @template Entity - The entity type that this service is responsible for.
 * @template CreateDTO - The DTO type used when creating a new entity.
 * @template UpdateDTO - The DTO type used when updating an existing entity.
 */
export abstract class BaseService<Entity, CreateDTO = null, UpdateDTO = null, Response = null> {
  /**
   * @property responseClass - The class used to format the response.
   */
  protected responseClass: any = null;

  /**
   * @property filterClass - The class used to apply filters on the data.
   */
  protected filterClass: BaseFilters<Entity> = null;

  /**
   * @property repository - The repository to interact with the data.
   */
  protected repository: BaseRepository<Entity>;

  /**
   * Fetches all entities based on the provided query.
   * @param {QueryDto<Entity>} queryDto - The query to filter entities.
   * @param {number} companyId - The id of user's company.
   * @returns {Promise<Entity[] | Paginated<Entity>>} - A promise that resolves to an array of entities.
   */
  async findAll(queryDto: QueryDto<Entity>, companyId: number): Promise<Paginated<any> | any[]> {
    const query: SelectQueryBuilder<Entity> = await this.filterClass.prepareQuery(
      this.repository.buildSearchQuery(companyId, queryDto.filters?.onlyMain || false),
      queryDto,
    );

    if (this.filterClass.softDelete) {
      query.withDeleted();
    }

    if (queryDto.skipPagination) {
      const result: Entity[] = await query.getMany();

      return result.map((entity: Entity) => this.responseWrapper(entity)) as Entity[];
    }

    const result: Paginated<Entity> = await this.repository.paginate(
      query,
      queryDto.take,
      queryDto.skip,
    );

    return {
      data: result.data.map((entity: Entity) => this.responseWrapper(entity)) as Entity[],
      meta: result.meta,
    } as Paginated<Entity>;
  }

  /**
   * Fetches an entity by its id.
   * @template K - The type of the key that identifies the entity.
   * @param {Entity[K]} id - The id of the entity to find.
   * @param {boolean} withWrapper - A flag to determine if the entity should be wrapped in the response class.
   * @param relations
   * @param {boolean} withDeleted - Allows you to include entries that were marked as deleted using soft delete
   * @returns {Promise<Entity>} - A promise that resolves to the entity.
   */
  async findOne<K extends keyof Entity>(
    id: Entity[K],
    withWrapper = true,
    relations: string[] | null = null,
    withDeleted = false,
  ): Promise<Response | Entity> {
    const entity: Entity = await this.repository.findEntity(id, relations, withDeleted);

    return withWrapper ? this.responseWrapper(entity) : entity;
  }

  async findByParam(
    queryDto: QueryDto<Entity>,
    companyId: number,
    withWrapper = true,
  ): Promise<Response | Entity> {
    const query: SelectQueryBuilder<Entity> = await this.filterClass.prepareQuery(
      this.repository.buildSearchQuery(null),
      queryDto,
    );

    if (this.filterClass.softDelete) {
      query.withDeleted();
    }

    const entity: Entity = await query.getOne();

    return withWrapper ? this.responseWrapper(entity) : entity;
  }

  /**
   * Creates a new entity.
   * @param {CreateDTO} dto - The data transfer object containing the entity details.
   * @param {UserEntity} user - The user creating the entity.
   * @returns {Promise<Entity>} - A promise that resolves to the created entity.
   */
  async create(dto: CreateDTO, user: UserEntity): Promise<Response | Entity> {
    const data: DeepPartial<Entity> = dto as DeepPartial<Entity>;
    const entity: Entity = await this.repository.createEntity(data);

    return this.responseWrapper(entity);
  }

  /**
   * Updates an entity.
   * @param {number} id - The id of the entity to update.
   * @param {UpdateDTO} dto - The data transfer object containing the updated entity details.
   * @param args - the others arguments
   * @returns {Promise<Entity>} - A promise that resolves to the updated entity.
   */
  async update<K extends keyof Entity>(
    id: Entity[K],
    dto: UpdateDTO,
    ...args: any[]
  ): Promise<Response | Entity> {
    const data: QueryDeepPartialEntity<Entity> = dto as QueryDeepPartialEntity<Entity>;
    const entity: Entity = await this.repository.updateEntity(id, data);

    return this.responseWrapper(entity);
  }

  /**
   * Deletes an entity.
   * @param {number} id - The id of the entity to delete.
   * @param softDelete
   * @returns {Promise<DeleteResult>} - A promise that resolves when the entity is deleted.
   */
  delete(id: number, softDelete = false): Promise<DeleteResult> {
    return this.repository.deleteEntity(id, softDelete);
  }

  /**
   * Deletes an entity.
   * @param {number} id - The id of the entity to delete.
   * @param softDelete
   * @returns {Promise<DeleteResult>} - A promise that resolves when the entity is deleted.
   */
  async remove(id: number | number[], softDelete = false): Promise<Response | Entity | Entity[]> {
    if (Array.isArray(id)) {
      const entities = await this.repository.findEntities({
        where: {
          //@ts-ignore
          id: In(id),
        },
        withDeleted: true,
      });

      const result: Entity[] = await this.repository.removeEntities(entities, softDelete);

      return result.map((entity: Entity) => this.responseWrapper(entity)) as Entity[];
    }

    const entity: Entity = await this.repository.findEntity(id as any, null, true);
    const removedEntity = await this.repository.removeEntity(entity, softDelete);

    return this.responseWrapper(removedEntity);
  }

  /**
   * Wraps the entity in the response class.
   * @param entity
   * @protected
   */
  protected responseWrapper(entity: Entity): Response | Entity {
    return this.responseClass
      ? plainToInstance(this.responseClass as Type<Response>, entity, {
          excludeExtraneousValues: true,
        })
      : entity;
  }

  /**
   * Retrieves a count of all entities based on the provided query.
   * @param {QueryDto<Entity>} queryDto - The query to filter entities.
   * @param {number} companyId - The id of user's company.
   * @return {Promise<number>} - A promise that resolves into a count of entities.
   */
  async findAllCount(queryDto: QueryDto<Entity>, companyId: number): Promise<number> {
    const query: SelectQueryBuilder<Entity> = await this.filterClass.prepareQuery(
      this.repository.buildSearchQuery(companyId),
      queryDto,
    );

    if (this.filterClass.softDelete) {
      query.withDeleted();
    }

    return await query.getCount();
  }
}
