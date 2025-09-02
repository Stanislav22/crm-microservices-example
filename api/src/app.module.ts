import * as path from 'path';

import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { MulterModule } from '@nestjs/platform-express';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';
import { CommandModule } from 'nestjs-command';
import { AcceptLanguageResolver, HeaderResolver, I18nModule, QueryResolver } from 'nestjs-i18n';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CommandsModule } from './commands/commands.module';
import { PermissionGuard } from './common/guards/permission.guard';
import appConfig from './config/app.config';
import authConfig from './config/auth.config';
import { TypeOrmConfigService } from './config/config.typeorm';
import dbConfig from './config/db.config';
import storageDriverConfig from './config/storage-driver.config';
import { MetricsMiddleware } from './metrics/metrics.middleware';
import { MetricsModule } from './metrics/metrics.module';
import { AlsModule } from './modules/als/als.module';
import { RequestContextService } from './modules/als/services/request-context.service';
import { AuthModule } from './modules/auth/auth.module';
import { JwtAuthMiddleware } from './modules/auth/middlewares/jwt-auth.middleware';

import { ChangeHistoryModule } from './modules/change-history/change-history.module';
import { CommentsModule } from './modules/comments/comments.module';
import { CompanyModule } from './modules/company/company.module';
import { ComplexFiltersModule } from './modules/complex-filters/complex-filters.module';
import { DepartmentModule } from './modules/departments/department.module';
import { EntityAttributeModule } from './modules/entity-attributes/entity-attribute.module';
import { EntityLoaderModule } from './modules/entity-loader/entity-loader.module';
import { FilesModule } from './modules/files/files.module';
import { GroupModule } from './modules/groups/group.module';
import { HealthCheckModule } from './modules/health-check/health-check.module';
import { NotificationModule } from './modules/notifications/notification.module';
import { PermissionModule } from './modules/permissions/permission.module';
import { RedisModule } from './modules/redis-module/redis-module';
import { RoleModule } from './modules/roles/role.module';
import { ScheduleCronModule } from './modules/schedule-cron/schedule-cron.module';
import { TableSettingModule } from './modules/table-settings/table-setting.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { UserModule } from './modules/users/user.module';

import 'dotenv/config';
import { BusinessProcessesModule } from './modules/business-processes/business-processes.module';

@Module({
  imports: [
    SentryModule.forRoot(),
    CommandModule,
    CommandsModule,
    RedisModule,
    MetricsModule,
    TypeOrmModule.forRootAsync({
      useClass: TypeOrmConfigService,
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [dbConfig, authConfig, appConfig, storageDriverConfig],
    }),
    JwtModule.registerAsync({
      useFactory: async (config: ConfigService) => {
        const secret = config.get('SECRET_JWT_TOKEN');

        return {
          global: true,
          secret: secret,
        };
      },
      inject: [ConfigService],
    }),
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      logging: false,
      loaderOptions: {
        path: path.join(__dirname, '/i18n/'),
        watch: true,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        new HeaderResolver(['Accept-Language']),
        AcceptLanguageResolver,
      ],
    }),
    MulterModule.register({
      dest: './storage',
    }),
    ScheduleModule.forRoot(),
    UserModule,
    CompanyModule,
    AuthModule,
    RoleModule,
    DepartmentModule,
    HealthCheckModule,
    TableSettingModule,
    TasksModule,
    EntityAttributeModule,
    FilesModule,
    GroupModule,
    ComplexFiltersModule,
    AlsModule,
    PermissionModule,
    NotificationModule,
    ChangeHistoryModule,
    EntityLoaderModule,
    ScheduleCronModule,

    CommentsModule,
    BusinessProcessesModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
    AppService,
    RequestContextService,
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
  ],
  exports: [JwtModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(JwtAuthMiddleware)
      .exclude(
        'auth/login-email',
        'auth/login-phone',
        'health-check',
        'auth/refresh-token',
        'debug-sentry',
        { path: 'files/storage/(.*)', method: RequestMethod.GET },
      )
      .forRoutes('*');

    consumer.apply(MetricsMiddleware).forRoutes('*');
  }
}
