import { Injectable } from '@nestjs/common';
import { IsEmail, IsNotEmpty, Length, IsOptional, Matches, IsObject } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

@Injectable()
export default class PhoneLoginDto {
  @IsNotEmpty()
  phone: string;

  @IsOptional()
  phone_country_code?: string;

  @IsNotEmpty()
  @Length(8, 64)
  password: string;
}
