import { Injectable, OnModuleInit } from '@nestjs/common';
import { metrics } from '@opentelemetry/api';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { NestInstrumentation } from '@opentelemetry/instrumentation-nestjs-core';
import { Resource } from '@opentelemetry/resources';
import { MeterProvider } from '@opentelemetry/sdk-metrics';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

@Injectable()
export class MetricsService implements OnModuleInit {
  private prometheusExporter: PrometheusExporter;

  private meterProvider: MeterProvider;

  private meter: any;

  // Expose metrics for use in other parts of the application
  public apiCounter: any;

  public responseTimeHistogram: any;

  public activeConnectionsGauge: any;

  constructor() {
    // Initialize OpenTelemetry with Prometheus exporter
    this.prometheusExporter = new PrometheusExporter({
      port: 9464,
      endpoint: '/metrics',
    });

    // Create a resource that defines your service
    const resource = Resource.default().merge(
      new Resource({
        [SemanticResourceAttributes.SERVICE_NAME]: 'crm-api',
        [SemanticResourceAttributes.SERVICE_VERSION]: '1.0.0',
      }),
    );

    // Create and register MeterProvider with the resource
    this.meterProvider = new MeterProvider({
      resource: resource,
    });

    this.meterProvider.addMetricReader(this.prometheusExporter);

    // Set the global MeterProvider
    metrics.setGlobalMeterProvider(this.meterProvider);

    // Create and register metrics
    this.initializeMetrics();
  }

  onModuleInit() {
    // Register NestJS instrumentation
    registerInstrumentations({
      instrumentations: [new NestInstrumentation()],
      meterProvider: this.meterProvider,
    });

    // Record some initial metrics to verify setup
    this.recordInitialMetrics();
  }

  private initializeMetrics() {
    this.meter = metrics.getMeter('crm-api-metrics');

    // Example counter for tracking API calls
    this.apiCounter = this.meter.createCounter('api_calls_total', {
      description: 'Total number of API calls',
      unit: '1',
    });

    // Example histogram for tracking response time
    this.responseTimeHistogram = this.meter.createHistogram('http_response_time_seconds', {
      description: 'HTTP response time in seconds',
      unit: 's',
    });

    // Example gauge for tracking active connections
    this.activeConnectionsGauge = this.meter.createObservableGauge('active_connections', {
      description: 'Number of active connections',
      unit: '1',
    });

    // Register a callback to update the gauge value
    this.meter.addBatchObservableCallback(
      observableResult => {
        observableResult.observe(
          this.activeConnectionsGauge,
          Math.floor(Math.random() * 100), // Simulated value between 0-100
          { source: 'simulation' },
        );
      },
      [this.activeConnectionsGauge],
    );
  }

  private recordInitialMetrics() {
    this.apiCounter.add(1, { path: '/startup', method: 'SYSTEM' });
    this.responseTimeHistogram.record(0.1, {
      path: '/startup',
      method: 'SYSTEM',
      status_code: '200',
    });
  }

  // Methods to record metrics from middleware or other services
  recordApiCall(path: string, method: string) {
    this.apiCounter.add(1, { path, method });
  }

  recordResponseTime(path: string, method: string, statusCode: number, duration: number) {
    this.responseTimeHistogram.record(duration, {
      path,
      method,
      status_code: statusCode.toString(),
    });
  }
}
