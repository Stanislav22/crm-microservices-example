import { Expose } from 'class-transformer';

export class CommentUpdatedByResponse {
  @Expose()
  id: number;

  @Expose()
  attributes: {
    entity_attribute_id: number;
    value: unknown;
  }[];
}
