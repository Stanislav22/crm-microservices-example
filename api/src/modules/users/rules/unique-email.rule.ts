import { Injectable } from '@nestjs/common';
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

import { UserValidationService } from '../services/user-validation.service';

@ValidatorConstraint({ name: 'email', async: true })
@Injectable()
export class UniqueEmailRule implements ValidatorConstraintInterface {
  constructor(private readonly userValidationService: UserValidationService) {}

  async validate(email: string, args: ValidationArguments) {
    const userId = (args.object as any).id;

    return this.userValidationService.isEmailUnique(email, userId);
  }
}
