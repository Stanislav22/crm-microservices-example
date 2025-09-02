import { Transform, TransformFnParams, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinDate,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import { sanitizeHtmlInput } from '../../../common/validation/SanitizeHTML';
import { TaskStatus } from '../enums/task.status.enum';
import { TaskRegularCreateDto } from './task-regular.create.dto';

import { ChecklistCreateDto } from './checklist.create.dto';

export class TaskCreateDto {
  @MinLength(2, { message: 'validation.TASK_TITLE_MIN' })
  @MaxLength(150, { message: 'validation.TASK_TITLE_MAX' })
  @IsNotEmpty({ message: 'validation.TASK_TITLE_MIN' })
  title: string;

  /*
   * We are using text editor . It puts text into tag . That is why @MinLength 10
   * */

  @IsOptional()
  @IsString()
  @MaxLength(4200, { message: 'validation.TASK_DESCRIPTION_MAX' })
  @Transform(({ value }: TransformFnParams) => sanitizeHtmlInput(value))
  description: string;

  @IsOptional()
  @IsDate()
  @Transform(({ value }: TransformFnParams) => new Date(value))
  @ValidateIf(o => !o.parent_id)
  @MinDate(new Date(), { message: 'validation.MIN_DATE_CURRENT_DATE' })
  deadline: Date;

  @IsOptional()
  @IsEnum(TaskStatus)
  status: TaskStatus;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  requires_supervision: boolean;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  requires_result_comment: boolean;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  responsible_can_change_deadline: boolean;

  @Transform(({ value }: TransformFnParams) => Number(value))
  @IsNotEmpty({ message: 'validation.TASK_PRIORITY_MIN' })
  @Min(1, { message: 'validation.TASK_PRIORITY_MIN' })
  @Max(3, { message: 'validation.TASK_PRIORITY_MAX' })
  priority: number;

  @IsInt({ message: 'validation.CREATOR_EMPTY' })
  @IsNotEmpty({ message: 'validation.CREATOR_EMPTY' })
  @Transform(({ value }: TransformFnParams) => (value !== null ? Number(value) : null))
  creator_id: number;

  @IsOptional()
  parent_id: number;

  @IsOptional()
  @IsInt({ message: 'validation.RESPONSIBLE_EMPTY' })
  responsible_id: number;

  @IsOptional()
  @IsInt({ message: 'validation.GROUP_EMPTY' })
  group_id: number;

  @IsOptional()
  @IsArray({ message: 'validation.OBSERVERS_TYPE_ARRAY' })
  @Transform(({ value }: TransformFnParams) => {
    return Array.from(new Set(value.map((item: any) => Number(item)))).filter(
      (item: any) => !isNaN(item),
    );
  })
  observers: number[];

  @IsOptional()
  @IsArray({ message: 'validation.CO_PERFORMERS_TYPE_ARRAY' })
  @Transform(({ value }: TransformFnParams) => {
    return Array.from(new Set(value.map((item: any) => Number(item)))).filter(
      (item: any) => !isNaN(item),
    );
  })
  co_performers: number[];

  @IsOptional()
  @IsArray({ message: 'validation.CHECKLIST_TYPE_ARRAY' })
  @ValidateNested({ each: true })
  @Type(() => ChecklistCreateDto)
  checklists?: ChecklistCreateDto[];

  @IsOptional()
  @Type(() => TaskRegularCreateDto)
  regular: TaskRegularCreateDto;
}
