import type { INestApplication } from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { AppConfigService } from './config/app-config.service';
import { REQUEST_ID_HEADER, requestIdMiddleware } from './logging/request-id.middleware';

export const API_PREFIX = 'api';

/**
 * HTTP setup shared by main.ts and the e2e tests. Call before app.init()/listen().
 * Validation and error handling are wired in AppModule.
 */
export function setupApp(app: INestApplication): void {
  // Must run before init() so it precedes the body parser.
  app.use(requestIdMiddleware);
  app.useLogger(app.get(Logger));
  app.setGlobalPrefix(API_PREFIX);
  app.enableCors({
    origin: app.get(AppConfigService).corsOrigins,
    exposedHeaders: [REQUEST_ID_HEADER],
  });
  app.enableShutdownHooks();
}
