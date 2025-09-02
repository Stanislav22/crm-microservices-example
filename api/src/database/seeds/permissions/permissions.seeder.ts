import { NestFactory } from '@nestjs/core';

import { AppModule } from '../../../app.module';
import { PermissionEntity } from '../../../modules/permissions/entities/permission.entity';
import {
  PermissionSettingsEnum,
  PermissionCompanyEnum,
  PermissionTaskEnum,
  PermissionUserTaskEnum,
  PermissionAllTasksEnum,
  PermissionGroupEnum,
  PermissionSubgroupEnum,
  PermissionGroupsEnum,
  PermissionAdditionalEnum,
} from '../../../modules/permissions/enums/permission.enum';
import { PostgresDataSource } from '../../data-source';

const userTaskDefaultPermissions = {
  [PermissionUserTaskEnum.EDIT_TASK]: [PermissionAdditionalEnum.CREATOR],
  [PermissionUserTaskEnum.CHANGE_CREATOR]: [PermissionAdditionalEnum.CREATOR],
  [PermissionUserTaskEnum.CHANGE_RESPONSIBLE]: [PermissionAdditionalEnum.CREATOR],
  [PermissionUserTaskEnum.ADD_OBSERVERS]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
    PermissionAdditionalEnum.CO_PERFORMER,
    PermissionAdditionalEnum.OBSERVER,
  ],
  [PermissionUserTaskEnum.REMOVE_OBSERVERS]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
    PermissionAdditionalEnum.CO_PERFORMER,
    PermissionAdditionalEnum.OBSERVER,
  ],
  [PermissionUserTaskEnum.ADD_CO_PERFORMERS]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
    PermissionAdditionalEnum.CO_PERFORMER,
  ],
  [PermissionUserTaskEnum.REMOVE_CO_PERFORMERS]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
    PermissionAdditionalEnum.CO_PERFORMER,
  ],
  [PermissionUserTaskEnum.CHANGE_DEADLINE]: [PermissionAdditionalEnum.CREATOR],
  [PermissionUserTaskEnum.CHANGE_PRIORITY]: [PermissionAdditionalEnum.CREATOR],
  [PermissionUserTaskEnum.ADD_CHECKLIST]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
    PermissionAdditionalEnum.CO_PERFORMER,
    PermissionAdditionalEnum.OBSERVER,
  ],
  [PermissionUserTaskEnum.EDIT_ALL_CHECKLISTS]: [PermissionAdditionalEnum.CREATOR],
  [PermissionUserTaskEnum.DELETE_ALL_CHECKLISTS]: [PermissionAdditionalEnum.CREATOR],
  [PermissionUserTaskEnum.ADD_COMMENTS]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
    PermissionAdditionalEnum.CO_PERFORMER,
    PermissionAdditionalEnum.OBSERVER,
  ],
  [PermissionUserTaskEnum.PIN_UNPIN_FINAL_COMMENT]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
    PermissionAdditionalEnum.CO_PERFORMER,
  ],
  [PermissionUserTaskEnum.PIN_UNPIN_COMMENT_FOR_ALL]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
  ],
  [PermissionUserTaskEnum.ADD_SUBTASK]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
  ],
  [PermissionUserTaskEnum.SUBMIT_RESULT]: [PermissionAdditionalEnum.RESPONSIBLE],
  [PermissionUserTaskEnum.COMPLETE_TASK]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
  ],
  [PermissionUserTaskEnum.VERIFY_RESULT]: [PermissionAdditionalEnum.CREATOR],
  [PermissionUserTaskEnum.RETURN_TO_WORK]: [
    PermissionAdditionalEnum.CREATOR,
    PermissionAdditionalEnum.RESPONSIBLE,
  ],
  [PermissionUserTaskEnum.DELETE_TASK]: [PermissionAdditionalEnum.CREATOR],
};

export default class PermissionsSeeder {
  async seed(): Promise<any> {
    const app = await NestFactory.create(AppModule, { logger: false });
    const permissionRepository = PostgresDataSource.getRepository(PermissionEntity);

    const permissionsData = [
      {
        group: PermissionGroupsEnum.SETTINGS,
        permissions: Object.values(PermissionSettingsEnum).map(permission => ({
          name: permission,
          subgroup: null,
          additional: null,
        })),
      },
      {
        group: PermissionGroupsEnum.ORGANIZATION,
        permissions: Object.values(PermissionCompanyEnum).map(permission => ({
          name: permission,
          subgroup: null,
          additional: null,
        })),
      },
      {
        group: PermissionGroupsEnum.TASKS,
        permissions: [
          ...Object.values(PermissionTaskEnum).map(permission => ({
            name: permission,
            subgroup: null,
            additional: null,
          })),
          ...Object.entries(userTaskDefaultPermissions).map(([permission, additional]) => ({
            name: permission,
            subgroup: PermissionSubgroupEnum.USER_TASK,
            additional,
          })),
          ...Object.values(PermissionAllTasksEnum).map(permission => ({
            name: permission,
            subgroup: PermissionSubgroupEnum.ALL_TASK,
            additional: null,
          })),
        ],
      },
      {
        group: PermissionGroupsEnum.GROUPS,
        permissions: Object.values(PermissionGroupEnum).map(permission => ({
          name: permission,
          subgroup: null,
          additional: null,
        })),
      },
    ];

    for (const { group, permissions } of permissionsData) {
      for (const permission of permissions) {
        const existingPermission = await permissionRepository.findOne({
          where: {
            name: permission.name,
            group: group,
            subgroup: permission.subgroup,
          },
        });

        if (!existingPermission) {
          const newPermission = new PermissionEntity();

          newPermission.name = permission.name;
          newPermission.group = group;
          newPermission.subgroup = permission.subgroup;
          newPermission.additional = permission.additional;

          await permissionRepository.save(newPermission);
        }
      }
    }

    await app.close();

    console.log('Permissions successfully seeded.');
  }
}
