import { faker } from '@faker-js/faker';
import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcrypt';

import { AppModule } from '../../../app.module';
import { RoleEntity } from '../../../modules/roles/entities/role.entity';
import { UserEntity } from '../../../modules/users/entities/user.entity';
import { UserStatusEnum } from '../../../modules/users/enums/user-status.enum';
import { UserTypeEnum } from '../../../modules/users/enums/user-type.enum';
import { PostgresDataSource } from '../../data-source';

export default class UsersSeeder {
  async seed(): Promise<any> {
    const app = await NestFactory.create(AppModule, { logger: false });

    const userRepository = PostgresDataSource.getRepository(UserEntity);
    const roleRepository = PostgresDataSource.getRepository(RoleEntity);

    const roles = await roleRepository.find();

    let superUser = await userRepository.findOne({
      where: { email: 'super.admin@gmail.com' },
    });

    if (!superUser) {
      superUser = userRepository.create({
        company_id: 1,
        email: 'super.admin@gmail.com',
        password: await bcrypt.hash('123123123', 10),
        phone: faker.phone.number('38050#######'),
        phone_country_code: 'ua',
        role_id: (roles.find(role => role.is_system)?.id as number) ?? 1,
        status: UserStatusEnum.WORKING,
        type: UserTypeEnum.INTRANET,
        attributes: [
          {
            entity_attribute_id: 1,
            value: 'SUPER',
          },
          {
            entity_attribute_id: 2,
            value: 'SUPER',
          },
          {
            entity_attribute_id: 3,
            value: 'SUPER',
          },
          {
            entity_attribute_id: 6,
            value: 19,
          },
          {
            entity_attribute_id: 7,
            value: 'extra.person.super@gmail.com',
          },
          {
            entity_attribute_id: 8,
            value: {
              number: faker.phone.number('38050#######'),
              country_code: 'ua',
            },
          },
          {
            entity_attribute_id: 9,
            value: 'Business owner',
          },
        ],
      });
      await userRepository.save(superUser);
    }

    // for (let i = 0; i < 30; i++) {
    //   const email = `person${i + 1}@gmail.com`;
    //
    //   const existingUser = await UserEntity.findOne({
    //     where: { email }
    //   });
    //
    //   if (!existingUser) {
    //     const user = await UserEntity.create({
    //       parent_id: Number(superUser.id),
    //       company_id: 1,
    //       password: await bcrypt.hash('123123123', 10),
    //       phone: faker.phone.number('38050#######'),
    //       phone_country_code: 'ua',
    //       email: email,
    //       role_id: roles[Math.floor(Math.random() * roles.length)]['id'] as number,
    //       status: this.getRandomStatus(),
    //       type: this.getRandomType(),
    //       attributes: [
    //         {
    //           entity_attribute_id: 1,
    //           value: faker.person.lastName(),
    //         },
    //         {
    //           entity_attribute_id: 2,
    //           value: faker.person.firstName(),
    //         },
    //         {
    //           entity_attribute_id: 3,
    //           value: 'surname',
    //         },
    //         {
    //           entity_attribute_id: 6,
    //           value: 19,
    //         },
    //         {
    //           entity_attribute_id: 7,
    //           value: `extra.person${i+1}@gmail.com`,
    //         },
    //         {
    //           entity_attribute_id: 8,
    //           value: {
    //             number: faker.phone.number('38050#######'),
    //             country_code: 'ua'
    //           },
    //         },
    //         {
    //           entity_attribute_id: 9,
    //           value: faker.person.jobTitle(),
    //         }
    //       ]
    //     }).save();
    //     console.log(`Created user: ${email}`);
    //   } else {
    //     console.log(`User ${email} already exists`);
    //   }
    // }

    await app.close();
    console.log('Users seeded .');
  }

  getRandomStatus(): UserStatusEnum {
    const statuses = Object.values(UserStatusEnum);
    const randomIndex = Math.floor(Math.random() * statuses.length);

    return statuses[randomIndex];
  }

  getRandomType(): UserTypeEnum {
    const types = Object.values(UserTypeEnum);
    const randomIndex = Math.floor(Math.random() * types.length);

    return types[randomIndex];
  }
}
