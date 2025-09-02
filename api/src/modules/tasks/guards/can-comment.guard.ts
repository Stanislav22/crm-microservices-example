import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

import { TaskRepository } from '../repositories/task.repository';

@Injectable()
export class CanCommentGuard implements CanActivate {
  constructor(protected readonly repository: TaskRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const taskId: number = parseInt(request.params.task_id);

    const task = await this.repository.findOne({
      where: {
        id: taskId,
      },
      relations: ['creator', 'responsible', 'observers', 'co_performers'],
    });

    if (!task) {
      throw new ForbiddenException('Задача не знайдена');
    }

    return true;
  }
}
