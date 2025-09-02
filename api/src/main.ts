import './instrument';

import * as v8 from 'node:v8';
import * as process from 'process';

import { UnprocessableEntityException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { useContainer } from 'class-validator';
import * as cookieParser from 'cookie-parser';
import * as express from 'express';

import { AppModule } from './app.module';
import { findErrorMessage } from './helpers/translate.helper';
import { globalApiMiddleware } from './middlewares/global.api.middleware';

import 'winston-daily-rotate-file';
import 'dotenv/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  useContainer(app.select(AppModule), { fallbackOnErrors: true });
  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps)
      if (!origin) return callback(null, true);

      // Allow specific origins
      if (origin === process.env.APP_FRONT_URL) return callback(null, true);

      // Otherwise, deny the request
      return callback(new Error('Not allowed by CORS'), false);
    },
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Accept, X-Auth-Type, Authorization, Sentry-Trace, Baggage',
    exposedHeaders: 'New-Authorization, Content-Disposition',
  });

  app.use(cookieParser());
  app.use(globalApiMiddleware);
  app.setGlobalPrefix('api');
  app.use('/storage', express.static('storage'));
  app.useGlobalPipes(
    new ValidationPipe({
      exceptionFactory: errors => {
        const result = errors.map(error => ({
          property: error.property,
          message: findErrorMessage(error),
        }));

        return new UnprocessableEntityException(result);
      },
      transform: true,
      whitelist: true,
    }),
  );

  setInterval(() => {
    const used = process.memoryUsage();

    console.log(
      `Memory usage: ${Math.round(used.heapUsed / 1024 / 1024)}MB / ${Math.round(
        used.heapTotal / 1024 / 1024,
      )}MB`,
    );

    const heapStats = v8.getHeapStatistics();
    const heapSizeLimit = Math.round(heapStats.heap_size_limit / 1024 / 1024);
    const totalHeapSize = Math.round(heapStats.total_heap_size / 1024 / 1024);
    const usedHeapSize = Math.round(heapStats.used_heap_size / 1024 / 1024);

    console.log(
      `Heap stats: Used ${usedHeapSize}MB / Total ${totalHeapSize}MB / Limit ${heapSizeLimit}MB`,
    );
  }, 30000);

  await app.listen(3000);
}

bootstrap();
