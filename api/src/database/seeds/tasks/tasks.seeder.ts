import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../../app.module';
import { UserEntity } from '../../../modules/users/entities/user.entity';
import { faker } from '@faker-js/faker';
import { TaskEntity } from '../../../modules/tasks/entities/task.entity';
import { PostgresDataSource } from '../../data-source';

export default class TasksSeeder {

  async seed(): Promise<any> {
    const app = await NestFactory.create(AppModule, { logger: false });

    const users = await PostgresDataSource.getRepository(UserEntity).find();
    const taskRepository = PostgresDataSource.getRepository(TaskEntity)
    let date = new Date();

    let tasks = [];
    for (let i = 0; i < 100; i++) {
      const task = taskRepository.merge(new TaskEntity(), {
        title: `Test Task ${i+1}`,
        description: faker.lorem.lines(),
        priority:faker.number.int({ min: 1, max: 3 }),
        company_id: 1,
        creator_id: this.getRandomUser(users),
        responsible_id: this.getRandomUser(users),
        deadline: new Date(date.setMonth(date.getMonth() + 1)),
        requires_supervision: this.getBoolean(),
        responsible_can_change_deadline: this.getBoolean(),
      })
      tasks.push(task)
    }

    await taskRepository.save(tasks);

    await app.close();
    console.log('Tasks seeded .');
  }

  private getRandomUser(users: UserEntity[]) {
    const randomIndex = Math.floor(Math.random() * users.length);
    return users[randomIndex].id;
  }

  private getBoolean() {
    const num = faker.number.int({min: 1, max: 100})

    return num % 2 === 0;
  }
}