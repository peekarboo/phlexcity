// Runs before every test file: deterministic config, quiet logs, no local .env.
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.LOG_FORMAT = 'json';
process.env.DB_CONNECT_TIMEOUT_MS ??= '1000';
