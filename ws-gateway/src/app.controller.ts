import { Controller, Get, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';

import { CommentActions } from './enums/comment-actions.enum';
import { WsEvent } from './interfaces/ws-event.interface';
import { GatewayService } from './services/gateway.service';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(private readonly gatewayService: GatewayService) {}

  @MessagePattern({ cmd: 'ping' })
  ping<T>(pong: T): T {
    this.logger.log('ping');

    return pong;
  }

  @EventPattern('ws.notification')
  async handleNotification(@Payload() event: WsEvent): Promise<void> {
    await this.gatewayService.handleNotificationEvent(event);
  }

  @EventPattern('ws.comment.created')
  async handleCommentCreated(@Payload() event: WsEvent): Promise<void> {
    await this.gatewayService.handleCommentEvent(event, CommentActions.CREATE);
  }

  @EventPattern('ws.comment.updated')
  async handleCommentUpdated(@Payload() event: WsEvent): Promise<void> {
    await this.gatewayService.handleCommentEvent(event, CommentActions.UPDATE);
  }

  @EventPattern('ws.comment.deleted')
  async handleCommentDeleted(@Payload() event: WsEvent): Promise<void> {
    await this.gatewayService.handleCommentEvent(event, CommentActions.DELETE);
  }

  @EventPattern('ws.notification_delete')
  async handleNotificationDelete(@Payload() event: WsEvent): Promise<void> {
    await this.gatewayService.handleNotificationEvent(event, true);
  }

  @Get('health-check')
  @HttpCode(200)
  healthCheck() {
    return HttpStatus.OK;
  }

  @Get('/debug-sentry')
  getError() {
    throw new Error('My first Sentry error!');
  }
}
