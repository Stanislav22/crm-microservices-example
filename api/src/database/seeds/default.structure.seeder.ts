import { Seeder } from 'nestjs-seeder';
import CompanySeeder from './company/company.seeder';
import EntityAttributeGroupsSeeder from './entity-attribute-groups/entity-attribute-groups.seeder';
import EntityAttributesSeeder from './entity-attributes/entity-attributes.seeder';
import PermissionsSeeder from './permissions/permissions.seeder';
import RolesSeeder from './role/roles.seeder';
import TasksSeeder from './tasks/tasks.seeder';
import FocusGroupUsersSeeder from './user/focus-group-users.seeder';
import UsersSeeder from './user/users.seeder';

export default class DefaultStructureSeeder implements Seeder {
  drop(): Promise<any> {
    return Promise.resolve(undefined);
  }

  async seed(): Promise<any> {
    await new CompanySeeder().seed();
    await new RolesSeeder().seed();
    await new PermissionsSeeder().seed();
    // await new RolePermissionsSeeder().seed();
    await new UsersSeeder().seed();
    await new FocusGroupUsersSeeder().seed();
    await new EntityAttributeGroupsSeeder().seed();
    await new EntityAttributesSeeder().seed();
    await new TasksSeeder().seed();

    process.exit();
  }
}
