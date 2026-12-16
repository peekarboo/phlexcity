import { Controller, Get } from '@nestjs/common';
import { DatabaseService, type DatabaseStatus } from '../database/database.service';

export interface HealthResponse {
  status: 'ok';
  service: 'phlexcity-api';
  database: DatabaseStatus;
  timestamp: string;
}

@Controller('health')
export class HealthController {
  constructor(private readonly database: DatabaseService) {}

  @Get()
  async check(): Promise<HealthResponse> {
    return {
      status: 'ok',
      service: 'phlexcity-api',
      database: await this.database.status(),
      timestamp: new Date().toISOString(),
    };
  }
}
