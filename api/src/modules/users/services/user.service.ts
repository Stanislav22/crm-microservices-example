import { Inject, Injectable, Res } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import * as dayjs from 'dayjs';
import * as ExcelJS from 'exceljs';
import { Response } from 'express';
import { maxBy } from 'lodash';
import { Paginated } from 'nestjs-paginate';
import { DataSource, DeepPartial, In, SelectQueryBuilder } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

import QueryDto from '../../../common/dto/query.dto';
import { BaseService } from '../../../common/services/base.service';
import { RequestContextService } from '../../als/services/request-context.service';
import { DepartmentEntity } from '../../departments/entities/department.entity';
import { EntityAttributeGroupEntity } from '../../entity-attributes/entity/entity-attribute-group.entity';
import { EntityAttributeEntity } from '../../entity-attributes/entity/entity-attribute.entity';
import { EntityAttributeService } from '../../entity-attributes/services/entity-attribute.service';
import { EntityLoader } from '../../entity-loader/services/entity.loader';
import { EventPublisher } from '../../events/event.publisher';
import { FileEntity } from '../../files/entities/file.entity';
import { FilesListResponse } from '../../files/responses/files-list.response';
import { GroupInvitationEntity } from '../../groups/entity/group-invitation.entity';
import { GroupEntity } from '../../groups/entity/group.entity';
import { GroupInvitationRole } from '../../groups/enums/group-invitation.role.enum';
import { GroupInvitationStatus } from '../../groups/enums/group-invitation.status.enum';
import { GroupInvitationRepository } from '../../groups/repositories/group-invitation.repository';
import { RoleEntity } from '../../roles/entities/role.entity';
import { TableSettingEntity } from '../../table-settings/entities/table-setting.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserEntity } from '../entities/user.entity';
import { UserStatusEnum } from '../enums/user-status.enum';
import { UserTypeEnum } from '../enums/user-type.enum';
import { UserCreatedEvent } from '../events/user-created.event';
import { UserUpdatedEvent } from '../events/user-updated.event';
import { UserFilter } from '../filters/user.filter';
import { UserRepository } from '../repositories/user.repository';
import { UserResponse } from '../responses/user.response';

/**
 * @class UserService
 * @extends {BaseService<UserEntity, CreateUserDto, UpdateUserDto>}
 *
 * Service class for handling users related operations.
 */
@Injectable()
export class UserService extends BaseService<UserEntity, CreateUserDto, UpdateUserDto> {
  protected readonly responseClass = UserResponse;

  /**
   * Creates an instance of UserService.
   * @param {UserRepository} repository - The repository to interact with users data.
   * @param {UserFilter} filterClass - The class to apply filters on users data.
   * @param {EntityLoader} entityLoader loader for related entities
   * @param requestContextService
   * @param redisClient
   */
  constructor(
    protected readonly repository: UserRepository,
    protected filterClass: UserFilter,
    private entityLoader: EntityLoader,
    private dataSource: DataSource,
    protected groupInvitationRepository: GroupInvitationRepository,
    protected readonly requestContextService: RequestContextService,
    @Inject('REDIS_CLIENT') private readonly redisClient,
    private readonly eventPublisher: EventPublisher,
    private readonly entityAttributeService: EntityAttributeService,
  ) {
    super();
  }

  async getPermissions(userId: number): Promise<{ name: string; additional: string[] }[]> {
    const user = await this.repository.findOne({
      where: { id: userId },
      relations: ['role', 'role.permissions'],
    });

    if (!user || !user.role) {
      return [];
    }

    return user.role.permissions.map(permission => {
      const name = permission.subgroup
        ? `${permission.group}.${permission.subgroup}.${permission.name}`
        : `${permission.group}.${permission.name}`;

      return {
        name,
        additional: permission.additional,
      };
    });
  }

