import { NestFactory } from '@nestjs/core';
import { In } from 'typeorm';

import { AppModule } from '../../../app.module';
import { GroupInvitationEntity } from '../../../modules/groups/entity/group-invitation.entity';
import { GroupEntity } from '../../../modules/groups/entity/group.entity';
import { GroupInvitationRole } from '../../../modules/groups/enums/group-invitation.role.enum';
import { GroupInvitationStatus } from '../../../modules/groups/enums/group-invitation.status.enum';
import { GroupConfidentialityEnum } from '../../../modules/groups/enums/group.confidentiality.enum';
import { GroupTypesEnum } from '../../../modules/groups/enums/group.types.enum';
import { GroupViewTypeEnum } from '../../../modules/groups/enums/group.view.type.enum';
import { RoleEntity } from '../../../modules/roles/entities/role.entity';
import { UserEntity } from '../../../modules/users/entities/user.entity';
import { PostgresDataSource } from '../../data-source';

export default class GroupsSeeder {
  async seed(): Promise<any> {
    const app = await NestFactory.create(AppModule, { logger: false });

    const groupRepository = PostgresDataSource.getRepository(GroupEntity);
    const userRepository = PostgresDataSource.getRepository(UserEntity);
    const groupInvitationRepository = PostgresDataSource.getRepository(GroupInvitationEntity);
    const roleRepository = PostgresDataSource.getRepository(RoleEntity);

    const group = {
      company_id: 1,
      title: 'Група очікування',
      description: 'Група очікування зовнішніх працівників',
      type: GroupTypesEnum.GROUP,
      confidentiality: GroupConfidentialityEnum.CLOSED,
      view_type: GroupViewTypeEnum.EXTERNAL,
      is_system: true,
    };

    let existingGroup = await groupRepository.findOne({
      where: {
        is_system: true,
      },
    });

    if (!existingGroup) {
      existingGroup = groupRepository.create(group);
      await groupRepository.save(existingGroup);
    }

    const rolesToAdd = ['Суперадміністратор', 'Адміністратор'];
    const roles = await roleRepository.find({
      where: { name: In(rolesToAdd) },
    });

    const roleIds = roles.map(role => role.id);

    const users = await userRepository.find({
      where: { role: In(roleIds) },
    });

    if (users.length > 0) {
      for (const user of users) {
        const existingInvitation = await groupInvitationRepository.findOne({
          where: {
            group_id: existingGroup.id,
            user_id: user.id,
          },
        });

        if (!existingInvitation) {
          const invitations = users.map(user => ({
            group_id: existingGroup.id,
            user_id: user.id,
            status: GroupInvitationStatus.MEMBER,
            created_at: new Date(),
            role: GroupInvitationRole.MEMBER,
          }));

          await groupInvitationRepository.insert(invitations);
        }
      }

      await app.close();
      console.log('System group seeded .');
    }
  }
}
