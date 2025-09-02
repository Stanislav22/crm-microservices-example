import { Expose, Type } from 'class-transformer';

import { CommentResponse } from '../../comments/responses/comment.response';
import { CompanyBriefResponse } from '../../company/responses/company.brief.response';
import { FilesListResponse } from '../../files/responses/files-list.response';
import { GroupResponse } from '../../groups/responses/group.response';
import { UserResponse } from '../../users/responses/user.response';

import { TasksChecklistResponse } from './tasks.checklist.response';
import { TasksRegularResponse } from './tasks.regular.response';

export class TasksResponse {
  @Expose()
  id: number;

  @Expose()
  title: string;

  @Expose()
  status: string;

  @Expose()
  description: string;

  @Expose()
  priority: number;

  @Expose()
  requires_supervision: boolean;

  @Expose()
  requires_result_comment: boolean;

  @Expose()
  responsible_can_change_deadline: boolean;

  @Expose()
  parent_id: number;

  @Expose()
  @Type(() => CompanyBriefResponse)
  company: CompanyBriefResponse;

  @Expose()
  @Type(() => GroupResponse)
  group: GroupResponse;

  @Expose()
  @Type(() => UserResponse)
  creator: UserResponse;

  @Expose()
  @Type(() => UserResponse)
  deletion_initiator: UserResponse;

  @Expose()
  @Type(() => UserResponse)
  responsible: UserResponse;

  @Expose()
  @Type(() => TasksChecklistResponse)
  checklists: TasksChecklistResponse[];

  @Expose()
  @Type(() => UserResponse)
  observers: UserResponse[];

  @Expose()
  @Type(() => UserResponse)
  co_performers: UserResponse[];

  @Expose()
  @Type(() => CommentResponse)
  comments: CommentResponse[];

  @Expose()
  @Type(() => FilesListResponse)
  files: FilesListResponse[];

  @Expose()
  deadline: Date;

  @Expose()
  @Type(() => TasksResponse)
  parent: TasksResponse;

  @Expose()
  @Type(() => TasksResponse)
  children: TasksResponse[];

  @Expose()
  created_at: Date;

  @Expose()
  updated_at: Date;

  @Expose()
  deleted_at: Date;

  @Expose()
  completed_at: Date;

  @Expose()
  @Type(() => TasksRegularResponse)
  regular: TasksRegularResponse;
}
