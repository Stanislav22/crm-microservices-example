import { Injectable } from '@nestjs/common';
import { Command } from 'nestjs-command';
import { DataSource } from 'typeorm';
import { UserEmploymentEntity } from '../modules/users/entities/user-employment.entity';
import { UserStatusEnum } from '../modules/users/enums/user-status.enum';

@Injectable()
export class AddUserEmploymentsCommand {
  constructor(private dataSource: DataSource) {
  }

  // NOTE: FOR LOCAL
  // NOTE: npx nestjs-command users:add-employments

  // NOTE: FOR TEST/PROD
  // NOTE: node dist/cli.js users:add-employments
  @Command({
    command: 'users:add-employments',
    describe: 'Add employments to users without any employment records',
  })
  async addEmploymentsToUsers() {
    console.log('Adding user employments...');

    await this.dataSource.transaction(async (manager) => {
      const userRepository = manager.getRepository('UserEntity');
      const employmentRepository = manager.getRepository('UserEmploymentEntity');

      const usersWithoutEmployments = await userRepository
        .createQueryBuilder('user')
        .leftJoin('user.employments', 'employment')
        .where('employment.id IS NULL')
        .getMany();

      for (const user of usersWithoutEmployments) {
        const employment = new UserEmploymentEntity();
        employment.user_id = user.id;
        employment.start_date = user.created_at;

        if (user.status === UserStatusEnum.FIRED) {
          employment.end_date = new Date();
        }

        if (
          user.status === UserStatusEnum.WORKING ||
          user.status === UserStatusEnum.RESTRICTED
        ) {
          employment.end_date = null;
        }

        await employmentRepository.save(employment);
      }
    });

    console.log('Employments added successfully!');
  }
}