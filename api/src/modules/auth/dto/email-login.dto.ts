import { Injectable } from '@nestjs/common';
import { IsEmail, IsNotEmpty, Length, IsOptional, Matches } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

@Injectable()
export default class EmailLoginDto {
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  @Length(8, 64)
  password: string;
}
