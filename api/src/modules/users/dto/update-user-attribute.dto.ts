import { PartialType } from '@nestjs/swagger';
import { IsInt, IsOptional } from 'class-validator';
import { CreateUserAttributeDto } from './create-user-attribute.dto';

export class UpdateUserAttributeDto extends PartialType(CreateUserAttributeDto) {
  @IsInt()
  @IsOptional()
  id: number;
}