import { IsDate, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { Transform, TransformFnParams } from 'class-transformer';

export class CreateUserEmploymentDto {
  @IsOptional()
  @IsNumber()
  user_id?: number;

  @IsNotEmpty()
  @IsDate()
  @Transform(({ value }: TransformFnParams) => value ? new Date(value): null)
  start_date: Date;

  @IsOptional()
  @IsDate()
  @Transform(({ value }: TransformFnParams) => value ? new Date(value): null)
  end_date: Date;
}
