import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { RequestContextService } from 'src/modules/als/services/request-context.service';
import { GroupInvitationRole } from 'src/modules/groups/enums/group-invitation.role.enum';
import { GroupPermissionActionEnum } from 'src/modules/groups/enums/group-permission-action.enum';
import { GroupPermissionScopeEnum } from 'src/modules/groups/enums/group-permission-scope.enum';
import { GroupConfidentialityEnum } from 'src/modules/groups/enums/group.confidentiality.enum';
import { GroupService } from 'src/modules/groups/services/group.service';
import { TaskEntity } from 'src/modules/tasks/entities/task.entity';
import { TaskRepository } from 'src/modules/tasks/repositories/task.repository';
import { UserTypeEnum } from 'src/modules/users/enums/user-type.enum';

import { GroupInvitationRepository } from '../../modules/groups/repositories/group-invitation.repository';
import {
  PermissionAllTasksEnum,
  PermissionCompanyEnum,
  PermissionGroupEnum,
} from '../../modules/permissions/enums/permission.enum';
import { UserService } from '../../modules/users/services/user.service';
import { PERMISSIONS_KEY } from '../decorators/require-permission.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private groupService: GroupService,
    private readonly groupInvitationRepository: GroupInvitationRepository,
    private taskRepository: TaskRepository,
    private requestContextService: RequestContextService,
    private userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredPermissions) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    const user = this.requestContextService.getUser();

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    if (user.role.is_system) {
      return true;
    }

    const userPermissions = user.role.permissions.map(permission => permission.name);

    // SPECIFY FOR TASKS
    if (requiredPermissions.includes(PermissionAllTasksEnum.VIEW_ALL_TASKS)) {
      const taskId = request.params.task_id;
      const task = await this.taskRepository.findOne({
        where: { id: taskId },
        select: {
          id: true,
          creator_id: true,
          responsible_id: true,
          observers: {
            id: true,
          },
          co_performers: {
            id: true,
          },
          group: {
            id: true,
            permissions: true,
          },
        },
        relations: ['observers', 'co_performers', 'group'],
      });

      if (!task) {
        return false;
      }

      if (this.isUserParticipant(task, user.id)) {
        return true;
      }

      if (task.group) {
        const userRoleInGroup = user.group_invitations.find(
          invitation => invitation.group_id === task.group.id,
        )?.role;

        const allowedActionScope = task.group.permissions.find(
          permission => permission.action === GroupPermissionActionEnum.VIEW_ALL_TASKS,
        )?.scope;

        if (userRoleInGroup && allowedActionScope) {
          if (allowedActionScope === GroupPermissionScopeEnum.ALL_MEMBERS) {
            return true;
          }

          if (
            allowedActionScope === GroupPermissionScopeEnum.ALL_INTERNAL_MEMBERS &&
            user.type === UserTypeEnum.INTRANET
          ) {
            return true;
          }

          if (
            allowedActionScope === GroupPermissionScopeEnum.OWNER_AND_MODERATORS &&
            (userRoleInGroup === GroupInvitationRole.OWNER ||
              userRoleInGroup === GroupInvitationRole.MODERATOR)
          ) {
            return true;
          }

          if (
            allowedActionScope === GroupPermissionScopeEnum.OWNER &&
            userRoleInGroup === GroupInvitationRole.OWNER
          ) {
            return true;
          }
        }
      }
    }

    // SPECIFY FOR GROUPS
    if (requiredPermissions.includes(PermissionGroupEnum.VIEW_ALL_GROUPS)) {
      if (!request.query.filters?.visibility) {
        return true;
      }
    }

    if (
      requiredPermissions.includes(PermissionGroupEnum.VIEW_CLOSED_GROUPS_CONTENT) &&
      requiredPermissions.length === 1
    ) {
      const groupId = request.query.filters.id;
      const group = await this.groupService.findOne(groupId, false);
      const hasInvitation = await this.groupInvitationRepository.exists({
        where: {
          group_id: +groupId,
          user_id: user.id,
        },
      });

      if (hasInvitation || group.confidentiality === GroupConfidentialityEnum.OPEN) {
        return true;
      }
    }

    if (
      requiredPermissions.includes(PermissionGroupEnum.VIEW_CLOSED_GROUPS_CONTENT) &&
      (requiredPermissions.includes(PermissionGroupEnum.ARCHIVE_GROUPS) ||
        requiredPermissions.includes(PermissionGroupEnum.DELETE_GROUPS))
    ) {
      const groupId = request.params.id || request.params.group_id;
      const group = await this.groupService.findOne(groupId, false);

      if (group.owner_id === user.id) {
        return true;
      }
    }

    if (requiredPermissions.includes(PermissionCompanyEnum.EDIT_EMPLOYEE_ACCOUNT)) {
      const userId = Number(request.params.id);

      if (userId === user.id || (await this.canUserReview(userId))) return true;
    }

    return requiredPermissions.some(permission => userPermissions.includes(permission));
  }

  private isUserParticipant(task: TaskEntity, userId: number): boolean {
    return (
      task.creator_id === userId ||
      task.responsible_id === userId ||
      task.observers.some(observer => observer.id === userId) ||
      task.co_performers.some(co_performer => co_performer.id === userId)
    );
  }

  private async canUserReview(userId: number): Promise<boolean> {
    const checkedUser = await this.userService.findOne(userId);
    const user = this.requestContextService.getUser();

    const userDepartment = (await this.userService.getAttributeValue(
      checkedUser,
      'department',
    )) as any[];
    const userManager = (await this.userService.getAttributeValue(checkedUser, 'manager')) as any[];

    const isHead =
      userDepartment?.some(department => department.entity?.head_id === user.id) ?? false;
    const isAttributeManager = userManager?.some(manager => manager.entity_id === user.id) ?? false;

    const isManager =
      user?.subordinates?.some(subordinate => subordinate.id === checkedUser.id) ?? false;

    return isHead || isManager || isAttributeManager;
  }
}
