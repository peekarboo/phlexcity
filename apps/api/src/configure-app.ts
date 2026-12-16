import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/** Shared HTTP setup, used by main.ts and the e2e tests. */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);
  const origins = config
    .get<string>('CORS_ORIGIN', 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.setGlobalPrefix('api');
  app.enableCors({ origin: origins });
  app.enableShutdownHooks();
}
