import { Test } from '@nestjs/testing';
import type { Response } from 'express';
import { AppConfigService } from '../config/app-config.service';
import { DatabaseService, type DatabaseReadiness } from '../database/database.service';
import { HealthController } from './health.controller';

async function controllerWith(
  database: Partial<DatabaseService>,
  isProduction = false,
): Promise<HealthController> {
  const moduleRef = await Test.createTestingModule({
    controllers: [HealthController],
    providers: [
      { provide: DatabaseService, useValue: database },
      { provide: AppConfigService, useValue: { isProduction } },
    ],
  }).compile();
  return moduleRef.get(HealthController);
}

const fakeResponse = () => ({ status: jest.fn() }) as unknown as Response & { status: jest.Mock };

describe('HealthController', () => {
  it('reports ok together with the database status', async () => {
    const controller = await controllerWith({ status: async () => 'up' });
    const result = await controller.check();

    expect(result).toMatchObject({ status: 'ok', service: 'phlexcity-api', database: 'up' });
    expect(new Date(result.timestamp).toString()).not.toBe('Invalid Date');
  });

  it('is ready when the database is up and migrations are applied', async () => {
    const checks: DatabaseReadiness = {
      database: { status: 'up', latencyMs: 1 },
      migrations: { status: 'up', pending: [] },
    };
    const controller = await controllerWith({ readiness: async () => checks });
    const res = fakeResponse();

    await expect(controller.ready(res)).resolves.toMatchObject({ status: 'ready', checks });
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('is not ready while migrations are pending', async () => {
    const controller = await controllerWith({
      readiness: async () => ({
        database: { status: 'up', latencyMs: 1 },
        migrations: { status: 'pending', pending: ['Init1700000000000'] },
      }),
    });
    const res = fakeResponse();

    await expect(controller.ready(res)).resolves.toMatchObject({ status: 'not_ready' });
    expect(res.status).toHaveBeenCalledWith(503);
  });

  it('hides database error text in production', async () => {
    const controller = await controllerWith(
      {
        readiness: async () => ({
          database: { status: 'down', error: 'password authentication failed for user "x"' },
          migrations: { status: 'unknown', pending: [] },
        }),
      },
      true,
    );
    const result = await controller.ready(fakeResponse());
    expect(result.checks.database.error).toBe('unavailable');
  });
});
