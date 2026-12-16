import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import type { DatabaseSettings } from '../config/app-config.service';

export const MIGRATIONS_TABLE = 'typeorm_migrations';

/**
 * TypeORM options shared by the NestJS app and the migration CLI.
 *
 * - Entities are discovered from `*.entity.ts|js` files. None exist yet.
 * - Migrations live in src/database/migrations and are never generated or run implicitly,
 *   unless DB_MIGRATIONS_RUN=true.
 * - `synchronize` is always off: schema changes go through migrations only.
 */
export function buildDataSourceOptions(db: DatabaseSettings): DataSourceOptions {
  return {
    type: 'postgres',
    host: db.host,
    port: db.port,
    username: db.user,
    password: db.password,
    database: db.name,
    ssl: db.ssl ? { rejectUnauthorized: true } : false,
    entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
    migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
    migrationsTableName: MIGRATIONS_TABLE,
    migrationsRun: db.migrationsRun,
    synchronize: false,
    logging: db.logging,
    extra: { connectionTimeoutMillis: db.connectTimeoutMs },
  };
}
