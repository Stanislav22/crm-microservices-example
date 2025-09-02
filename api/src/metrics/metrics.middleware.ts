import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

import { MetricsService } from './metrics.service';

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  constructor(private readonly metricsService: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Skip metrics endpoint to avoid circular reporting
    if (req.path === '/metrics') {
      return next();
    }

    const startTime = Date.now();
    const path = req.path;
    const method = req.method;

    // Track the API call immediately
    this.metricsService.recordApiCall(path, method);

    // Record response time on response finish
    res.on('finish', () => {
      const duration = (Date.now() - startTime) / 1000; // Convert to seconds

      this.metricsService.recordResponseTime(path, method, res.statusCode, duration);
    });

    next();
  }
}
