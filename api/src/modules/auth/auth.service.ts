import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import 'dotenv/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { plainToInstance } from 'class-transformer';
import { Response, Request } from 'express';
import { I18nContext } from 'nestjs-i18n';

import { UserEntity } from '../users/entities/user.entity';
import { UserStatusEnum } from '../users/enums/user-status.enum';
import { UserRepository } from '../users/repositories/user.repository';
import { UserResponse } from '../users/responses/user.response';

import EmailLoginDto from './dto/email-login.dto';
import PhoneLoginDto from './dto/phone-login.dto';
import { BrowserNameEnum } from './enums/browser-name.enum';
import { DeviceTypeEnum } from './enums/device-type.enum';
import { SessionRepository } from './repositories/session.repository';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly jwtService: JwtService,
  ) {}

  async emailValidateUser(data: EmailLoginDto): Promise<any> {
    const user: UserEntity = await this.findUserByEmail(data.email);

    return await this.validateActions(data.password, user);
  }

  async phoneValidateUser(data: PhoneLoginDto): Promise<any> {
    const user: UserEntity = await this.findUserByPhone(data.phone);

    return await this.validateActions(data.password, user);
  }

  async validateActions(password: string, user: UserEntity) {
    if (!user) {
      return null;
    }

    const passwordIsCorrect = await bcrypt.compare(password, user.password);

    if (passwordIsCorrect) {
      return user;
    }

    return null;
  }

  async emailLogin(req: Request, dto: EmailLoginDto, i18n: I18nContext): Promise<UserResponse> {
    const user: UserEntity = await this.findUserByEmail(dto.email);

    if (!user) {
      throw new HttpException(
        {
          email: i18n.t('validation.NOT_FOUND', {
            lang: I18nContext.current().lang,
            args: { property: 'e-mail' },
          }),
        },
        HttpStatus.NOT_FOUND,
      );
    }

    return await this.loginActions(req, dto, user, i18n);
  }

  async phoneLogin(req: Request, dto: PhoneLoginDto, i18n: I18nContext): Promise<UserResponse> {
    const user: UserEntity = await this.findUserByPhone(dto.phone);

    if (!user) {
      throw new HttpException(
        {
          phone: i18n.t('validation.NOT_FOUND', {
            lang: I18nContext.current().lang,
            args: { property: 'phone' },
          }),
        },
        HttpStatus.NOT_FOUND,
      );
    }

    return await this.loginActions(req, dto, user, i18n);
  }

  async refreshToken(req: Request) {
    if (!req.body.access_token) throw new UnauthorizedException();

    const accessToken: string = req.body.access_token;
    const payload = await this.jwtService.verifyAsync(accessToken, {
      secret: process.env.SECRET_JWT_TOKEN,
      ignoreExpiration: true,
    });
    const device: `${DeviceTypeEnum} ${BrowserNameEnum}` = this.getUserDevice(
      req.headers['user-agent'],
    );

    console.log(payload);
    console.log(device);
    console.log(accessToken);

    const session = await this.sessionRepository.findOne({
      where: { access_token: accessToken, device: device, user_id: payload.sub },
    });

    console.log(session);

    if (!session) {
      throw new UnauthorizedException();
    }

    const refreshTokenPayload = await this.jwtService.verifyAsync(session.refresh_token, {
      secret: process.env.SECRET_JWT_TOKEN,
      ignoreExpiration: true,
    });

    if (this.isTokenExpired(refreshTokenPayload)) {
      await this.sessionRepository.delete({
        id: session.id,
      });
      throw new UnauthorizedException();
    }

    const newAccessToken = this.jwtService.sign(
      {
        sub: payload.sub,
        phone: payload.phone,
        email: payload.email,
        company_id: payload.company_id,
        role_id: payload.role_id,
        timestamp: Date.now(),
      },
      {
        expiresIn: '10h',
      },
    );

    session.access_token = newAccessToken;

    await this.sessionRepository.save(session);

    return {
      access_token: newAccessToken,
    };
  }

  async loginActions(
    req: Request,
    dto: EmailLoginDto | PhoneLoginDto,
    user: UserEntity,
    i18n: I18nContext,
  ): Promise<UserResponse> {
    await this.validateUserStatus(user, i18n);
    await this.validatePassword(dto.password, user.password, i18n);

    const access_token = this.jwtService.sign(
      {
        sub: user.id,
        phone: user.phone,
        email: user.email,
        company_id: user.company_id,
        role_id: user.role_id,
        timestamp: Date.now(),
      },
      {
        expiresIn: '15m',
      },
    );

    const refresh_token = this.jwtService.sign(
      {
        sub: user.id,
        phone: user.phone,
        email: user.email,
        company_id: user.company_id,
        role_id: user.role_id,
        timestamp: Date.now(),
      },
      {
        expiresIn: '182d',
      },
    );

    const newSession = this.sessionRepository.create({
      device: this.getUserDevice(req.headers['user-agent']),
      user_id: user.id,
      access_token,
      refresh_token,
    });

    await this.sessionRepository.save(newSession);

    const userResponse = plainToInstance(UserResponse, user, {
      excludeExtraneousValues: true,
    });

    Object.assign(userResponse, { access_token: access_token });

    return userResponse;
  }

  async findUserByEmail(email: string): Promise<UserEntity> {
    return await this.userRepository.findOne({
      where: { email },
      relations: {
        company: true,
        role: { permissions: true },
        table_settings: true,
        acknowledgments: true,
      },
    });
  }

  async findUserByPhone(phone: string): Promise<UserEntity> {
    return await this.userRepository.findOne({
      where: {
        phone,
      },
      relations: {
        company: true,
        role: { permissions: true },
        table_settings: true,
        acknowledgments: true,
      },
    });
  }

  async validateUserStatus(user: UserEntity, i18n: I18nContext) {
    if (user.status !== UserStatusEnum.WORKING) {
      throw new UnauthorizedException({
        message: i18n.t('permission.USER_STATUS_CONSTRAIN', {
          lang: I18nContext.current().lang,
        }),
      });
    }
  }

  async validatePassword(password: string, hashedPassword: string, i18n: I18nContext) {
    const passwordIsCorrect = await bcrypt.compare(password, hashedPassword);

    if (!passwordIsCorrect) {
      throw new UnauthorizedException({
        password: i18n.t('validation.WRONG_PASSWORD', {
          lang: I18nContext.current().lang,
        }),
      });
    }
  }

  public getUserDevice(userAgent: string): `${DeviceTypeEnum} ${BrowserNameEnum}` {
    function getDeviceType(): DeviceTypeEnum {
      if (/Android/i.test(userAgent)) return DeviceTypeEnum.ANDROID;

      if (/iPhone|iPad|iPod/i.test(userAgent)) return DeviceTypeEnum.IOS;

      if (/Windows/i.test(userAgent)) return DeviceTypeEnum.WINDOWS;

      if (/Mac/i.test(userAgent)) return DeviceTypeEnum.MAC;

      return DeviceTypeEnum.UNKNOWN;
    }

    function getBrowserName(): BrowserNameEnum {
      if (userAgent.includes('Chrome') && !userAgent.includes('Edg/'))
        return BrowserNameEnum.CHROME;

      if (userAgent.includes('Safari') && !userAgent.includes('Chrome'))
        return BrowserNameEnum.SAFARI;

      if (userAgent.includes('Firefox')) return BrowserNameEnum.FIREFOX;

      if (userAgent.includes('Edg/')) return BrowserNameEnum.EDGE;

      if (userAgent.includes('Opera') || userAgent.includes('OPR/')) return BrowserNameEnum.OPERA;

      if (userAgent.includes('CRM Mobile App')) return BrowserNameEnum.CRM_MOBILE_APP;

      return BrowserNameEnum.UNKNOWN;
    }

    return `${getDeviceType()} ${getBrowserName()}`;
  }

  async logout(res: Response, user: UserEntity) {
    const session = user.sessions;

    if (session?.[0]?.id) {
      await this.sessionRepository.delete({
        id: session?.[0]?.id,
      });
    }

    return { success: true };
  }

  public isTokenExpired(payload: any): boolean {
    return payload.exp && payload.exp < Math.floor(Date.now() / 1000);
  }
}
