import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';

import { FilesModule } from '../modules/files/files.module';
import { TasksModule } from '../modules/tasks/tasks.module';
import { UserModule } from '../modules/users/user.module';

import { AddFilterKeyToComplexFiltersCommand } from './add-filter-key-to-complex-filters.command';
import { AddUserEmploymentsCommand } from './add-user-employments.command';
import { FormatUserDateAttributesCommand } from './format-user-date-attributes.command';
import { FormatUserManagersCommand } from './format-user-managers.command';

@Module({
  imports: [FilesModule, UserModule, HttpModule, TasksModule],
  providers: [
    AddFilterKeyToComplexFiltersCommand,
    AddUserEmploymentsCommand,
    FormatUserManagersCommand,
    FormatUserDateAttributesCommand,
  ],
})
export class CommandsModule {}
