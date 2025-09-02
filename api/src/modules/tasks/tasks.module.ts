import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AlsModule } from '../als/als.module';
import { ChangeHistoryModule } from '../change-history/change-history.module';
import { CommentsModule } from '../comments/comments.module';
import { CommentEntity } from '../comments/entities/comment.entity';
import { ComplexFiltersModule } from '../complex-filters/complex-filters.module';
import { EntityAttributeModule } from '../entity-attributes/entity-attribute.module';
import { EntityLoaderModule } from '../entity-loader/entity-loader.module';
import { EventsModule } from '../events/events.module';
import { FilesModule } from '../files/files.module';
import { GroupModule } from '../groups/group.module';
import { UserModule } from '../users/user.module';

import { TasksController } from './controllers/tasks.controller';
import { TaskEntity } from './entities/task.entity';
import { TaskRegularEntity } from './entities/task.regular.entity';
import { TasksChecklistEntity } from './entities/tasks.checklist.entity';
import { UserTaskSettingsEntity } from './entities/user-task-settings.entity';
import { TaskFilters } from './filters/task.filters';
import { CanCommentGuard } from './guards/can-comment.guard';
import { TaskRegularRepository } from './repositories/task-regular.repository';
import { TaskSettingsRepository } from './repositories/task-settings.repository';
import { TaskRepository } from './repositories/task.repository';
import { TaskDeadlineNotificationService } from './services/task-deadline-notification.service';
import { TaskRegularService } from './services/task-regular.service';
import { TaskSettingsService } from './services/task-settings.service';
import { TaskTreeService } from './services/task-tree.service';
import { TaskService } from './services/task.service';
import { TaskChangeHistorySubscriber } from './subscribers/task-change-history.subscriber';
import { TaskSubscriber } from './subscribers/task.subscriber';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TaskEntity,
      TasksChecklistEntity,
      UserTaskSettingsEntity,
      TaskRegularEntity,
      CommentEntity,
    ]),
    FilesModule,
    AlsModule,
    GroupModule,
    EntityAttributeModule,
    ChangeHistoryModule,
    EventsModule,
    EntityLoaderModule,
    ComplexFiltersModule,
    CommentsModule,
    UserModule,
  ],
  controllers: [TasksController],
  providers: [
    JwtService,
    TaskService,
    TaskRepository,
    TaskFilters,
    TaskTreeService,
    TaskSubscriber,
    TaskChangeHistorySubscriber,
    TaskSettingsService,
    TaskSettingsRepository,
    TaskDeadlineNotificationService,
    TaskRegularService,
    TaskRegularRepository,
    CanCommentGuard,
  ],
  exports: [
    TaskService,
    TaskTreeService,
    TaskRepository,
    TaskFilters,
    TaskSubscriber,
    TaskDeadlineNotificationService,
    TaskSettingsService,
    TaskRegularService,
  ],
})
export class TasksModule {}
