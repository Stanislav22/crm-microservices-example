import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class EmailStrategy extends PassportStrategy(Strategy, 'email') {
  constructor(private authService: AuthService) {
    super({ usernameField: 'email' });
  }

  async validate(email: string,  password: string) {
    const user = await this.authService.emailValidateUser({
      email,
      password
    })

    if (!user) {
      throw new UnauthorizedException('Невірний логін або пароль');
    }

    return user;
  }
}
