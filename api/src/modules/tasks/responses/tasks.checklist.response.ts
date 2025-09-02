import { Expose } from 'class-transformer';

export class TasksChecklistResponse {
  @Expose()
  id: number;


  @Expose()
  created_by: number;


  @Expose()
  task_id: number

  @Expose()
  title: string

  @Expose()
  done: boolean

  @Expose()
  options: any

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}