  async loadRelatedEntitiesData(user: UserEntity): Promise<void> {
    for (const attribute of user.attributes) {
      if (Array.isArray(attribute.value)) {
        for (const item of attribute.value) {
          if (item && typeof item === 'object' && 'entity_id' in item && 'entity_type' in item) {
            const loadedEntity = await this.entityLoader.loadEntityWithoutCache(
              item.entity_type,
              item.entity_id,
            );

            if (loadedEntity) {
              if (loadedEntity instanceof FileEntity) {
                item['entity'] = plainToInstance(FilesListResponse, loadedEntity, {
                  excludeExtraneousValues: true,
                });
              } else if (loadedEntity instanceof UserEntity) {
                item['entity'] = { ...loadedEntity };

                if (loadedEntity?.id) {
                  const photo = await this.entityLoader.loadEntityWithoutCache(
                    'Photo',
                    loadedEntity.id,
                  );

                  item['entity']['photo'] = plainToInstance(FilesListResponse, photo, {
                    excludeExtraneousValues: true,
                  });
                }
              } else {
                item['entity'] = { ...loadedEntity };
              }
            }
          }
        }
      }
    }
  }

  async findOne<K extends keyof UserEntity>(
    id: UserEntity[K],
    withWrapper = true,
    relations: string[] | null = null,
  ): Promise<UserEntity> {
    const user = await super.findOne(id, false, relations);

    await this.loadRelatedEntitiesData(user);

    return withWrapper ? this.responseWrapper(user) : user;
  }

  async findByParam(
    queryDto: QueryDto<UserEntity>,
    companyId: number,
    withWrapper = true,
  ): Promise<UserEntity> {
    const query: SelectQueryBuilder<UserEntity> = await this.filterClass.prepareQuery(
      this.repository.buildSearchQuery(companyId),
      queryDto,
    );

    if (this.filterClass.softDelete) {
      query.withDeleted();
    }

    const entity: UserEntity = await query.getOne();

    await this.loadRelatedEntitiesData(entity);

    return withWrapper ? this.responseWrapper(entity) : entity;
  }

  async findAll(
    queryDto: QueryDto<UserEntity>,
    companyId: number,
  ): Promise<Paginated<UserEntity> | UserEntity[]> {
    const result: any = await super.findAll(queryDto, companyId);

    if (Array.isArray(result)) {
      await Promise.all(result.map(user => this.loadRelatedEntitiesData(user)));
    } else {
      await Promise.all(result.data.map(user => this.loadRelatedEntitiesData(user)));
    }

    return {
      data: result.data.map((entity: UserEntity) => this.responseWrapper(entity)) as UserEntity[],
      meta: result.meta,
    } as Paginated<UserEntity>;
  }

