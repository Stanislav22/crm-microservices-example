import { Exclude, Expose, Transform, Type } from 'class-transformer';

import { CompanyBriefResponse } from '../../company/responses/company.brief.response';
import { ComplexFilterResponse } from '../../complex-filters/responses/complex-filter.response';
import { DepartmentResponse } from '../../departments/responses/department.response';
import { FilesListResponse } from '../../files/responses/files-list.response';
import { GroupInvitationListResponse } from '../../groups/responses/group-invitation.list.response';
import { RoleResponse } from '../../roles/responses/role.response';
import { TableSettingResponse } from '../../table-settings/responses/table-setting.response';
import { UserStatusEnum } from '../enums/user-status.enum';
import { UserTypeEnum } from '../enums/user-type.enum';

import { UserAcknowledgmentResponse } from './user-acknowledgment.response';
import { UserAttributeResponse } from './user-attribute.response';
import { UserEmploymentResponse } from './user-employment.response';

export class UserResponse {
  @Expose()
  id: number;

  @Expose()
  @Type(() => FilesListResponse)
  photo: FilesListResponse;

  @Expose()
  parent_id: number;

  @Expose()
  @Type(() => UserResponse)
  parent: UserResponse;

  @Expose()
  company_id: number;

  @Expose()
  @Type(() => CompanyBriefResponse)
  company: CompanyBriefResponse;

  @Expose()
  role_id: number;

  @Expose()
  @Type(() => RoleResponse)
  role: RoleResponse;

  @Expose()
  type: UserTypeEnum;

  @Expose()
  status: UserStatusEnum;

  @Expose()
  phone: string;

  @Expose()
  phone_country_code: string;

  @Expose()
  email: string;

  @Exclude()
  password: string;

  @Expose()
  is_online: boolean;

  @Expose()
  last_online_at: Date;

  @Expose()
  @Type(() => UserAttributeResponse)
  attributes: UserAttributeResponse[];

  @Expose()
  @Type(() => ComplexFilterResponse)
  complex_filters: ComplexFilterResponse[];

  @Expose()
  @Type(() => UserAcknowledgmentResponse)
  acknowledgments: UserAcknowledgmentResponse[];

  @Expose()
  @Type(() => TableSettingResponse)
  table_settings: TableSettingResponse[];

  @Expose()
  @Type(() => UserResponse)
  children: UserResponse[];

  @Expose()
  @Transform(({ obj }) => {
    return obj?.subordinates?.length > 0 ? obj.subordinates.map(subordinate => subordinate.id) : [];
  })
  subordinates: number[];

  @Expose()
  @Type(() => UserEmploymentResponse)
  employments: UserEmploymentResponse[];

  @Expose()
  @Type(() => GroupInvitationListResponse)
  group_invitations: GroupInvitationListResponse[];

  @Expose()
  @Type(() => DepartmentResponse)
  head_departments: DepartmentResponse[];

  @Expose()
  access_token?: string;

  @Exclude()
  created_at: Date;

  @Expose()
  updated_at: Date;
}
