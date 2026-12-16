import type { DataSource } from 'typeorm';
import { DatabaseService } from './database.service';

function fakeDataSource(options: {
  initialized?: boolean;
  initialize?: () => Promise<unknown>;
  migrations?: string[];
  query?: (sql: string) => unknown;
}): DataSource {
  const source = {
    isInitialized: options.initialized ?? true,
    initialize: jest.fn(async () => {
      await (options.initialize?.() ?? Promise.resolve());
      source.isInitialized = true;
    }),
    destroy: jest.fn(),
    migrations: (options.migrations ?? []).map((name) => ({ name })),
    query: jest.fn(async (sql: string) => options.query?.(sql) ?? [{ '?column?': 1 }]),
  };
  return source as unknown as DataSource;
}

describe('DatabaseService', () => {
  it('reports down when the connection fails', async () => {
    const service = new DatabaseService(
      fakeDataSource({
        initialized: false,
        initialize: () => Promise.reject(new Error('connect ECONNREFUSED')),
      }),
    );
    jest.spyOn(service['logger'], 'warn').mockImplementation(() => undefined);

    await expect(service.status()).resolves.toBe('down');
    await expect(service.readiness()).resolves.toEqual({
      database: { status: 'down', error: 'connect ECONNREFUSED' },
      migrations: { status: 'unknown', pending: [] },
    });
  });

  it('is ready when connected and no migrations are registered', async () => {
    const service = new DatabaseService(fakeDataSource({}));
    const readiness = await service.readiness();
    expect(readiness.database.status).toBe('up');
    expect(readiness.migrations).toEqual({ status: 'up', pending: [] });
  });

  it('lists migrations the database has not applied', async () => {
    const service = new DatabaseService(
      fakeDataSource({
        migrations: ['Init1700000000000', 'AddThing1700000000001'],
        query: (sql) =>
          sql.includes('to_regclass') ? [{ exists: true }] : [{ name: 'Init1700000000000' }],
      }),
    );
    await expect(service.pendingMigrations()).resolves.toEqual(['AddThing1700000000001']);
    expect((await service.readiness()).migrations.status).toBe('pending');
  });

  it('treats every migration as pending when the migrations table is missing', async () => {
    const service = new DatabaseService(
      fakeDataSource({
        migrations: ['Init1700000000000'],
        query: (sql) => (sql.includes('to_regclass') ? [{ exists: false }] : []),
      }),
    );
    await expect(service.pendingMigrations()).resolves.toEqual(['Init1700000000000']);
  });
});
