import {
    IsBoolean,
    IsNotEmpty, IsNumber,
    IsOptional, IsString, MaxLength, MinLength,
} from 'class-validator';

export class ChecklistOptionsCreateDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1, {message: 'validation.CHECKLIST_OPTION_TITLE_MIN'})
    @MaxLength(150, {message: 'validation.CHECKLIST_OPTION_TITLE_MAX'})
    title: string

    @IsNotEmpty()
    @IsBoolean()
    done: boolean

    @IsOptional()
    @IsNumber()
    order: number
}