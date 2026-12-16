#!/usr/bin/env node
// Manages a project-local PostgreSQL cluster in ./.pgdata using the PostgreSQL
// binaries already installed on the machine. No Docker, no network access.
//
//   node scripts/local-db.mjs init     create the cluster, role and database
//   node scripts/local-db.mjs start    start the server
//   node scripts/local-db.mjs stop     stop the server
//   node scripts/local-db.mjs status   show server status
//
// Connection settings come from apps/api/.env (falling back to .env.example).
// Set PG_BIN to the directory holding pg_ctl if it cannot be found automatically.

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(root, '.pgdata');
const apiDir = path.join(root, 'apps', 'api');

for (const file of ['.env', '.env.example']) {
  const envPath = path.join(apiDir, file);
  if (existsSync(envPath)) {
    process.loadEnvFile(envPath); // never overrides variables already set
    break;
  }
}

const db = {
  port: process.env.DB_PORT ?? '5432',
  user: process.env.DB_USER ?? 'phlexcity',
  password: process.env.DB_PASSWORD || undefined,
  name: process.env.DB_NAME ?? 'phlexcity',
};

function findBinDir() {
  const candidates = [];
  if (process.env.PG_BIN) candidates.push(process.env.PG_BIN);
  for (const dir of (process.env.PATH ?? '').split(path.delimiter)) candidates.push(dir);
  // Debian/Ubuntu keep server binaries outside PATH.
  const debian = '/usr/lib/postgresql';
  if (existsSync(debian)) {
    for (const version of readdirSync(debian).sort((a, b) => Number(b) - Number(a))) {
      candidates.push(path.join(debian, version, 'bin'));
    }
  }
  candidates.push('/usr/pgsql/bin', '/opt/homebrew/bin', '/usr/local/bin');
  const found = candidates.find((dir) => dir && existsSync(path.join(dir, 'pg_ctl')));
  if (!found) {
    console.error('Could not find pg_ctl. Set PG_BIN to the PostgreSQL bin directory.');
    process.exit(1);
  }
  return found;
}

const bin = findBinDir();
const tool = (name) => path.join(bin, name);
const run = (name, args) => execFileSync(tool(name), args, { stdio: 'inherit' });
const psql = (sql) =>
  execFileSync(
    tool('psql'),
    ['-h', 'localhost', '-p', db.port, '-U', 'postgres', '-d', 'postgres', '-tAc', sql],
    { encoding: 'utf8' },
  ).trim();
const isRunning = () =>
  spawnSync(tool('pg_ctl'), ['-D', dataDir, 'status'], { stdio: 'ignore' }).status === 0;

function start() {
  if (isRunning()) {
    console.log('PostgreSQL is already running.');
    return;
  }
  // The socket lives in .pgdata so no system directory needs to be writable.
  run('pg_ctl', [
    '-D',
    dataDir,
    '-l',
    path.join(dataDir, 'server.log'),
    '-o',
    `-p ${db.port} -k ${dataDir} -c listen_addresses=localhost`,
    '-w',
    'start',
  ]);
}

const command = process.argv[2];

switch (command) {
  case 'init': {
    if (!existsSync(path.join(dataDir, 'PG_VERSION'))) {
      // Trust auth is for this local development cluster only.
      run('initdb', ['-D', dataDir, '-U', 'postgres', '--auth=trust', '-E', 'UTF8']);
    }
    start();
    const literal = (value) => `'${value.replaceAll("'", "''")}'`;
    const ident = (value) => `"${value.replaceAll('"', '""')}"`;
    if (psql(`SELECT 1 FROM pg_roles WHERE rolname = ${literal(db.user)}`) !== '1') {
      const password = db.password ? ` PASSWORD ${literal(db.password)}` : '';
      psql(`CREATE ROLE ${ident(db.user)} LOGIN${password}`);
    }
    if (psql(`SELECT 1 FROM pg_database WHERE datname = ${literal(db.name)}`) !== '1') {
      psql(`CREATE DATABASE ${ident(db.name)} OWNER ${ident(db.user)}`);
    }
    console.log(`Database "${db.name}" ready on localhost:${db.port} (user "${db.user}").`);
    break;
  }
  case 'start':
    start();
    break;
  case 'stop':
    if (isRunning()) run('pg_ctl', ['-D', dataDir, '-w', 'stop']);
    else console.log('PostgreSQL is not running.');
    break;
  case 'status':
    console.log(isRunning() ? `Running on port ${db.port}.` : 'Not running.');
    break;
  default:
    console.error('Usage: node scripts/local-db.mjs <init|start|stop|status>');
    process.exit(1);
}
