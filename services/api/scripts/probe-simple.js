'use strict';
const { Client } = require('pg');

async function main() {
  const client = new Client({
    host: process.env.PGHOST || '127.0.0.1',
    port: Number(process.env.PGPORT || 5433),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || '',
    database: process.env.PGDATABASE || 'engagement_reporting',
    connectionTimeoutMillis: 15000,
  });
  await client.connect();
  console.log('connected');
  const one = await client.query('select 1 as ok');
  console.log('select1', one.rows[0]);
  const mirror = await client.query(`select to_regclass('kissflow_mirror.item')::text as t`);
  console.log('mirror', mirror.rows[0]);
  const n = await client.query(`select count(*)::int as n from kissflow_mirror.item`);
  console.log('count', n.rows[0]);
  await client.end();
}

main().catch((err) => {
  console.error('FAIL', err.message);
  process.exit(1);
});
