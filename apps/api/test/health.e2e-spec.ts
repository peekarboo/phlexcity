import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DatabaseService, type DatabaseReadiness } from '../src/database/database.service';
import { createTestApp } from './utils/create-test-app';

describe('Health endpoints (e2e)', () => {
  describe('with the real database service', () => {
    let app: INestApplication;

    beforeAll(async () => {
      app = await createTestApp();
    });
    afterAll(async () => {
      await app?.close();
    });

    // Passes whether or not PostgreSQL is running.
    it('GET /api/health returns 200 with service status', async () => {
      const response = await request(app.getHttpServer()).get('/api/health').expect(200);
      expect(response.body).toMatchObject({ status: 'ok', service: 'phlexcity-api' });
      expect(['up', 'down']).toContain(response.body.database);
    });

    it('allows the frontend origin via CORS and exposes the request id', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/health')
        .set('Origin', 'http://localhost:5173')
        .expect(200);
      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
      expect(response.headers['access-control-expose-headers']).toMatch(/x-request-id/i);
    });

    it('echoes a well-formed X-Request-Id and generates one otherwise', async () => {
      const echoed = await request(app.getHttpServer())
        .get('/api/health')
        .set('X-Request-Id', 'abc-123');
      expect(echoed.headers['x-request-id']).toBe('abc-123');

      const generated = await request(app.getHttpServer())
        .get('/api/health')
        .set('X-Request-Id', 'not valid!');
      expect(generated.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
    });
  });

  describe('readiness', () => {
    const readinessWith = async (checks: DatabaseReadiness) =>
      createTestApp({
        override: (builder) =>
          builder.overrideProvider(DatabaseService).useValue({
            status: async () => checks.database.status,
            readiness: async () => checks,
          }),
      });

    it('GET /api/health/ready returns 200 when the database is ready', async () => {
      const app = await readinessWith({
        database: { status: 'up', latencyMs: 2 },
        migrations: { status: 'up', pending: [] },
      });
      const response = await request(app.getHttpServer()).get('/api/health/ready').expect(200);
      expect(response.body).toMatchObject({
        status: 'ready',
        checks: { database: { status: 'up' } },
      });
      await app.close();
    });

    it('GET /api/health/ready returns 503 when the database is down', async () => {
      const app = await readinessWith({
        database: { status: 'down', error: 'connect ECONNREFUSED' },
        migrations: { status: 'unknown', pending: [] },
      });
      const response = await request(app.getHttpServer()).get('/api/health/ready').expect(503);
      expect(response.body).toMatchObject({ status: 'not_ready' });
      await app.close();
    });
  });
});
