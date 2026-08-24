'use strict';
const db = require('../src/db/pool');
const migrate = require('../src/db/migrate');
const seed = require('../src/db/seed');

// Fresh schema and library once per run; the demo school is left out so tests
// start from an empty set of users.
async function prepareDatabase() {
  await migrate();
  await db.query(
    'TRUNCATE organizations, users, classes, class_members, reading_sessions, quiz_attempts, word_bank, assignments, student_profiles RESTART IDENTITY CASCADE'
  );
  await seed({ demo: false });
}

module.exports = { prepareDatabase, db };
