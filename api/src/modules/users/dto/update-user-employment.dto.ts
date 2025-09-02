import { PartialType } from '@nestjs/mapped-types';
import { IsInt, IsOptional } from 'class-validator';
import { CreateUserEmploymentDto } from './create-user-employment.dto';

export class UpdateUserEmploymentDto extends PartialType(CreateUserEmploymentDto) {
  @IsInt()
  @IsOptional()
  id?: number;
}
