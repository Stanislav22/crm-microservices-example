import { TaskStatus } from 'aws-sdk/clients/tnb';

export interface TaskSearchOptions {
  skip?: number;
  take?: number;
  withDeleted?: boolean;
  company_id?: number;
  status?: TaskStatus;
  parentId?: number;
  creatorId?: number;
  responsibleId?: number;
}