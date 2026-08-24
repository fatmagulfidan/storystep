'use strict';
require('dotenv').config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  databaseUrl: process.env.DATABASE_URL,
  databaseSsl:
    /^(true|1|require)$/i.test(process.env.DATABASE_SSL || '') ||
    /sslmode=require/i.test(process.env.DATABASE_URL || ''),
  jwtSecret: process.env.JWT_SECRET || 'dev-only-insecure-secret',
  jwtTtl: process.env.JWT_TTL || '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

if (env.nodeEnv === 'production' && env.jwtSecret === 'dev-only-insecure-secret') {
  throw new Error('JWT_SECRET must be set in production');
}

module.exports = env;
