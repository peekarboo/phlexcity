import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { DataSource } from 'typeorm';

export type DatabaseStatus = 'up' | 'down';

@Injectable()
export class DatabaseService implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(DatabaseService.name);
  private connecting?: Promise<boolean>;
  private lastError?: string;

  constructor(private readonly dataSource: DataSource) {}

  onApplicationBootstrap(): void {
    // Connect in the background so a stopped database never blocks startup.
    void this.connect();
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.dataSource.isInitialized) {
      await this.dataSource.destroy();
    }
  }

  /** Returns 'up' when PostgreSQL answers a trivial query, otherwise 'down'. */
  async status(): Promise<DatabaseStatus> {
    if (!(await this.connect())) {
      return 'down';
    }
    try {
      await this.dataSource.query('SELECT 1');
      return 'up';
    } catch {
      return 'down';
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
        const message = error instanceof Error ? error.message : String(error);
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
