import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { EnvironmentVariables, LogFormat, LogLevel } from './env.validation';
import { NodeEnv } from './env.validation';

export interface DatabaseSettings {
  host: string;
  port: number;
  user: string;
  password?: string;
  name: string;
  ssl: boolean;
  logging: boolean;
  migrationsRun: boolean;
  connectTimeoutMs: number;
}

/** Typed, validated access to configuration. Prefer this over reading process.env. */
@Injectable()
export class AppConfigService {
  constructor(private readonly config: ConfigService<EnvironmentVariables, true>) {}

  get nodeEnv(): NodeEnv {
    return this.config.get('NODE_ENV', { infer: true });
  }

  get isProduction(): boolean {
    return this.nodeEnv === NodeEnv.Production;
  }

  get port(): number {
    return this.config.get('PORT', { infer: true });
  }

  get corsOrigins(): string[] {
    return this.config
      .get('CORS_ORIGIN', { infer: true })
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
  }

  get logLevel(): LogLevel {
    return this.config.get('LOG_LEVEL', { infer: true });
  }

  get logFormat(): LogFormat {
    return (
      this.config.get('LOG_FORMAT', { infer: true }) ?? (this.isProduction ? 'json' : 'pretty')
    );
  }

  get database(): DatabaseSettings {
    return databaseSettingsFrom({
      DB_HOST: this.config.get('DB_HOST', { infer: true }),
      DB_PORT: this.config.get('DB_PORT', { infer: true }),
      DB_USER: this.config.get('DB_USER', { infer: true }),
      DB_PASSWORD: this.config.get('DB_PASSWORD', { infer: true }),
      DB_NAME: this.config.get('DB_NAME', { infer: true }),
      DB_SSL: this.config.get('DB_SSL', { infer: true }),
      DB_LOGGING: this.config.get('DB_LOGGING', { infer: true }),
      DB_MIGRATIONS_RUN: this.config.get('DB_MIGRATIONS_RUN', { infer: true }),
      DB_CONNECT_TIMEOUT_MS: this.config.get('DB_CONNECT_TIMEOUT_MS', { infer: true }),
    });
  }
}

type DatabaseEnv = Pick<
  EnvironmentVariables,
  | 'DB_HOST'
  | 'DB_PORT'
  | 'DB_USER'
  | 'DB_PASSWORD'
  | 'DB_NAME'
  | 'DB_SSL'
  | 'DB_LOGGING'
  | 'DB_MIGRATIONS_RUN'
  | 'DB_CONNECT_TIMEOUT_MS'
>;

export function databaseSettingsFrom(env: DatabaseEnv): DatabaseSettings {
  return {
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    name: env.DB_NAME,
    ssl: env.DB_SSL,
    logging: env.DB_LOGGING,
    migrationsRun: env.DB_MIGRATIONS_RUN,
    connectTimeoutMs: env.DB_CONNECT_TIMEOUT_MS,
  };
}
