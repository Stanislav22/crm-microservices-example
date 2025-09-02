import { Exclude, Expose, Type } from 'class-transformer';
import { EntityAttributeResponse } from '../../entity-attributes/responses/entity-attribute.response';

export class UserAttributeResponse {
  @Expose()
  entity_attribute_id: number;

  @Expose()
  @Type(() => EntityAttributeResponse)
  entity_attribute: EntityAttributeResponse;

  @Expose()
  value: any;
}