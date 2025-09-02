import { Expose, Transform, Type } from 'class-transformer';
import { TaskEntity } from '../entities/task.entity';
import { dateTimeFormat } from '../../../helpers/date.transform';


export class TasksFilesBriefResponse {
  @Expose()
  id: number | string

  @Expose()
  file_url: string

  @Expose()
  type: string

  @Expose()
  name: string;

  @Expose()
  size: string;

  @Expose()
  mimetype: string

  @Expose()
  @Type(() => TaskEntity)
  task_id: number;

  @Expose()
  created_at: Date;
}