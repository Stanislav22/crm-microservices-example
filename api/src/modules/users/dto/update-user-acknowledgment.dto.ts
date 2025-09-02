import { PartialType } from '@nestjs/mapped-types';
import { CreateUserAcknowledgmentDto } from './create-user-acknowledgment.dto';
import { IsInt } from 'class-validator';

export class UpdateUserAcknowledgmentDto extends PartialType(CreateUserAcknowledgmentDto) {
  @IsInt()
  id: number;
}
