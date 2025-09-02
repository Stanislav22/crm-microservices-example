import { IsEnum, IsNumber, IsOptional } from 'class-validator';

import { TaskEndRegularType } from '../enums/task.end-regular.types.enum';
import { TaskRegularType } from '../enums/task.regular.types.enum';

export class TaskRegularCreateDto {
  @IsOptional()
  id: number;

  @IsEnum(TaskRegularType)
  regular_type: TaskRegularType;

  @IsOptional()
  regular_value: any;

  @IsEnum(TaskEndRegularType)
  end_regular_type: TaskEndRegularType;

  @IsOptional()
  end_regular_value: any;

  @IsNumber()
  task_id: number;

  @IsNumber()
  days_from_task_creation: number;
}
