import { IsOptional } from 'class-validator';
import { TaskCreateDto } from './task.create.dto';
import { PartialType } from '@nestjs/mapped-types';

export class TaskUpdateDto extends PartialType(TaskCreateDto) {
  @IsOptional()
  deleted_at: null;
}

export class TaskDeleteDto {
  @IsOptional()
  softDelete: boolean
}