import { EnvironmentValidationError, NodeEnv, validateEnv } from './env.validation';

describe('validateEnv', () => {
  it('applies defaults when nothing is set', () => {
    const env = validateEnv({});
    expect(env).toMatchObject({
      NODE_ENV: NodeEnv.Development,
      PORT: 3000,
      DB_HOST: 'localhost',
      DB_PORT: 5432,
      DB_SSL: false,
      DB_MIGRATIONS_RUN: false,
    });
    expect(env.DB_PASSWORD).toBeUndefined();
  });

  it('converts numbers and booleans from strings', () => {
    const env = validateEnv({ PORT: '4000', DB_PORT: '5433', DB_SSL: 'true', DB_LOGGING: '0' });
    expect(env).toMatchObject({ PORT: 4000, DB_PORT: 5433, DB_SSL: true, DB_LOGGING: false });
  });

  it('treats an empty password as not set', () => {
    expect(validateEnv({ DB_PASSWORD: '' }).DB_PASSWORD).toBeUndefined();
  });

  it('lists every invalid variable', () => {
    expect.assertions(3);
    try {
      validateEnv({ PORT: 'abc', NODE_ENV: 'staging', DB_SSL: 'maybe' });
    } catch (error) {
      expect(error).toBeInstanceOf(EnvironmentValidationError);
      const problems = (error as EnvironmentValidationError).problems.join('\n');
      expect(problems).toMatch(/PORT/);
      expect(problems).toMatch(/NODE_ENV[\s\S]*DB_SSL|DB_SSL[\s\S]*NODE_ENV/);
    }
  });
});
