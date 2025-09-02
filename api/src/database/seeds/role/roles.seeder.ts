import { NestFactory } from '@nestjs/core';
import { In, DataSource } from 'typeorm';

import { AppModule } from '../../../app.module';
import { PermissionEntity } from '../../../modules/permissions/entities/permission.entity';
import {
  PermissionCompanyEnum,
  PermissionTaskEnum,
  PermissionUserTaskEnum,
  PermissionGroupEnum,
} from '../../../modules/permissions/enums/permission.enum';
import { RoleEntity } from '../../../modules/roles/entities/role.entity';
import { UserEntity } from '../../../modules/users/entities/user.entity';

export default class RolesSeeder {
  async seed(): Promise<any> {
    try {
      const app = await NestFactory.create(AppModule, { logger: false });
      const dataSource = app.get(DataSource);

      await dataSource.transaction(async transactionalEntityManager => {
        const existingRoles = await transactionalEntityManager.find(RoleEntity);

        const roleNameToOldId = new Map(existingRoles.map(role => [role.name, role.id]));

        const roles = [
          {
            name: 'Суперадміністратор',
            company_id: 1,
            is_system: true,
            permissions: [],
          },
          {
            name: 'Адміністратор',
            company_id: 1,
            permissions: [],
          },
          {
            name: 'Користувач',
            company_id: 1,
            permissions: [
              PermissionCompanyEnum.VIEW_ALL_EMPLOYEES,
              PermissionCompanyEnum.VIEW_EMPLOYEE_PROFILE,
              PermissionCompanyEnum.VIEW_COMPANY_STRUCTURE,
              PermissionTaskEnum.CREATE_TASK,
              PermissionTaskEnum.KANBAN_BOARD,
              ...Object.values(PermissionUserTaskEnum),
              PermissionGroupEnum.ACCESS_GROUP_MODULE,
              PermissionGroupEnum.CREATE_GROUP,
            ],
          },
          {
            name: 'Зовнішній працівник',
            company_id: 1,
            permissions: [
              PermissionTaskEnum.KANBAN_BOARD,
              ...Object.values(PermissionUserTaskEnum),
              PermissionGroupEnum.ACCESS_GROUP_MODULE,
            ],
          },
        ];

        const allPermissions = await transactionalEntityManager.find(PermissionEntity);

        const allPermissionNames = allPermissions.map(p => p.name);

        roles[1].permissions = allPermissionNames;

        const roleNameToNewId = new Map();

        for (const roleData of roles) {
          const { name, permissions, ...roleProps } = roleData;
          const newRole = new RoleEntity();

          Object.assign(newRole, roleProps);
          newRole.name = name;

          const permissionEntities = await transactionalEntityManager.find(PermissionEntity, {
            where: { name: In(permissions) },
          });

          newRole.permissions = permissionEntities;
          const savedRole = await transactionalEntityManager.save(RoleEntity, newRole);

          roleNameToNewId.set(name, savedRole.id);
        }

        for (const [roleName, oldRoleId] of roleNameToOldId.entries()) {
          const newRoleId = roleNameToNewId.get(roleName);

          if (newRoleId) {
            await transactionalEntityManager
              .createQueryBuilder()
              .update(UserEntity)
              .set({ role_id: newRoleId })
              .where('role_id = :oldRoleId', {
                oldRoleId,
              })
              .execute();
          }
        }

        await transactionalEntityManager.delete(RoleEntity, {
          id: In([...roleNameToOldId.values()]),
        });
      });

      await app.close();
      console.log('Roles successfully seeded and user roles migrated.');
    } catch (error) {
      console.error('Error in roles seeder:', error);
      throw error;
    }
  }
}
