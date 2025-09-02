import { Expose, Transform, Type } from 'class-transformer';

import { GroupBriefResponse } from '../../groups/responses/group.brief.response';
import { UserBriefResponse } from '../../users/responses/user.brief.response';

export class TasksListResponse {
  @Expose()
  id: number;

  @Expose()
  title: string;

  @Expose()
  status: string;

  @Expose()
  priority: number;

  @Expose()
  parent_id: number;

  @Expose()
  @Type(() => GroupBriefResponse)
  group: GroupBriefResponse;

  @Expose()
  @Type(() => UserBriefResponse)
  creator: UserBriefResponse;

  @Expose()
  @Type(() => UserBriefResponse)
  responsible: UserBriefResponse;

  @Expose()
  deadline: Date;

  @Expose()
  @Type(() => TasksListResponse)
  @Transform(({ obj }) => {
    return obj.children?.length > 0 ? obj.children : [];
  })
  children: TasksListResponse[];

  @Expose()
  subtasks_count: number;

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;
}
