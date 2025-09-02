import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

interface ConnectionData {
  socketId: string;
  timestamp: number;
  clientInfo?: {
    ip?: string;
    userAgent?: string;
  };
}

@Injectable()
export class RedisService implements OnModuleInit {
  private redisClient: Redis;

  private readonly logger = new Logger(RedisService.name);

  private readonly KEYS = {
    connections: {
      user: (userId: string, socketId: string): string => `ws:connections:user:${userId}:socket:${socketId}`,
      userSockets: (userId: string): string => `ws:connections:user:${userId}:sockets`,
      task: (taskId: string, socketId: string): string => `ws:connections:task:${taskId}:socket:${socketId}`,
      taskSockets: (taskId: string): string => `ws:connections:task:${taskId}:sockets`,
    },
    notifications: {
      undelivered: (userId: string): string => `notifications:undelivered:${userId}`,
      delivered: (messageId: string, userId: string): string => `notifications:delivered:${messageId}:${userId}`,
    },
  };

  constructor(private configService: ConfigService) {}

  /**
   * Initialization of Redis connection at module startup
   */
  async onModuleInit(): Promise<void> {
    try {
      this.redisClient = new Redis({
        host: this.configService.get('REDIS_HOST'),
        port: this.configService.get('REDIS_PORT'),
        retryStrategy: (times): number => {
          const delay = Math.min(times * 50, 2000);

          this.logger.log(`Attempting to reconnect to Redis. Attempt ${times}, delay: ${delay}ms`);

          return delay;
        },
      });

      this.redisClient.on('error', error => {
        this.logger.error('Redis connection error:', error);
      });

      this.redisClient.on('connect', () => {
        this.logger.log('Successfully connected to Redis');
      });
    } catch (error) {
      this.logger.error('Failed to initialize Redis connection:', error);
      throw error;
    }
  }

