import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AppConfigService } from '../config/app-config.service';
import {
  DatabaseService,
  type DatabaseReadiness,
  type DatabaseStatus,
} from '../database/database.service';

export interface HealthResponse {
  status: 'ok';
  service: 'phlexcity-api';
  database: DatabaseStatus;
  timestamp: string;
}

export interface ReadinessResponse {
  status: 'ready' | 'not_ready';
  service: 'phlexcity-api';
  checks: DatabaseReadiness;
  timestamp: string;
}

@Controller('health')
export class HealthController {
  constructor(
    private readonly database: DatabaseService,
    private readonly config: AppConfigService,
  ) {}

  /** Liveness: always 200 while the process is serving requests. */
  @Get()
  async check(): Promise<HealthResponse> {
    return {
      status: 'ok',
      service: 'phlexcity-api',
      database: await this.database.status(),
      timestamp: new Date().toISOString(),
    };
  }

  /** Readiness: 200 when PostgreSQL is reachable and migrations are applied, otherwise 503. */
  @Get('ready')
  async ready(@Res({ passthrough: true }) res: Response): Promise<ReadinessResponse> {
    const checks = await this.database.readiness();
    // Driver error text can reveal hosts or users; keep it out of production responses.
    if (this.config.isProduction && checks.database.error) {
      checks.database.error = 'unavailable';
    }
    const ready = checks.database.status === 'up' && checks.migrations.status === 'up';
    res.status(ready ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE);
    return {
      status: ready ? 'ready' : 'not_ready',
      service: 'phlexcity-api',
      checks,
      timestamp: new Date().toISOString(),
    };
  }
}
