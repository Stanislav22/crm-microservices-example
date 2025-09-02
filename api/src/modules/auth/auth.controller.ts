import {
  Body,
  Controller,
  Get,
  Post,
  Res,
  UseGuards,
  UnauthorizedException,
  HttpCode,
  Req,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { Response, Request } from 'express';
import { I18n, I18nContext } from 'nestjs-i18n';
import { Repository } from 'typeorm';

import { RequestContextService } from '../als/services/request-context.service';
import { UserEntity } from '../users/entities/user.entity';
import { UserResponse } from '../users/responses/user.response';

import { AuthService } from './auth.service';
import { Public } from './decorators/auth.public.decorator';
import EmailLoginDto from './dto/email-login.dto';
import PhoneLoginDto from './dto/phone-login.dto';
import { EmailAuthGuard } from './guards/email-auth.guard';
import { PhoneAuthGuard } from './guards/phone-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @InjectRepository(UserEntity) private readonly userRepository: Repository<UserEntity>,
    private readonly requestContextService: RequestContextService,
  ) {}

  @Post('login-email')
  @UseGuards(EmailAuthGuard)
  @Public()
  async loginEmail(@Req() req: Request, @Body() dto: EmailLoginDto, @I18n() i18n: I18nContext) {
    return await this.authService.emailLogin(req, dto, i18n);
  }

  @Post('login-phone')
  @UseGuards(PhoneAuthGuard)
  @Public()
  async loginPhone(@Req() req: Request, @Body() dto: PhoneLoginDto, @I18n() i18n: I18nContext) {
    return await this.authService.phoneLogin(req, dto, i18n);
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Res({ passthrough: true }) response: Response) {
    const user: UserEntity = this.requestContextService.getUser();

    return await this.authService.logout(response, user);
  }

  @Post('refresh-token')
  @Public()
  async refreshToken(@Req() req: Request) {
    return await this.authService.refreshToken(req);
  }

  @Get('verify-session')
  async verifySession() {
    const user: UserEntity = this.requestContextService.getUser();

    if (!user) {
      throw new UnauthorizedException('Unauthorized');
    }

    if (!user.is_online) {
      await this.userRepository.update(user.id, { is_online: true });
    }

    return {
      user: plainToInstance(UserResponse, user, {
        excludeExtraneousValues: true,
      }),
    };
  }
}
