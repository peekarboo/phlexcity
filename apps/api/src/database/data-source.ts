// Entry point for the TypeORM CLI (migrations). Not imported by the application.
import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DataSource } from 'typeorm';
import { databaseSettingsFrom } from '../config/app-config.service';
import { validateEnv } from '../config/env.validation';
import { buildDataSourceOptions } from './database.options';

// Same file the app reads: apps/api/.env. Values already in the environment win.
const envFile = resolve(__dirname, '..', '..', '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

export default new DataSource(
  buildDataSourceOptions(databaseSettingsFrom(validateEnv(process.env))),
);
