import type { INestApplication, Type } from '@nestjs/common';
import { Test, type TestingModuleBuilder } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { setupApp } from '../../src/setup-app';

export interface TestAppOptions {
  /** Extra controllers mounted next to the real app (e.g. to exercise validation). */
  controllers?: Type<unknown>[];
  /** Hook to override providers before compiling. */
  override?: (builder: TestingModuleBuilder) => TestingModuleBuilder;
}

/** Boots the real AppModule with the production HTTP setup. PostgreSQL is not required. */
export async function createTestApp(options: TestAppOptions = {}): Promise<INestApplication> {
  let builder = Test.createTestingModule({
    imports: [AppModule],
    controllers: options.controllers ?? [],
  });
  if (options.override) builder = options.override(builder);

  const app = (await builder.compile()).createNestApplication({ bufferLogs: true });
  setupApp(app);
  await app.init();
  return app;
}
