import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AlsModule } from '../als/als.module';
import { ChangeHistoryModule } from '../change-history/change-history.module';
import { ComplexFiltersModule } from '../complex-filters/complex-filters.module';
import { DepartmentEntity } from '../departments/entities/department.entity';
import { EntityAttributeEntity } from '../entity-attributes/entity/entity-attribute.entity';
import { EntityAttributeModule } from '../entity-attributes/entity-attribute.module';
import { EntityLoaderModule } from '../entity-loader/entity-loader.module';
import { EventsModule } from '../events/events.module';
import { FileEntity } from '../files/entities/file.entity';
import { FilesModule } from '../files/files.module';
import { GroupInvitationEntity } from '../groups/entity/group-invitation.entity';
import { GroupEntity } from '../groups/entity/group.entity';
import { GroupModule } from '../groups/group.module';
import { RoleEntity } from '../roles/entities/role.entity';
import { TaskEntity } from '../tasks/entities/task.entity';

import { UserAcknowledgmentController } from './controllers/user-acknowledgment.controller';
import { UserController } from './controllers/user.controller';
import { UserAcknowledgmentHistoryEntity } from './entities/user-acknowledgment-history.entity';
import { UserAcknowledgmentEntity } from './entities/user-acknowledgment.entity';
import { UserEmploymentEntity } from './entities/user-employment.entity';
import { UserEntity } from './entities/user.entity';
import { UserFilter } from './filters/user.filter';
import { UserAcknowledgmentRepository } from './repositories/user-acknowledgment.repository';
import { UserRepository } from './repositories/user.repository';
import { UniqueEmailRule } from './rules/unique-email.rule';
import { UniquePhoneRule } from './rules/unique-phone.rule';
import { UserAcknowledgmentService } from './services/user-acknowledgment.service';
import { UserValidationService } from './services/user-validation.service';
import { UserService } from './services/user.service';
import { UserChangeHistorySubscriber } from './subscribers/user-change-history.subscriber';
import { UserSubscriber } from './subscribers/user.subscriber';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      EntityAttributeEntity,
      DepartmentEntity,
      FileEntity,
      UserAcknowledgmentEntity,
      UserAcknowledgmentHistoryEntity,
      TaskEntity,
      GroupInvitationEntity,
      RoleEntity,
      GroupEntity,
      UserEmploymentEntity,
    ]),
    FilesModule,
    AlsModule,
    EntityAttributeModule,
    EntityLoaderModule,
    ComplexFiltersModule,
    EventsModule,
    ChangeHistoryModule,
    GroupModule,
  ],
  controllers: [UserController, UserAcknowledgmentController],
  providers: [
    UserService,
    UserRepository,
    UserFilter,
    JwtService,
    UserAcknowledgmentService,
    UserAcknowledgmentRepository,
    UserChangeHistorySubscriber,
    UserValidationService,
    UniqueEmailRule,
    UniquePhoneRule,
    UserSubscriber,
  ],
  exports: [UserRepository, UserService, UserValidationService, UniqueEmailRule, UniquePhoneRule],
})
export class UserModule {}
