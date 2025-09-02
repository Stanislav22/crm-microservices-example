import { IsNumber, IsOptional } from 'class-validator';
export class CreateUserAttributeDto {
  @IsNumber()
  @IsOptional()
  user_id?: number;

  @IsNumber()
  entity_attribute_id: number;

  @IsOptional()
  value: string | number | object;

  @IsOptional()
  options: any;
}
