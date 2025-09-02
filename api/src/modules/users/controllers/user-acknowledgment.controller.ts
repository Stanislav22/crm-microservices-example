import { Controller, Post, Body } from '@nestjs/common';

import { RequestContextService } from '../../als/services/request-context.service';
import { CreateUserAcknowledgmentDto } from '../dto/create-user-acknowledgment.dto';
import { UserAcknowledgmentEntity } from '../entities/user-acknowledgment.entity';
import { UserAcknowledgmentResponse } from '../responses/user-acknowledgment.response';
import { UserAcknowledgmentService } from '../services/user-acknowledgment.service';

@Controller('user-acknowledgments')
export class UserAcknowledgmentController {
  constructor(
    private readonly service: UserAcknowledgmentService,
    private readonly requestContextService: RequestContextService,
  ) {}

  @Post()
  create(
    @Body() createUserAcknowledgmentDto: CreateUserAcknowledgmentDto,
  ): Promise<UserAcknowledgmentResponse | UserAcknowledgmentEntity> {
    const user = this.requestContextService.getUser();

    return this.service.create(createUserAcknowledgmentDto, user);
  }
}
