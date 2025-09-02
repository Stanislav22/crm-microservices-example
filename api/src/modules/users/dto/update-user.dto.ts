import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto';
import { ArrayMinSize, ArrayNotEmpty, IsArray, IsInt, IsOptional, ValidateNested } from 'class-validator';
import { Transform, TransformFnParams, Type } from 'class-transformer';
import { UpdateUserAttributeDto } from './update-user-attribute.dto';
import { UpdateUserEmploymentDto } from './update-user-employment.dto';
import { CreateUserEmploymentDto } from './create-user-employment.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsInt()
  id: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateUserAttributeDto)
  attributes: Partial<UpdateUserAttributeDto>[];

  @IsOptional()
  @IsArray()
  @Transform(({ value }: TransformFnParams) => value.map(item => Number(item)))
  subordinates: number[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateUserEmploymentDto)
  employments: Partial<UpdateUserEmploymentDto>[];
}