  async exportXls(queryDto: QueryDto<UserEntity>, companyId: number | null, @Res() res: Response) {
    const buffer = await this.repository.transaction(async manager => {
      const user = this.requestContextService.getUser();
      const result = await super.findAll(queryDto, companyId);
      const usersData = Array.isArray(result) ? result : result.data;

      const entityAttributeGroupRepository = manager.getRepository(EntityAttributeGroupEntity);
      const entityAttributeRepository = manager.getRepository(EntityAttributeEntity);
      const tableSettingRepository = manager.getRepository(TableSettingEntity);
      const departmentRepository = manager.getRepository(DepartmentEntity);

      const tableSettings = await tableSettingRepository.findOne({
        where: {
          entity_type: 'UserEntity',
          user_id: user.id,
        },
      });

      if (!tableSettings) {
        throw new Error('Table settings not found for the user');
      }

      const entityAttributeGroups = await entityAttributeGroupRepository.findBy({
        entity: 'users',
      });

      const entityAttributes = await entityAttributeRepository.find({
        where: {
          entity_attribute_group: In(entityAttributeGroups.map(group => group.id)),
        },
        relations: {
          options: true,
        },
      });

      const firstNameAttributeId = entityAttributes.find(
        entityAttribute => entityAttribute.key === 'first_name',
      )?.id;
      const lastNameAttributeId = entityAttributes.find(
        entityAttribute => entityAttribute.key === 'last_name',
      )?.id;
      const middleNameAttributeId = entityAttributes.find(
        entityAttribute => entityAttribute.key === 'middle_name',
      )?.id;

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Employees');

      const attributeIdsToDisplay = tableSettings.settings
        .filter(attr => attr.entity_attribute_id || attr.key)
        .map(attr => ({
          id: attr.entity_attribute_id,
          key: attr.key,
        }));

      const sortedAttributes = entityAttributes
        .filter(attr => attributeIdsToDisplay.some(a => a.id === attr.id))
        .sort((a, b) => a.id - b.id);

      worksheet.columns = [
        { header: 'ID', key: 'userId', width: 10 },
        { header: 'Користувач', key: 'fullName', width: 30 },
        ...sortedAttributes.map(attr => ({
          header: attr.name,
          key: `attr_${attr.id}`,
          type: attr.type,
          width: 20,
        })),
        ...(attributeIdsToDisplay.some(attr => attr.key === 'status')
          ? [{ header: 'Status', key: 'status', width: 15 }]
          : []),
        ...(attributeIdsToDisplay.some(attr => attr.key === 'employment_current_employment')
          ? [
              { header: 'Поточний стаж (років)', key: 'currentEmploymentYears', width: 20 },
              { header: 'Поточний стаж (місяців)', key: 'currentEmploymentMonths', width: 20 },
              { header: 'Повторне працевлаштування', key: 'reEmployed', width: 20 },
            ]
          : []),
        ...(attributeIdsToDisplay.some(attr => attr.key === 'employment_full_employment')
          ? [
              { header: 'Повний стаж (років)', key: 'fullEmploymentYears', width: 20 },
              { header: 'Повний стаж (місяців)', key: 'fullEmploymentMonths', width: 20 },
            ]
          : []),
        ...(attributeIdsToDisplay.some(attr => attr.key === 'employment_start_date')
          ? [{ header: 'Дата прийому', key: 'employmentStartDate', width: 20 }]
          : []),
        ...(attributeIdsToDisplay.some(attr => attr.key === 'employment_end_date')
          ? [{ header: 'Дата звільнення', key: 'employmentEndDate', width: 20 }]
          : []),
      ];

      const headerRow = worksheet.getRow(1);

      headerRow.eachCell(cell => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFFCC00' },
        };
        cell.font = {
          bold: true,
          color: { argb: 'FF000000' },
        };
        cell.border = {
          bottom: { style: 'thin', color: { argb: 'FF000000' } },
        };
      });

      for (const user of usersData) {
        const row: any = {
          userId: user.id,
          fullName: [
            user.attributes.find(
              (attribute: { entity_attribute_id: number; value: any }) =>
                attribute.entity_attribute_id === lastNameAttributeId,
            )?.value,
            user.attributes.find(
              (attribute: { entity_attribute_id: number; value: any }) =>
                attribute.entity_attribute_id === firstNameAttributeId,
            )?.value,
            user.attributes.find(
              (attribute: { entity_attribute_id: number; value: any }) =>
                attribute.entity_attribute_id === middleNameAttributeId,
            )?.value,
          ]
            .filter(part => part)
            .join(' '),
        };

        for (const attr of user.attributes) {
          if (attributeIdsToDisplay.some(a => a.id === attr.entity_attribute_id)) {
            const attribute = entityAttributes.find(a => a.id === attr.entity_attribute_id);

            if (!attribute) continue;

            let formattedValue: any;

            if (attribute.type === 'phone') {
              formattedValue = attr.value?.number;
            } else if (attribute.type === 'user_relation') {
              const userIds: number[] = attr.value?.map(
                (val: { entity_id: number; entity_type: string }) => val.entity_id,
              );

              const users = await this.repository.findBy({
                id: In(userIds),
              });

              formattedValue = users
                ?.map(user => {
                  const firstName = user?.attributes?.find(
                    (attribute: { entity_attribute_id: number; value: any }) =>
                      attribute.entity_attribute_id === firstNameAttributeId,
                  )?.value;
                  const lastName = user?.attributes?.find(
                    (attribute: { entity_attribute_id: number; value: any }) =>
                      attribute.entity_attribute_id === lastNameAttributeId,
                  )?.value;
                  const middleName = user?.attributes?.find(
                    (attribute: { entity_attribute_id: number; value: any }) =>
                      attribute.entity_attribute_id === middleNameAttributeId,
                  )?.value;

                  return [lastName, firstName, middleName].filter(part => part).join(' ');
                })
                .join(', ');
            } else if (attribute.type === 'department_relation') {
              const departmentIds: number[] = attr.value?.map(
                (val: { entity_id: number; entity_type: string }) => val.entity_id,
              );

              const departments = await departmentRepository.findBy({
                id: In(departmentIds),
              });

              formattedValue = departments?.map(department => department.name).join(', ');
            } else if (attribute.type === 'select') {
              formattedValue = attribute.options?.find(option => option.id === attr.value)?.name;
            } else if (attribute.key === 'birthday') {
              const birthdayAttributeId = entityAttributes.find(a => a.key === 'birthday')?.id;
              const ageAttributeId = entityAttributes.find(a => a.key === 'age')?.id;

              if (birthdayAttributeId) {
                const includeAge = tableSettings.settings.some(
                  setting => setting.entity_attribute_id === birthdayAttributeId,
                );
                const birthdayUserAttribute = user.attributes.find(
                  a => a.entity_attribute_id === birthdayAttributeId,
                );

                if (!birthdayUserAttribute || !includeAge) continue;

                row[`attr_${ageAttributeId}`] = dayjs().diff(
                  dayjs(birthdayUserAttribute.value),
                  'year',
                );
              }

              formattedValue = attr.value;
            } else {
              formattedValue = attr.value;
            }

            row[`attr_${attr.entity_attribute_id}`] = formattedValue;
          }
        }

        if (attributeIdsToDisplay.some(attr => attr.key === 'employment_current_employment')) {
          const latestEmployment = maxBy(user.employments, 'id');

          if (latestEmployment) {
            const now = dayjs();

            const start = dayjs(latestEmployment.start_date);
            const end = latestEmployment.end_date ? dayjs(latestEmployment.end_date) : now;

            const totalDays = end.diff(start, 'days');
            const totalMonths = Math.floor(totalDays / 30);

            row.currentEmploymentYears = Math.floor(totalMonths / 12);
            row.currentEmploymentMonths = totalMonths;
          }

          row.reEmployed = user.employments?.length > 1 ? 'Так' : 'Ні';
        }

        if (attributeIdsToDisplay.some(attr => attr.key === 'employment_full_employment')) {
          const now = dayjs();

          const totalDays = user.employments.reduce((acc, employment) => {
            const start = dayjs(employment.start_date);
            const end = employment.end_date ? dayjs(employment.end_date) : now;

            const days = end.diff(start, 'days');

            return acc + days;
          }, 0);

          const totalMonths = Math.floor(totalDays / 30);

          row.fullEmploymentYears = Math.floor(totalMonths / 12);
          row.fullEmploymentMonths = totalMonths;
        }

        if (attributeIdsToDisplay.some(attr => attr.key === 'employment_start_date')) {
          const latest = maxBy(user.employments, 'id');

          row.employmentStartDate = latest?.start_date
            ? dayjs(latest.start_date).format('YYYY-MM-DD')
            : '';
        }

        if (attributeIdsToDisplay.some(attr => attr.key === 'employment_end_date')) {
          const latest = maxBy(user.employments, 'id');

          row.employmentEndDate = latest?.end_date
            ? dayjs(latest.end_date).format('YYYY-MM-DD')
            : '';
        }

        if (attributeIdsToDisplay.some(attr => attr.key === 'status')) {
          const statuses = {
            working: 'Працює',
            fired: 'Звільнений',
            restricted: 'Обмежений',
          };

          row.status = statuses[user.status];
        }

        worksheet.addRow(row);
      }

      return await workbook.xlsx.writeBuffer();
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', 'attachment; filename="Employees.xlsx"');

    res.send(buffer);
  }