  /**
   * Storing information about the user's WebSocket connection
   * @param userId - user ID
   * @param connectionData - connection data
   * @returns Promise<void>
   *
   * Example:
   * await redisService.storeConnection('user123', {
   *   socketId: 'socket789',
   *   timestamp: Date.now(),
   *   clientInfo: { ip: '127.0.0.1' }
   * });
   */
  async storeConnection(userId: string, connectionData: ConnectionData): Promise<void> {
    try {
      const socketKey = this.KEYS.connections.user(userId, connectionData.socketId);
      const userSocketsKey = this.KEYS.connections.userSockets(userId);

      // Store connection data
      await this.redisClient.hmset(socketKey, {
        socketId: connectionData.socketId,
        timestamp: connectionData.timestamp.toString(),
        clientInfo: JSON.stringify(connectionData.clientInfo || {}),
      });

      // Add socket ID to user's set of active sockets
      await this.redisClient.sadd(userSocketsKey, connectionData.socketId);

      // Set TTL for both keys
      await this.redisClient.expire(socketKey, 86400);
      await this.redisClient.expire(userSocketsKey, 86400);

      this.logger.debug(`Stored connection data for user ${userId}, socket ${connectionData.socketId}`);
    } catch (error) {
      this.logger.error(`Failed to store connection data for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Getting information about the user's connection
   * @param userId - user ID
   * @param socketId - socket ID
   * @returns Promise<ConnectionData | null>
   */
  async getConnection(userId: string, socketId: string): Promise<ConnectionData | null> {
    try {
      const key = this.KEYS.connections.user(userId, socketId);

      const data = await this.redisClient.hgetall(key);

      if (!Object.keys(data).length) {
        return null;
      }

      return {
        socketId: data.socketId,
        timestamp: parseInt(data.timestamp, 10),
        clientInfo: JSON.parse(data.clientInfo),
      };
    } catch (error) {
      this.logger.error(`Failed to get connection data for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Deleting user connection information
   * @param userId - user ID
   * @returns Promise<void>
   */
  async removeConnection(userId: string, socketId: string): Promise<void> {
    try {
      const socketKey = this.KEYS.connections.user(userId, socketId);
      const userSocketsKey = this.KEYS.connections.userSockets(userId);

      await this.redisClient.del(socketKey);
      await this.redisClient.srem(userSocketsKey, socketId);

      this.logger.debug(`Removed connection data for user ${userId}, socket ${socketId}`);
    } catch (error) {
      this.logger.error(`Failed to remove connection data for user ${userId}:`, error);
      throw error;
    }
  }

  async getAllConnections(userId: string): Promise<ConnectionData[]> {
    try {
      const userSocketsKey = this.KEYS.connections.userSockets(userId);
      const socketIds = await this.redisClient.smembers(userSocketsKey);

      const connections: ConnectionData[] = [];

      for (const socketId of socketIds) {
        const socketKey = this.KEYS.connections.user(userId, socketId);
        const data = await this.redisClient.hgetall(socketKey);

        if (Object.keys(data).length) {
          connections.push({
            socketId: data.socketId,
            timestamp: parseInt(data.timestamp, 10),
            clientInfo: JSON.parse(data.clientInfo),
          });
        }
      }

      return connections;
    } catch (error) {
      this.logger.error(`Failed to get connections for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Subscribe user to task comments
   * @param userId - user ID
   * @param socketId - socket ID
   * @param taskId - task ID
   * @returns Promise<void>
   */
  async subscribeToTask(userId: string, socketId: string, taskId: string): Promise<void> {
    try {
      const taskConnectionKey = this.KEYS.connections.task(taskId, socketId);
      const taskSocketsKey = this.KEYS.connections.taskSockets(taskId);

      // Store connection data for this task
      await this.redisClient.hmset(taskConnectionKey, {
        userId,
        socketId,
        timestamp: Date.now().toString(),
      });

      // Add socket ID to task's set of active subscribers
      await this.redisClient.sadd(taskSocketsKey, socketId);

      // Set TTL for both keys
      await this.redisClient.expire(taskConnectionKey, 86400); // 24 hours
      await this.redisClient.expire(taskSocketsKey, 86400);

      this.logger.debug(`User ${userId} subscribed to task ${taskId} with socket ${socketId}`);
    } catch (error) {
      this.logger.error(`Failed to subscribe user ${userId} to task ${taskId}:`, error);
      throw error;
    }
  }

  /**
   * Unsubscribe user from task comments
   * @param socketId - socket ID
   * @param taskId - task ID
   * @returns Promise<void>
   */
  async unsubscribeFromTask(socketId: string, taskId: string): Promise<void> {
    try {
      const taskConnectionKey = this.KEYS.connections.task(taskId, socketId);
      const taskSocketsKey = this.KEYS.connections.taskSockets(taskId);

      // Remove connection data
      await this.redisClient.del(taskConnectionKey);

      // Remove socket from task's set of subscribers
      await this.redisClient.srem(taskSocketsKey, socketId);

      this.logger.debug(`Socket ${socketId} unsubscribed from task ${taskId}`);
    } catch (error) {
      this.logger.error(`Failed to unsubscribe socket ${socketId} from task ${taskId}:`, error);
      throw error;
    }
  }

  /**
   * Get all subscribers to a task
   * @param taskId - task ID
   * @returns Promise<{userId: string, socketId: string}[]>
   */
  async getTaskSubscribers(taskId: string): Promise<{ userId: string; socketId: string }[]> {
    try {
      const taskSocketsKey = this.KEYS.connections.taskSockets(taskId);
      const socketIds = await this.redisClient.smembers(taskSocketsKey);

      const subscribers: { userId: string; socketId: string }[] = [];

      for (const socketId of socketIds) {
        const taskConnectionKey = this.KEYS.connections.task(taskId, socketId);
        const data = await this.redisClient.hgetall(taskConnectionKey);

        if (Object.keys(data).length) {
          subscribers.push({
            userId: data.userId,
            socketId: data.socketId,
          });
        }
      }

      return subscribers;
    } catch (error) {
      this.logger.error(`Failed to get subscribers for task ${taskId}:`, error);
      throw error;
    }
  }

  /**
   * Remove all task subscriptions for a given socket
   * @param socketId - socket ID
   * @returns Promise<void>
   */
  async removeSocketTaskSubscriptions(socketId: string): Promise<void> {
    try {
      // Use Redis scan to find all tasks this socket is subscribed to
      const stream = this.redisClient.scanStream({
        match: `ws:connections:task:*:socket:${socketId}`,
        count: 100,
      });

      stream.on('data', async (keys: string[]) => {
        for (const key of keys) {
          // Extract taskId from the key pattern: ws:connections:task:{taskId}:socket:{socketId}
          const parts = key.split(':');

          if (parts.length >= 4) {
            const taskId = parts[3];

            await this.unsubscribeFromTask(socketId, taskId);
          }
        }
      });

      stream.on('error', error => {
        this.logger.error(`Error removing task subscriptions for socket ${socketId}:`, error);
      });
    } catch (error) {
      this.logger.error(`Failed to remove task subscriptions for socket ${socketId}:`, error);
      throw error;
    }
  }

  getClient(): Redis | null {
    if (!this.redisClient) {
      this.logger.warn('⚠️ Redis клиент еще не инициализирован');

      return null;
    }

    return this.redisClient;
  }
}
