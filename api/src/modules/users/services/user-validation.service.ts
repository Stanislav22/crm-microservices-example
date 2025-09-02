import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { UserStatusEnum } from '../enums/user-status.enum';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class UserValidationService {
  constructor(@InjectRepository(UserRepository) private readonly userRepository: UserRepository) {}

  async isPhoneUnique(phone: string, userId?: number): Promise<boolean> {
    const query = this.userRepository
      .createQueryBuilder('user')
      .where('user.phone = :phone', { phone })
      .andWhere('user.deleted_at IS NULL')
      .andWhere('user.status != :fired', { fired: UserStatusEnum.FIRED });

    if (userId) {
      query.andWhere('user.id != :userId', { userId });
    }

    const user = await query.getOne();

    return !user;
  }

  async isEmailUnique(email: string, userId?: number): Promise<boolean> {
    const query = this.userRepository
      .createQueryBuilder('user')
      .where('user.email = :email', { email })
      .andWhere('user.deleted_at IS NULL')
      .andWhere('user.status != :fired', { fired: UserStatusEnum.FIRED });

    if (userId) {
      query.andWhere('user.id != :userId', { userId });
    }

    const user = await query.getOne();

    return !user;
  }
}
