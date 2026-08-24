'use strict';
const { pool } = require('./pool');
const { texts, wordCount, estMinutes } = require('./content');
const password = require('../utils/password');

async function seedLibrary(client) {
  for (const t of texts) {
    const { rows } = await client.query(
      `INSERT INTO texts (slug, title, cefr_level, kind, themes, cover_emoji, body,
                          word_count, est_minutes, source, license)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       ON CONFLICT (slug) DO UPDATE SET
         title = EXCLUDED.title, cefr_level = EXCLUDED.cefr_level, kind = EXCLUDED.kind,
         themes = EXCLUDED.themes, cover_emoji = EXCLUDED.cover_emoji, body = EXCLUDED.body,
         word_count = EXCLUDED.word_count, est_minutes = EXCLUDED.est_minutes,
         source = EXCLUDED.source, license = EXCLUDED.license
       RETURNING id`,
      [
        t.slug, t.title, t.cefrLevel, t.kind || 'story', t.themes || [], t.coverEmoji || '📖',
        t.body, wordCount(t.body), estMinutes(t.body, t.cefrLevel),
        t.source || 'original', t.license || 'StoryStep original',
      ]
    );
    const textId = rows[0].id;

    // Glossary and questions are rewritten wholesale: the content files are the
    // single source of truth.
    await client.query('DELETE FROM glossary_entries WHERE text_id = $1', [textId]);
    for (const g of t.glossary || []) {
      await client.query(
        `INSERT INTO glossary_entries (text_id, word, definition_en, translation_tr, example)
         VALUES ($1, lower($2), $3, $4, $5)`,
        [textId, g.word, g.definitionEn, g.translationTr, g.example || null]
      );
    }

    await client.query('DELETE FROM questions WHERE text_id = $1', [textId]);
    for (const [i, q] of (t.questions || []).entries()) {
      await client.query(
        `INSERT INTO questions (text_id, position, prompt, options, correct_index)
         VALUES ($1, $2, $3, $4, $5)`,
        [textId, i + 1, q.prompt, JSON.stringify(q.options), q.correctIndex]
      );
    }
  }
  return texts.length;
}

// A demo school so the dashboard has something in it on the first run.
async function seedDemo(client) {
  const existing = await client.query("SELECT id FROM users WHERE email = 'teacher@storystep.demo'");
  if (existing.rows[0]) return false;

  const org = await client.query(
    "INSERT INTO organizations (name, kind, plan) VALUES ('Demo School', 'school', 'school') RETURNING id"
  );
  const teacher = await client.query(
    `INSERT INTO users (org_id, role, display_name, email, password_hash)
     VALUES ($1, 'owner', 'Demo Teacher', 'teacher@storystep.demo', $2) RETURNING id`,
    [org.rows[0].id, password.hash('storystep123')]
  );
  const klass = await client.query(
    `INSERT INTO classes (org_id, teacher_id, name, join_code)
     VALUES ($1, $2, 'Class 4B', 'DEMO24') RETURNING id`,
    [org.rows[0].id, teacher.rows[0].id]
  );

  const students = [
    { name: 'Ada', username: 'ada', level: 'preA1' },
    { name: 'Kerem', username: 'kerem', level: 'A1' },
    { name: 'Zeynep', username: 'zeynep', level: 'A2' },
  ];
  for (const s of students) {
    const student = await client.query(
      `INSERT INTO users (org_id, role, display_name, username, pin_hash)
       VALUES ($1, 'student', $2, $3, $4) RETURNING id`,
      [org.rows[0].id, s.name, s.username, password.hash('1234')]
    );
    await client.query('INSERT INTO class_members (class_id, student_id) VALUES ($1, $2)', [
      klass.rows[0].id, student.rows[0].id,
    ]);
    await client.query('INSERT INTO student_profiles (student_id, cefr_level) VALUES ($1, $2)', [
      student.rows[0].id, s.level,
    ]);
  }
  return true;
}

async function seed({ demo = process.env.SEED_DEMO !== 'false' } = {}) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const count = await seedLibrary(client);
    const demoCreated = demo ? await seedDemo(client) : false;
    await client.query('COMMIT');
    console.log(`seeded ${count} texts${demoCreated ? ' + demo school (teacher@storystep.demo / storystep123)' : ''}`);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  seed()
    .then(() => pool.end())
    .catch((err) => {
      console.error('seed failed:', err.message);
      process.exit(1);
    });
}

module.exports = seed;
