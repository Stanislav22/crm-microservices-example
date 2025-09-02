import { Transform, TransformFnParams, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Validate,
  ValidateNested,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

import { UserStatusEnum } from '../enums/user-status.enum';
import { UserTypeEnum } from '../enums/user-type.enum';
import { UniqueEmailRule } from '../rules/unique-email.rule';
import { UniquePhoneRule } from '../rules/unique-phone.rule';

import { CreateUserAttributeDto } from './create-user-attribute.dto';
import { CreateUserEmploymentDto } from './create-user-employment.dto';

export class CreateUserDto {
  @IsNumber()
  company_id: number;

  @IsNumber()
  parent_id: number;

  @IsNumber()
  role_id: number;

  @IsEnum(UserTypeEnum)
  type: UserTypeEnum;

  @IsEnum(UserStatusEnum)
  status: UserStatusEnum;

  @IsString()
  @Length(8, 20)
  password: string;

  @IsString()
  @Validate(UniqueEmailRule, { message: i18nValidationMessage('validation.UNIQUE_EMAIL') })
  email: string;

  @IsString()
  @Validate(UniquePhoneRule, { message: i18nValidationMessage('validation.UNIQUE_PHONE') })
  phone: string;

  @IsString()
  phone_country_code: string;

  @IsBoolean()
  is_online: boolean;

  @IsOptional()
  @IsDate()
  @Transform(({ value }: TransformFnParams) => (value ? new Date(value) : null))
  last_online_at?: Date;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateUserAttributeDto)
  attributes: Partial<CreateUserAttributeDto>[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateUserEmploymentDto)
  employments: Partial<CreateUserEmploymentDto>[];

  @IsOptional()
  @IsArray({ message: 'validation.GROUPS_TYPE_ARRAY' })
  @Transform(({ value }: TransformFnParams) => value.map(item => Number(item)))
  groups: number[];
}
