import { Expose, Type } from 'class-transformer';

export class TasksStatisticsData {
  @Expose()
  total: number;

  @Expose()
  pinned: number;

  @Expose()
  completed: number;

  @Expose()
  overdue: number;
}

export class TaskStatisticsResponse {
  @Expose()
  user_id: number;

  @Expose()
  @Type(() => TasksStatisticsData)
  tasks_statistics: TasksStatisticsData;
}
