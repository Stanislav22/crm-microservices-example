import { Injectable } from '@nestjs/common';
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

import { UserValidationService } from '../services/user-validation.service';

@ValidatorConstraint({ name: 'phone', async: true })
@Injectable()
export class UniquePhoneRule implements ValidatorConstraintInterface {
  constructor(private readonly userValidationService: UserValidationService) {}

  async validate(phone: string, args: ValidationArguments) {
    const userId = (args.object as any).id;

    return this.userValidationService.isPhoneUnique(phone, userId);
  }
}