  async create(dto: CreateUserDto, user: UserEntity) {
    const data = dto as unknown as DeepPartial<UserEntity>;

    const createdUser = await this.dataSource.transaction(async manager => {
      const groupInvitationRepository = manager.getRepository(GroupInvitationEntity);
      const roleRepository = manager.getRepository(RoleEntity);
      const groupRepository = manager.getRepository(GroupEntity);

      const user = await this.repository.createEntity(data, true);

      if (user) {
        const externalUserType = UserTypeEnum.EXTRANET;

        const roles = await roleRepository.find({
          where: { is_system: true },
        });

        const roleIds = roles.map(role => role.id);

        const isAdminOrSuperAdmin = roleIds.includes(user.role_id);

        const existingGroup = await groupRepository.findOne({
          where: {
            is_system: true,
          },
        });

        if (externalUserType && dto?.groups?.length) {
          for (const group_id of dto.groups) {
            const group = await groupRepository.findOne({ where: { id: group_id } });

            if (group) {
              const invitations = groupInvitationRepository.create({
                group_id: group.id,
                user_id: user.id,
                status: GroupInvitationStatus.MEMBER,
                created_at: new Date(),
                role: GroupInvitationRole.MEMBER,
              });

              await groupInvitationRepository.save(invitations);
            }
          }
        } else if (isAdminOrSuperAdmin) {
          const invitations = groupInvitationRepository.create({
            group_id: existingGroup.id,
            user_id: user.id,
            status: GroupInvitationStatus.MEMBER,
            created_at: new Date(),
            role: GroupInvitationRole.MEMBER,
          });

          await groupInvitationRepository.save(invitations);
        }

        await manager.save(user);
      }

      return user;
    });

    await this.eventPublisher.publish(new UserCreatedEvent(createdUser.id, createdUser, user.id));

    return this.responseWrapper(createdUser);
  }

