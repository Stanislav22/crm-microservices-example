import { Expose, Transform, Type } from 'class-transformer';
import { TaskEntity } from '../entities/task.entity';
import { dateTimeFormat } from '../../../helpers/date.transform';
import { TasksChecklistOptionsBriefResponse } from './tasks.checklist.options.brief.response';


export class TasksChecklistBriefResponse {
  @Expose()
  id: number;

  @Expose()
  @Type(() => TaskEntity)
  task_id: number

  @Expose()
  title: string

  @Expose()
  done: boolean

  @Expose()
  @Type(() => TasksChecklistOptionsBriefResponse)
  options: TasksChecklistOptionsBriefResponse[]

  @Expose()
  created_at: Date;
}