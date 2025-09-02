import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { Raw } from 'typeorm';

import { TaskEntity } from '../entities/task.entity';
import { TasksChecklistEntity } from '../entities/tasks.checklist.entity';
import { TaskRegularType } from '../enums/task.regular.types.enum';
import { TaskRegularRepository } from '../repositories/task-regular.repository';
import { TaskRepository } from '../repositories/task.repository';

@Injectable()
export class TaskRegularService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly taskRegularRepository: TaskRegularRepository,
  ) {}

  /**
   * Create a regular task
   */
  async createRegularTasks() {
    const date = DateTime.now().startOf('day');
    const weekday = date.toFormat('cccc').toLowerCase();
    const day = date.day;

    const regularsWeek = await this.taskRegularRepository.find({
      where: {
        regular_type: TaskRegularType.WEEK,
        regular_value: Raw(alias => `${alias} @> '["${weekday}"]'`),
        end_regular_value: Raw(alias => `(${alias} IS NULL OR ${alias} > :date)`, { date }),
      },
      relations: ['task'],
    });

    const regularsMonth = await this.taskRegularRepository.find({
      where: {
        regular_type: TaskRegularType.MONTH,
        regular_value: Raw(alias => `${alias} @> '["${day}"]'`),
        end_regular_value: Raw(alias => `(${alias} IS NULL OR ${alias} > :date)`, { date }),
      },
      relations: ['task'],
    });

    const regularsDay = await this.taskRegularRepository.find({
      where: {
        regular_type: TaskRegularType.DAY,
      },
      relations: ['task'],
    });

    const regularsDayFilter = regularsDay.filter(regular => {
      return regular.regular_value.some(value => {
        const regularDate = DateTime.fromISO(value).startOf('day');

        return date.equals(regularDate);
      });
    });

    const combinedRegulars = regularsWeek.concat(regularsMonth, regularsDayFilter);

    for (const regular of combinedRegulars) {
      try {
        const task = this.taskRepository.create(
          this.createTaskData(regular.task, regular.days_from_task_creation),
        );

        await this.taskRepository.save(task);
      } catch (error) {
        console.error(error);
      }
    }
  }

  private createTaskData(task: TaskEntity, days_from_task_creation: number): TaskEntity {
    const today = DateTime.now();
    const deadline = today.plus({ days: days_from_task_creation }).toJSDate();

    const checklists = task.checklists.map(checklist => {
      return {
        done: checklist.done,
        title: checklist.title,
        options: checklist.options.map((option, index) => {
          return {
            done: option.done,
            title: option.title,
            order: index + 1,
          };
        }),
      };
    }) as TasksChecklistEntity[];

    return {
      parent_id: task.parent_id,
      creator_id: task.creator_id,
      responsible_id: task.responsible_id,
      company_id: task.company_id,
      group_id: task.group_id,
      deletion_initiator_id: task.deletion_initiator_id,
      status: task.status,
      requires_supervision: task.requires_supervision,
      responsible_can_change_deadline: task.responsible_can_change_deadline,
      title: task.title,
      description: task.description,
      priority: task.priority,
      co_performers: task.co_performers,
      observers: task.observers,
      checklists: checklists,
      deadline: deadline,
    } as TaskEntity;
  }
}