  async update<K extends keyof UserEntity>(
    id: UserEntity[K],
    dto: UpdateUserDto,
    ...args: any[]
  ): Promise<UserEntity> {
    const user = await this.repository.transaction(async manager => {
      const data: QueryDeepPartialEntity<UserEntity> = dto as QueryDeepPartialEntity<UserEntity>;

      const entity = await this.repository.findOne({
        where: { id: id as number },
        loadEagerRelations: false,
        relations: ['employments'],
      });

      const oldUser = Object.assign(new UserEntity(), entity);

      Object.assign(entity, data);

      if (dto.subordinates) {
        entity.subordinates = await this.repository.find({
          where: {
            id: In(dto.subordinates),
          },
        });
      }

      const roleRepository = manager.getRepository(RoleEntity);
      const groupRepository = manager.getRepository(GroupEntity);
      const groupInvitationRepository = manager.getRepository(GroupInvitationEntity);

      const roles = await roleRepository.find({
        where: { is_system: true },
      });

      const roleIds = roles.map(role => role.id);

      const isAdminOrSuperAdmin = roleIds.includes(entity.role_id);
      const isExternalUser = entity.type === UserTypeEnum.EXTRANET;

      if (!isAdminOrSuperAdmin && !isExternalUser) {
        // External user becomes internal regular user
        const systemInvitation = await this.groupInvitationRepository.findOne({
          where: { user_id: entity.id, group: { is_system: true } },
        });

        if (systemInvitation) {
          if (systemInvitation.status !== GroupInvitationStatus.NOT_MEMBER) {
            systemInvitation.status = GroupInvitationStatus.NOT_MEMBER;
            await this.groupInvitationRepository.save(systemInvitation);
          }
        }
      } else if (isAdminOrSuperAdmin && !isExternalUser) {
        // External user becomes admin or super admin
        const systemInvitation = await this.groupInvitationRepository.findOne({
          where: { user_id: entity.id, group: { is_system: true } },
        });

        if (systemInvitation) {
          if (systemInvitation.status !== GroupInvitationStatus.MEMBER) {
            systemInvitation.status = GroupInvitationStatus.MEMBER;
            await this.groupInvitationRepository.save(systemInvitation);
          }
        }
      } else if (isExternalUser && dto?.groups?.length) {
        for (const group_id of dto.groups) {
          const group = await groupRepository.findOne({ where: { id: group_id } });

          if (group) {
            const existingInvitation = await groupInvitationRepository.findOne({
              where: {
                group_id: group_id,
                user_id: entity.id,
              },
            });

            if (existingInvitation) {
              if (existingInvitation.status !== GroupInvitationStatus.MEMBER) {
                existingInvitation.status = GroupInvitationStatus.MEMBER;
                await groupInvitationRepository.save(existingInvitation);
              }
            } else {
              const invitations = groupInvitationRepository.create({
                group_id: group.id,
                user_id: entity.id,
                status: GroupInvitationStatus.MEMBER,
                created_at: new Date(),
                role: GroupInvitationRole.MEMBER,
              });

              await groupInvitationRepository.save(invitations);
            }

            const currentUserInvitations = await groupInvitationRepository.find({
              where: { user_id: entity.id },
            });

            const newGroupsIds = dto.groups;
            const currentGroupIds = currentUserInvitations.map(invitation => invitation.group_id);

            const deletedGroups = currentGroupIds.filter(
              groupId => !newGroupsIds.includes(groupId),
            );

            if (deletedGroups?.length) {
              await groupInvitationRepository.update(
                { user_id: entity.id, group_id: In(deletedGroups) },
                { status: GroupInvitationStatus.NOT_MEMBER },
              );
            }
          }
        }
      }

      const savedUser = await manager.save(entity);

      await this.eventPublisher.publish(
        new UserUpdatedEvent(
          oldUser.id,
          oldUser,
          savedUser,
          this.requestContextService.getUser().id,
        ),
      );

      return savedUser;
    });

    if (user.status === UserStatusEnum.FIRED || user.status === UserStatusEnum.RESTRICTED) {
      const userTokensKey = `auth:user:${user.id}:tokens`;

      await this.redisClient.del(userTokensKey);
    }

    return this.responseWrapper(user);
  }

