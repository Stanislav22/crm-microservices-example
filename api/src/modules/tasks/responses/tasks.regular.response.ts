import { Expose } from 'class-transformer';


export class TasksRegularResponse {
  @Expose()
  id: number;

  @Expose()
  regular_type: string;

  @Expose()
  regular_value: any;

  @Expose()
  end_regular_type: string;

  @Expose()
  end_regular_value: any;

  @Expose()
  days_from_task_creation: number;
}
