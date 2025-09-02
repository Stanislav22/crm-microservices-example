import { Controller, Logger } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  @MessagePattern({ cmd: 'ping' })
  ping<T>(pong: T): T {
    this.logger.log('ping');

    return pong;
  }
}
