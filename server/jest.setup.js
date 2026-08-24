'use strict';
// Tests always run against their own database, never the development one.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL || 'postgres://postgres@localhost:5433/storystep_test';
process.env.JWT_SECRET = 'test-secret';
