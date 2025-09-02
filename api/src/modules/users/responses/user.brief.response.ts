import { Expose, Type } from 'class-transformer';

import { FilesListBriefResponse } from '../../files/responses/files-list.brief.response';

import { UserAttributeResponse } from './user-attribute.response';

export class UserBriefResponse {
  @Expose()
  id: number;

  @Expose()
  @Type(() => FilesListBriefResponse)
  photo: FilesListBriefResponse;

  @Expose()
  @Type(() => UserAttributeResponse)
  attributes: UserAttributeResponse[];
}
