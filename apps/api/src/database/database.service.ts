import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { MIGRATIONS_TABLE } from './database.options';

export type DatabaseStatus = 'up' | 'down';

export interface DatabaseReadiness {
  database: { status: DatabaseStatus; latencyMs?: number; error?: string };
  migrations: { status: 'up' | 'pending' | 'unknown'; pending: string[] };
}

/**
 * Owns the PostgreSQL connection lifecycle. The API never fails to start because
 * the database is unavailable: it connects in the background and retries on demand.
 */
@Injectable()
export class DatabaseService implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(DatabaseService.name);
  private connecting?: Promise<boolean>;
  private lastError?: string;

  constructor(private readonly dataSource: DataSource) {}

  onApplicationBootstrap(): void {
    void this.connect();
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.dataSource.isInitialized) {
      await this.dataSource.destroy();
    }
  }

  /** Liveness-level check: 'up' when PostgreSQL answers a trivial query. */
  async status(): Promise<DatabaseStatus> {
    return (await this.ping()).ok ? 'up' : 'down';
  }

  /** Readiness check: database reachable and no registered migration left to apply. */
  async readiness(): Promise<DatabaseReadiness> {
    const ping = await this.ping();
    if (!ping.ok) {
      return {
        database: { status: 'down', error: ping.error },
        migrations: { status: 'unknown', pending: [] },
      };
    }
    try {
      const pending = await this.pendingMigrations();
      return {
        database: { status: 'up', latencyMs: ping.latencyMs },
        migrations: { status: pending.length === 0 ? 'up' : 'pending', pending },
      };
    } catch (error) {
      this.logger.warn(`Could not read migration state: ${messageOf(error)}`);
      return {
        database: { status: 'up', latencyMs: ping.latencyMs },
        migrations: { status: 'unknown', pending: [] },
      };
    }
  }

  /** Names of migrations known to the app that the database has not recorded as applied. */
  async pendingMigrations(): Promise<string[]> {
    const known = this.dataSource.migrations.map(
      (migration) => migration.name ?? migration.constructor.name,
    );
    if (known.length === 0) return [];

    // Read-only: does not create the migrations table if it is missing.
    const [{ exists }] = (await this.dataSource.query(
      'SELECT to_regclass($1) IS NOT NULL AS exists',
      [MIGRATIONS_TABLE],
    )) as [{ exists: boolean }];
    if (!exists) return known;

    const rows = (await this.dataSource.query(`SELECT name FROM "${MIGRATIONS_TABLE}"`)) as {
      name: string;
    }[];
    const applied = new Set(rows.map((row) => row.name));
    return known.filter((name) => !applied.has(name));
  }

  private async ping(): Promise<{ ok: true; latencyMs: number } | { ok: false; error: string }> {
    if (!(await this.connect())) {
      return { ok: false, error: this.lastError ?? 'not connected' };
    }
    const started = performance.now();
    try {
      await this.dataSource.query('SELECT 1');
      return { ok: true, latencyMs: Math.round(performance.now() - started) };
    } catch (error) {
      return { ok: false, error: messageOf(error) };
    }
  }

  private connect(): Promise<boolean> {
    if (this.dataSource.isInitialized) {
      return Promise.resolve(true);
    }
    this.connecting ??= this.dataSource
      .initialize()
      .then(() => {
        this.logger.log('Connected to PostgreSQL');
        this.lastError = undefined;
        return true;
      })
      .catch((error: unknown) => {
        const message = messageOf(error);
        // Log each distinct failure once instead of on every health check.
        if (message !== this.lastError) {
          this.logger.warn(`PostgreSQL unavailable: ${message}`);
          this.lastError = message;
        }
        return false;
      })
      .finally(() => {
        this.connecting = undefined;
      });
    return this.connecting;
  }
}

function messageOf(error: unknown): string {
  if (error instanceof AggregateError && error.errors.length > 0) {
    return messageOf(error.errors[0]);
  }
  return error instanceof Error ? error.message || error.name : String(error);
}