  async getFullName(
    user: UserEntity | UserResponse,
    mode: 'object' | 'string' = 'string',
  ): Promise<{ firstName: string; lastName: string; middleName: string } | string> {
    const attributes = (await this.entityAttributeService.findAll(
      {
        filters: { key: ['first_name', 'last_name', 'middle_name'] },
        relations: null,
        select: ['id', 'key'],
        skipPagination: true,
      },
      user.company_id,
    )) as { id: number; key: string }[];

    const firstName = user.attributes.find(
      attr => attr.entity_attribute_id === attributes.find(a => a.key === 'first_name')?.id,
    )?.value;

    const lastName = user.attributes.find(
      attr => attr.entity_attribute_id === attributes.find(a => a.key === 'last_name')?.id,
    )?.value;

    const middleName = user.attributes.find(
      attr => attr.entity_attribute_id === attributes.find(a => a.key === 'middle_name')?.id,
    )?.value;

    if (mode === 'string') {
      return `${lastName} ${firstName}` + (middleName ? ` ${middleName}` : '');
    }

    return {
      firstName,
      lastName,
      middleName,
    };
  }

  async getAttributeValue(user: UserEntity | UserResponse, attributeKey: string) {
    if (!user || !attributeKey) return;

    const entityAttribute = (await this.entityAttributeService.findByParam(
      {
        filters: { key: [attributeKey] },
        relations: null,
        select: ['id'],
        skipPagination: true,
      },
      user.company_id,
    )) as { id: number };

    return user.attributes.find(attribute => attribute?.entity_attribute_id === entityAttribute.id)
      ?.value;
  }

  async checkOnline(): Promise<void> {
    const onlineUsers = await this.repository
      .createQueryBuilder('user')
      .select(['user.id'])
      .where('user.is_online = :isOnline', { isOnline: true })
      .getMany();

    const userIdsToUpdate: number[] = [];

    for (const user of onlineUsers) {
      const redisKey = `ws:connections:user:${user.id}:sockets`;
      const redisData = await this.redisClient.sMembers(redisKey);

      if (!redisData?.length) {
        userIdsToUpdate.push(user.id);
      }
    }

    if (userIdsToUpdate.length > 0) {
      const now = new Date();

      await this.repository
        .createQueryBuilder()
        .update(UserEntity)
        .set({
          is_online: false,
          last_online_at: now,
        })
        .where('id IN (:...ids)', { ids: userIdsToUpdate })
        .execute();
    }
  }
}
