import {
    ArrayMinSize,
    ArrayNotEmpty,
    IsArray,
    IsBoolean,
    IsDefined,
    IsNotEmpty,
    IsOptional, IsString, MaxLength, MinLength, ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ChecklistOptionsCreateDto } from './checklist.options.create.dto';

export class ChecklistCreateDto{
    @IsOptional()
    id: number;

    @IsOptional()
    task_id: number;

    @IsNotEmpty()
    @IsString()
    @MinLength(1, {message: 'validation.CHECKLIST_TITLE_MIN'})
    @MaxLength(150, {message: 'validation.CHECKLIST_TITLE_MAX'})
    title: string;

    @IsNotEmpty()
    @IsBoolean()
    done: boolean;

    @IsArray()
    @ArrayNotEmpty({ message: 'validation.CHECKLIST_OPTIONS_REQUIRED' })
    @ArrayMinSize(1, { message: 'validation.CHECKLIST_OPTIONS_MIN_SIZE' })
    @ValidateNested({ each: true })
    @Type(() => ChecklistOptionsCreateDto)
    options: ChecklistOptionsCreateDto[];

    @IsOptional()
    created_by: number;
}