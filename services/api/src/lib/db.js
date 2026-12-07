'use strict';

/**
 * Postgres pool for kissflow_mirror (standard PG host / DATABASE_URL only).
 * No Cloud SQL connector / unix-socket mount paths.
 */

const { Pool } = require('pg');

let pool = null;

function resolvePassword() {
  const value = process.env.PGPASSWORD ?? process.env.PG_PASS ?? '';
  return typeof value === 'string' ? value : String(value);
}

function isDatabaseConfigured() {
  if (process.env.SKIP_DATABASE === 'true') return false;
  if (String(process.env.DATABASE_URL || '').trim()) return true;
  return Boolean(process.env.PGPASSWORD || process.env.PG_PASS || process.env.PG_CONNECT === 'true');
}

function poolOptions(extra = {}) {
  const statementTimeoutMs = Math.max(5000, Number(process.env.PG_STATEMENT_TIMEOUT_MS || 30000));
  return {
    max: Math.max(2, Number(process.env.PG_POOL_MAX || 4)),
    idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS || 30000),
    connectionTimeoutMillis: Number(process.env.PG_CONNECT_TIMEOUT_MS || 20000),
    options: `-c statement_timeout=${statementTimeoutMs}`,
    ...extra,
  };
}

async function initDatabase() {
  if (pool) return pool;
  if (!isDatabaseConfigured()) return null;

  const connectionString = String(process.env.DATABASE_URL || '').trim();
  if (connectionString) {
    pool = guardPool(new Pool(poolOptions({ connectionString })));
    return pool;
  }

  pool = guardPool(new Pool(poolOptions({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: resolvePassword(),
    database: process.env.PGDATABASE || 'engagement_reporting',
  })));
  return pool;
}

function isDeadConnectionError(err) {
  const msg = String(err && err.message || '');
  const code = String(err && err.code || '');
  return code === 'ECONNRESET'
    || code === 'ENOENT'
    || code === '57P01'
    || code === '57P03'
    || code === 'ETIMEDOUT'
    || /terminat|not yet connected|Connection ended|ECONNRESET|server closed|TLS connection|timeout exceeded when trying to connect|connection timeout|ENOENT/i.test(msg);
}

function guardPool(nextPool) {
  nextPool.on('error', (err) => {
    console.error('[pg-pool] idle client error', err && err.message);
    if (isDeadConnectionError(err)) {
      resetPool().catch(() => undefined);
    }
  });
  return nextPool;
}

async function resetPool() {
  const oldPool = pool;
  pool = null;
  if (oldPool) {
    try { await oldPool.end(); } catch { /* ignore */ }
  }
  return initDatabase();
}

function getPool() {
  if (!pool) {
    throw Object.assign(new Error('DATABASE_NOT_INITIALIZED'), { code: 'DATABASE_NOT_INITIALIZED' });
  }
  return pool;
}

async function withPoolClient(fn) {
  await initDatabase();
  let client;
  try {
    client = await getPool().connect();
  } catch (err) {
    if (!isDeadConnectionError(err)) throw err;
    await resetPool();
    client = await getPool().connect();
  }
  try {
    return await fn(client);
  } finally {
    try { client.release(); } catch { /* ignore */ }
  }
}

async function checkConnection() {
  if (!isDatabaseConfigured()) {
    throw Object.assign(new Error('DATABASE_NOT_CONFIGURED'), { code: 'DATABASE_NOT_CONFIGURED' });
  }
  await withPoolClient(async (client) => {
    await client.query('SELECT 1');
  });
  return true;
}

module.exports = {
  getPool,
  initDatabase,
  checkConnection,
  isDatabaseConfigured,
  resolvePassword,
  resetPool,
  withPoolClient,
  isDeadConnectionError,
};
