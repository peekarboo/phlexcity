import { Test } from '@nestjs/testing';
import { DatabaseService } from '../database/database.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('reports ok together with the database status', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: DatabaseService, useValue: { status: async () => 'up' } }],
    }).compile();

    const result = await moduleRef.get(HealthController).check();

    expect(result).toMatchObject({ status: 'ok', service: 'phlexcity-api', database: 'up' });
    expect(new Date(result.timestamp).toString()).not.toBe('Invalid Date');
  });
});
