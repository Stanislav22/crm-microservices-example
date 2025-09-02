import { DeepPartial, EntityManager, Repository } from 'typeorm';
import { FindManyOptions } from 'typeorm/find-options/FindManyOptions';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { DeleteResult } from 'typeorm/query-builder/result/DeleteResult';
import { SelectQueryBuilder } from 'typeorm/query-builder/SelectQueryBuilder';

import { Paginated } from '../interfaces/Paginated';

/**
 * @class BaseRepository
 * @extends {Repository<Entity>}
 *
 * Abstract base repository class that provides common functionality for all repositories.
 *
 * @template Entity - The entity type that this repository is responsible for.
 */
export abstract class BaseRepository<Entity> extends Repository<Entity> {
  /**
   * Builds a search query for the repository.
   * @abstract
   * @param {number} companyId - The id of user's company.
   * @returns {SelectQueryBuilder<Entity>} - The search query.
   */
  abstract buildSearchQuery(companyId: number, onlyMain?: boolean): SelectQueryBuilder<Entity>;

  /**
   * Paginates the results of a query.
   * @param {SelectQueryBuilder<Entity>} query - The query to paginate.
   * @param {number} take
   * @param {number} skip
   * @returns {Promise<Paginated<Entity>>} - A promise that resolves to a paginated list of entities.
   */
  async paginate(
    query: SelectQueryBuilder<Entity>,
    take = 1,
    skip = 20,
  ): Promise<Paginated<Entity>> {
    const count: number = await query.getCount();
    const totalPages: number = Math.ceil(count / skip);

    const data: Entity[] = await query
      .skip((take - 1) * skip)
      .take(skip)
      .getMany();

    return {
      data,
      meta: {
        itemsPerPage: +skip,
        totalItems: count,
        currentPage: +take,
        totalPages,
      },
    } as Paginated<Entity>;
  }

  /**
   * Creates a new entity in the repository.
   * @param {DeepPartial<Entity>} data - The data for the new entity.
   * @param {boolean} save - Whether to save the entity to the database.
   * @returns {Promise<Entity>} - A promise that resolves to the created entity.
   */
  async createEntity(data: DeepPartial<Entity>, save = true): Promise<Entity> {
    const entity: Entity = this.create(data);

    if (save) {
      await this.save(entity);
    }

    return entity;
  }

  async createMany(entities: Entity[]): Promise<Entity[]> {
    return this.save(entities);
  }

  /**
   * Updates an entity in the repository.
   * @template K - The type of the key that identifies the entity.
   * @param {Entity[K]} id - The id of the entity to update.
   * @param {QueryDeepPartialEntity<Entity>} data - The new data for the entity.
   * @param {boolean} save - Whether to save the entity to the database.
   * @returns {Promise<Entity>} - A promise that resolves to the updated entity.
   */
  async updateEntity<K extends keyof Entity>(
    id: Entity[K],
    data: QueryDeepPartialEntity<Entity>,
  ): Promise<Entity> {
    const entity = await this.findEntity(id, []);

    Object.assign(entity, data);
    await this.save(entity);

    return this.findEntity(id);
  }

  /**
   * Deletes an entity from the repository.
   * @param {number| number[]} id - The id of the entity to delete.
   * @param softDelete
   * @returns {Promise<DeleteResult>} - A promise that resolves when the entity is deleted.
   */
  deleteEntity(id: number | number[], softDelete: boolean): Promise<DeleteResult> {
    if (softDelete) {
      return this.softDelete(id);
    }

    return this.delete(id);
  }

  /**
   * Deletes an entity from the repository.
   * @param {Entity} entity - The entity to delete.
   * @param softDelete
   * @returns {Promise<DeleteResult>} - A promise that resolves when the entity is deleted.
   */
  removeEntity(entity: Entity, softDelete: boolean): Promise<Entity> {
    if (softDelete) {
      return this.softRemove(entity);
    }

    return this.remove(entity);
  }

  /**
   * Deletes an entity from the repository.
   * @param {Entity} entity - The entity to delete.
   * @param softDelete
   * @returns {Promise<DeleteResult>} - A promise that resolves when the entity is deleted.
   */
  removeEntities(entity: Entity[], softDelete: boolean): Promise<Entity[]> {
    if (softDelete) {
      return this.softRemove(entity);
    }

    return this.remove(entity);
  }

  /**
   * Fetches an entity by its id.
   * @template K - The type of the key that identifies the entity.
   * @param {Entity[K]} id - The id of the entity to find.
   * @param relations
   * @returns {Promise<Entity>} - A promise that resolves to the entity.
   */
  async findEntity<K extends keyof Entity>(
    id: Entity[K],
    relations: string[] | null = [],
    withDeleted = false,
  ): Promise<Entity> {
    const relationSet: string[] = Array.isArray(relations)
      ? relations
      : (this.metadata.target as any).defaultRelationSet;

    const entity: Entity = await this.findOne({
      where: {
        // @ts-ignore
        id: id,
      },
      withDeleted,
      relations: relations === null ? [] : relationSet,
      relationLoadStrategy: 'query',
    });

    if (!entity) {
      throw new Error('Entity not found');
    }

    return entity;
  }

  /**
   * Fetches all entities from the repository.
   * @returns {Promise<Entity[]>} - A promise that resolves to an array of entities.
   */
  findEntities(options?: FindManyOptions<Entity>): Promise<Entity[]> {
    return this.find(options);
  }

  /**
   * Executes a query and returns multiple results.
   * @param {SelectQueryBuilder<Entity>} query - The query to execute.
   * @returns {Promise<Entity[]>} - A promise that resolves to an array of entities.
   */
  executeMany(query: SelectQueryBuilder<Entity>): Promise<Entity[]> {
    return query.getMany();
  }

  transaction<T>(callback: (manager: EntityManager) => Promise<T>): Promise<T> {
    const manager = this.manager;

    return manager.transaction(async transactionalManager => {
      return callback(transactionalManager);
    });
  }
}
