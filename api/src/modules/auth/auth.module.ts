import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { I18nContext } from 'nestjs-i18n';

import { AlsModule } from '../als/als.module';
import { UserEntity } from '../users/entities/user.entity';
import { UserModule } from '../users/user.module';

import 'dotenv/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SessionEntity } from './entities/session.entity';
import { SessionRepository } from './repositories/session.repository';
import { EmailStrategy } from './strategies/email.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { PhoneStrategy } from './strategies/phone.strategy';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    I18nContext,
    EmailStrategy,
    PhoneStrategy,
    JwtStrategy,
    SessionRepository,
  ],
  imports: [
    PassportModule,
    TypeOrmModule.forFeature([SessionEntity, UserEntity]),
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
    UserModule,
    AlsModule,
  ],
  exports: [AuthService, JwtModule, SessionRepository],
})
export class AuthModule {}
