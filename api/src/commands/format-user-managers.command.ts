import { Injectable } from '@nestjs/common';
import { Command } from 'nestjs-command';
import { DataSource, Repository } from 'typeorm';

import { DepartmentEntity } from '../modules/departments/entities/department.entity';
import { EntityAttributeEntity } from '../modules/entity-attributes/entity/entity-attribute.entity';
import { UserEntity } from '../modules/users/entities/user.entity';

@Injectable()
export class FormatUserManagersCommand {
  constructor(private readonly dataSource: DataSource) {}

  // NOTE: FOR LOCAL
  // NOTE: npx nestjs-command users:format-managers

  // NOTE: FOR TEST/PROD
  // NOTE: node dist/cli.js users:format-managers
  @Command({
    command: 'users:format-managers',
    describe: 'Assign head_id of departments to users based on their attributes',
  })
  async addManagersToUsers() {
    console.log('Formatting user managers...');

    await this.dataSource.transaction(async manager => {
      const userRepository: Repository<UserEntity> = manager.getRepository('UserEntity');
      const departmentRepository: Repository<DepartmentEntity> =
        manager.getRepository('DepartmentEntity');
      const entityAttributeRepository: Repository<EntityAttributeEntity> =
        manager.getRepository('EntityAttributeEntity');

      const departmentEntityAttribute = await entityAttributeRepository.findOne({
        where: {
          key: 'department',
        },
      });
      const managerEntityAttribute = await entityAttributeRepository.findOne({
        where: {
          key: 'manager',
        },
      });

      const usersWithDepartments = await userRepository
        .createQueryBuilder('user')
        .where(
          `EXISTS (
            SELECT 1
            FROM jsonb_array_elements(user.attributes) attr
            WHERE (attr->>'entity_attribute_id')::int = :departmentEntityAttributeId
          )`,
        )
        .setParameter('departmentEntityAttributeId', departmentEntityAttribute.id)
        .getMany();

      for (const user of usersWithDepartments) {
        const departmentAttributes = user.attributes.find(
          attr => attr.entity_attribute_id === departmentEntityAttribute.id,
        )?.value;

        if (!Array.isArray(departmentAttributes)) continue;

        const headIds: { entity_id: number; entity_type: string }[] = [];

        for (const { entity_id: departmentId } of departmentAttributes) {
          const headId = await this.findDepartmentHead(departmentId, departmentRepository);

          if (headId && headId !== user.id) {
            headIds.push({ entity_id: headId, entity_type: 'UserEntity' });
          }
        }

        const existingAttribute = user.attributes.find(
          attr => attr.entity_attribute_id === managerEntityAttribute.id,
        );

        if (existingAttribute) {
          const existingEntityIds = new Set(
            (existingAttribute.value || []).map(item => item.entity_id),
          );

          const newHeadIds = headIds.filter(({ entity_id }) => !existingEntityIds.has(entity_id));

          existingAttribute.value = [...existingAttribute.value, ...newHeadIds];
        } else {
          user.attributes.push({
            entity_attribute_id: managerEntityAttribute.id,
            value: headIds,
          });
        }

        await userRepository.save(user);
      }
    });

    console.log('User managers formatted successfully!');
  }

  private async findDepartmentHead(
    departmentId: number,
    departmentRepository: Repository<DepartmentEntity>,
  ): Promise<number | null> {
    const department = await departmentRepository.findOne({
      where: { id: departmentId },
      relations: ['parent'],
    });

    if (!department) {
      return null;
    }

    if (department.head_id) {
      return department.head_id;
    }

    if (department.parent) {
      return this.findDepartmentHead(department.parent.id, departmentRepository);
    }

    return null;
  }
}
