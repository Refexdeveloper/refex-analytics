'use strict';

const { Client } = require('pg');

async function main() {
  const password = process.env.PGPASSWORD || '';
  if (!password) {
    console.error('PGPASSWORD required');
    process.exit(2);
  }
  const host = process.env.PGHOST || '35.244.29.167';
  const useSsl = String(process.env.PGSSL || '').toLowerCase() === 'true'
    || (!['127.0.0.1', 'localhost'].includes(host) && process.env.PGSSL !== 'false');
  const client = new Client({
    host,
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password,
    database: process.env.PGDATABASE || 'engagement_reporting',
    ssl: useSsl ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: 20000,
  });
  try {
    await client.connect();
    const mirror = await client.query(
      `SELECT to_regclass('kissflow_mirror.item')::text AS mirror_table`,
    );
    const counts = await client.query(
      `SELECT application_id, count(*)::int AS n
       FROM kissflow_mirror.item
       WHERE COALESCE(is_deleted, false) = false
       GROUP BY 1
       ORDER BY n DESC
       LIMIT 10`,
    );
    console.log(JSON.stringify({
      ok: true,
      mirror_table: mirror.rows[0]?.mirror_table || null,
      top_apps: counts.rows,
    }, null, 2));
    await client.end();
  } catch (err) {
    console.error(JSON.stringify({ ok: false, error: String(err.message || err) }));
    process.exit(1);
  }
}

main();
