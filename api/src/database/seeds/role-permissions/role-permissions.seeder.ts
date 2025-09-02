import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../../app.module';
import { RoleEntity } from '../../../modules/roles/entities/role.entity';
import { PermissionEntity } from '../../../modules/permissions/entities/permission.entity';

export default class RolePermissionsSeeder {
  async seed(): Promise<any> {
    // const app = await NestFactory.create(AppModule, { logger: false });

    // const rolePermissions = [
    //   {
    //     role: 'super_admin',
    //     permissions: [
    //       'settings.generalAccess',
    //       'settings.managerRightsAccess',
    //       'settings.permissionsAccess',
    //       'settings.entityAttributesAccess',
    //       'users.listAccess',
    //       'users.export',
    //       'users.access',
    //       'users.edit',
    //       'users.create',
    //       'users.delete',
    //       'users.profileAccess',
    //       'users.profileLimitedAccess',
    //       'companies.access',
    //       'companies.edit',
    //       'tasks.access',
    //       'tasks.cart',
    //       'tasks.adminDelete',
    //       'tasks.commentsEdit',
    //       'groups.access',
    //       'groups.listAccess',
    //       'groups.closedAccess',
    //       'groups.hidedAccess',
    //       'groups.create',
    //       'groups.edit',
    //       'groups.editUsers',
    //       'groups.archive',
    //       'groups.delete',
    //       'groups.accessTask',
    //       'groups.createTask',
    //       'groups.editTask',
    //       'groups.deleteTask',
    //       'groups.editKanban',
    //     ]
    //   },
    //   {
    //     role: 'admin',
    //     permissions: [
    //       'settings.managerRightsAccess',
    //       'users.listAccess',
    //       'users.export',
    //       'users.access',
    //       'users.edit',
    //       'users.create',
    //       'users.delete',
    //       'users.profileAccess',
    //       'users.profileLimitedAccess',
    //       'companies.access',
    //       'companies.edit',
    //       'groups.access',
    //       'groups.listAccess',
    //       'groups.closedAccess',
    //       'groups.hidedAccess',
    //       'groups.create',
    //       'groups.edit',
    //       'groups.editUsers',
    //       'groups.archive',
    //       'groups.delete',
    //       'groups.accessTask',
    //       'groups.createTask',
    //     ]
    //   },
    //   {
    //     role: 'user',
    //     permissions: [
    //       'users.listAccess',
    //       'companies.access',
    //       'users.profileAccess',
    //       'groups.access',
    //       'groups.listAccess',
    //       'groups.create',
    //     ]
    //   },
    // ];

    // for (const roleData of rolePermissions) {
    //   const role = await RoleEntity.findOne({ where: { key: roleData.role }, relations: ['permissions'] });

    //   if (role) {
    //     for (const permissionName of roleData.permissions) {
    //       let permission = await PermissionEntity.findOne({ where: { name: permissionName } });

    //       if (!permission) {
    //         // Create and save new permission if it doesn't exist
    //         permission = new PermissionEntity();
    //         permission.name = permissionName;
    //         await permission.save();
    //       }

    //       // Check if permission is already assigned to role
    //       if (!role.permissions.some(p => p.id === permission.id)) {
    //         role.permissions.push(permission);
    //         await role.save();
    //       }
    //     }
    //   }
    // }

    // await app.close();
    console.log('Role permissions successfully seeded .');
  }
}
