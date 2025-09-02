import { IsEnum, IsNotEmpty } from 'class-validator';
import { AcknowledgmentsEnum } from '../enums/acknowledgments.enum';

export class CreateUserAcknowledgmentDto {
  @IsNotEmpty()
  receiver_id: number;

  @IsNotEmpty()
  sender_id: number;

  @IsNotEmpty()
  @IsEnum(AcknowledgmentsEnum)
  acknowledgment: AcknowledgmentsEnum;
}
