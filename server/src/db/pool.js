'use strict';
const { Pool } = require('pg');
const env = require('../config/env');

// A hosted database (Render, Neon, Supabase) needs TLS; a local or
// containerised Postgres does not speak it at all, so this is opt-in via
// DATABASE_SSL=true or an sslmode=require in the connection string.
const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.databaseSsl ? { rejectUnauthorized: false } : false,
});

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};
