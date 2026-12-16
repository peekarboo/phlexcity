#!/usr/bin/env node
// Thin wrapper around the TypeORM CLI so migrations are addressed by name only.
//
//   npm run migration:create -- AddRooms      empty migration to fill in by hand
//   npm run migration:generate -- AddRooms    diff entities against the database
//   npm run migration:run | migration:revert | migration:show

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cli = require.resolve('typeorm/cli-ts-node-commonjs.js');
const dataSource = ['-d', 'src/database/data-source.ts'];
const [command, name] = process.argv.slice(2);

const needsName = command === 'create' || command === 'generate';
if (needsName && !/^[A-Za-z][A-Za-z0-9]*$/.test(name ?? '')) {
  console.error(`Usage: npm run migration:${command} -- <PascalCaseName>`);
  process.exit(1);
}

const args = {
  create: ['migration:create', `src/database/migrations/${name}`],
  generate: ['migration:generate', ...dataSource, '--pretty', `src/database/migrations/${name}`],
  run: ['migration:run', ...dataSource],
  revert: ['migration:revert', ...dataSource],
  show: ['migration:show', ...dataSource],
}[command];

if (!args) {
  console.error('Usage: node scripts/migration.mjs <create|generate|run|revert|show> [Name]');
  process.exit(1);
}

const result = spawnSync(process.execPath, [cli, ...args], { stdio: 'inherit' });
process.exit(result.status ?? 1);
