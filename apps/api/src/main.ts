import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { AppConfigService } from './config/app-config.service';
import { EnvironmentValidationError, validateEnv } from './config/env.validation';
import { API_PREFIX, setupApp } from './setup-app';

/**
 * Fail fast with a readable message on bad configuration, before Nest starts.
 * ConfigModule validates again (same rules) and remains the source of config values.
 */
function checkEnvironment(): void {
  const envFile = resolve(__dirname, '..', '.env');
  if (existsSync(envFile)) process.loadEnvFile(envFile); // never overrides real env vars
  try {
    validateEnv(process.env);
  } catch (error) {
    if (error instanceof EnvironmentValidationError) {
      console.error(error.message);
      process.exit(1);
    }
    throw error;
  }
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  setupApp(app);

  const port = app.get(AppConfigService).port;
  await app.listen(port);
  app
    .get(Logger)
    .log(`Phlexcity API listening on http://localhost:${port}/${API_PREFIX}`, 'Bootstrap');
}

checkEnvironment();
void bootstrap();
