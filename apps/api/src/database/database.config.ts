import { ConfigService } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * PostgreSQL connection settings.
 *
 * No entities or migrations are registered yet; those arrive in later milestones.
 * `synchronize` stays off so TypeORM never creates or alters tables.
 * `manualInitialization` lets the API boot even when PostgreSQL is not running;
 * DatabaseService connects in the background and the health check reports the state.
 */
export function databaseConfig(config: ConfigService): TypeOrmModuleOptions {
  return {
    type: 'postgres',
    host: config.get<string>('DB_HOST', 'localhost'),
    port: Number(config.get<string>('DB_PORT', '5432')),
    username: config.get<string>('DB_USER', 'phlexcity'),
    // No default: credentials only ever come from the environment (apps/api/.env).
    password: config.get<string>('DB_PASSWORD'),
    database: config.get<string>('DB_NAME', 'phlexcity'),
    entities: [],
    migrations: [],
    synchronize: false,
    migrationsRun: false,
    logging: config.get<string>('DB_LOGGING', 'false') === 'true',
    manualInitialization: true,
    extra: { connectionTimeoutMillis: 3000 },
  };
}
