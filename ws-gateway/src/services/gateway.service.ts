import { Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Payload } from '@nestjs/microservices';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { createAdapter } from '@socket.io/redis-adapter';
import { JwtPayload } from 'jsonwebtoken';
import { Server, Socket } from 'socket.io';

import { CommentActions } from '../enums/comment-actions.enum';
import { WsEvent } from '../interfaces/ws-event.interface';

import { RedisService } from './redis.service';

@WebSocketGateway({
  cors: {
    origin: (requestOrigin, callback) => {
      const configService = new ConfigService();
      const allowedOrigin = configService.get<string>('ORIGIN');

      callback(null, allowedOrigin);
    },
    credentials: true,
  },
  pingInterval: 10000,
  pingTimeout: 5000,
})
export class GatewayService implements OnGatewayConnection, OnGatewayDisconnect, OnModuleInit {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(GatewayService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
  ) {}

  async onModuleInit() {
    await this.setupRedisAdapter();
  }

  async setupRedisAdapter() {
    try {
      let pubClient = this.redisService.getClient();

      while (!pubClient) {
        this.logger.warn('⚠️ Redis клиент еще не инициализирован. Ожидание 5 секунд...');
        await new Promise(resolve => setTimeout(resolve, 5000));
        pubClient = this.redisService.getClient();
      }

      const subClient = pubClient.duplicate();

      this.server.adapter(createAdapter(pubClient, subClient));

      this.logger.log('✅ Redis adapter успешно подключен');
    } catch (error) {
      this.logger.error('❌ Ошибка подключения Redis adapter:', error);
    }
  }

  async handleConnection(client: Socket): Promise<void> {
    try {
      const payload = await this.validateToken(client.handshake.auth.token);
      const userId = payload.sub;

      await this.redisService.storeConnection(userId, {
        socketId: client.id,
        timestamp: Date.now(),
        clientInfo: {
          ip: client.handshake.address,
          userAgent: client.handshake.headers['user-agent'],
        },
      });

      client.data.userId = userId;
      this.logger.log(`Client connected: ${client.id}, User: ${userId}`);
    } catch (error) {
      this.logger.error(`Connection error: ${error.message}`);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket): Promise<void> {
    try {
      const userId = client.data.userId;
      const socketId = client.id;

      if (userId) {
        await this.redisService.removeConnection(userId, socketId);
        this.logger.log(`Client disconnected: ${socketId}, User: ${userId}`);
      } else {
        this.logger.warn(`Client disconnected without userId: ${socketId}`);
      }
    } catch (error) {
      this.logger.error(`Disconnect error: ${error.message}`);
    }
  }

  /**
   * Обработчик события для подписки на комментарии задачи
   */
  @SubscribeMessage('subscribe:task')
  async handleTaskSubscription(
    @MessageBody() data: { taskId: string },
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    try {
      const userId = client.data.userId;
      const socketId = client.id;
      const { taskId } = data;

      if (!userId) {
        this.logger.warn(`Unauthenticated client tried to subscribe to task ${taskId}`);

        return;
      }

      await this.redisService.subscribeToTask(userId, socketId, taskId);
      this.logger.log(`User ${userId} subscribed to task ${taskId} with socket ${socketId}`);
    } catch (error) {
      this.logger.error(`Error subscribing to task: ${error.message}`);
    }
  }

  /**
   * Обработчик события для отписки от комментариев задачи
   */
  @SubscribeMessage('unsubscribe:task')
  async handleTaskUnsubscription(
    @MessageBody() data: { taskId: string },
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    try {
      const socketId = client.id;
      const { taskId } = data;

      await this.redisService.unsubscribeFromTask(socketId, taskId);
      this.logger.log(`Socket ${socketId} unsubscribed from task ${taskId}`);
    } catch (error) {
      this.logger.error(`Error unsubscribing from task: ${error.message}`);
    }
  }

  async handleNotificationEvent(@Payload() event: WsEvent, isDelete = false): Promise<void> {
    try {
      const { userId, payload, metadata } = event;

      const connections = await this.redisService.getAllConnections(userId);

      if (!connections.length) {
        this.logger.debug(`No active connections for user ${userId}`);

        return;
      }

      for (const connection of connections) {
        this.server.to(connection.socketId).emit(isDelete ? 'notifications_delete' : 'notifications', {
          ...payload,
          sound: metadata.sound,
          popup: metadata.popup,
        });
      }
    } catch (error) {
      this.logger.error('Failed to handle notification:', error);
    }
  }

  async handleCommentEvent(@Payload() event: WsEvent, action: CommentActions): Promise<void> {
    try {
      const { payload } = event;
      const taskId = payload.task_id;

      if (!taskId) {
        this.logger.warn('Comment event is missing task_id, cannot route to subscribers');

        return;
      }

      const subscribers = await this.redisService.getTaskSubscribers(taskId);

      if (!subscribers.length) {
        this.logger.debug(`No active subscribers for task ${taskId}`);

        return;
      }

      this.logger.log(`Sending comment.${action} event for task ${taskId} to ${subscribers.length} subscribers`);

      for (const subscriber of subscribers) {
        const socket = this.server.sockets.sockets.get(subscriber.socketId);

        if (socket) {
          socket.emit(`comment.${action}.task_${taskId}`, { ...payload }, (acknowledgment: { received: boolean }) => {
            if (!acknowledgment?.received) {
              this.logger.warn(
                `Comment not acknowledged by user ${subscriber.userId} on socket ${subscriber.socketId}`,
              );
            }
          });
        } else {
          await this.redisService.unsubscribeFromTask(subscriber.socketId, taskId);
        }
      }
    } catch (error) {
      this.logger.error('Failed to handle comment:', error);
    }
  }

  private async validateToken(token: string): Promise<JwtPayload> {
    if (!token) {
      throw new Error('Token is required');
    }

    try {
      return this.jwtService.verify(token, {
        secret: this.configService.get<string>('SECRET_JWT_TOKEN'),
      });
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
}
