import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class PhoneStrategy extends PassportStrategy(Strategy, 'phone') {
  constructor(private authService: AuthService) {
    super({ usernameField: 'phone' });
  }

  async validate(phone: string,  password: string) {
    const user = await this.authService.phoneValidateUser({
      phone,
      password
    })

    if (!user) {
      throw new UnauthorizedException('Невірний логін або пароль');
    }

    return user;
  }
}
