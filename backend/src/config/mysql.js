'use strict';

const mysql = require('mysql2/promise');
const env = require('./env');

let pool;

/**
 * Lazily create and reuse a single connection pool.
 */
function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: env.mysql.host,
      port: env.mysql.port,
      user: env.mysql.user,
      password: env.mysql.password,
      database: env.mysql.database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      dateStrings: true,
      ssl: {
        rejectUnauthorized: true,
      },
    });
  }
  return pool;
}

/**
 * Run a parameterized query. Always use `?` placeholders to avoid SQL injection.
 */
async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

async function connectMySQL() {
  const p = getPool();
  const conn = await p.getConnection();
  await conn.ping();
  conn.release();
  return p;
}

async function closeMySQL() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}

module.exports = { getPool, query, connectMySQL, closeMySQL };
