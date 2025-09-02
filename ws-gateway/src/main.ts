import './instrument';

import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';

import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService: ConfigService = app.get(ConfigService);
  const rabbitMQUser = configService.get<string>('RABBITMQ_USER');
  const rabbitMQPass = configService.get<string>('RABBITMQ_PASS');
  const rabbitMQHost = configService.get<string>('RABBITMQ_HOST');
  const rabbitMQPort = configService.get<string>('RABBITMQ_PORT');

  app.connectMicroservice({
    transport: Transport.RMQ,
    options: {
      urls: [`amqp://${rabbitMQUser}:${rabbitMQPass}@${rabbitMQHost}:${rabbitMQPort}`],
      queue: 'websocket_queue',
      queueOptions: {
        durable: true,
      },
      prefetchCount: 50,
      noAck: true,
      persistent: true,
      socketOptions: {
        consumerCount: 4,
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3002);
}

bootstrap();
