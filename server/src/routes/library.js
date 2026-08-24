'use strict';
const express = require('express');
const db = require('../db/pool');
const { authenticate } = require('../middleware/auth');
const { HttpError } = require('../middleware/errors');
const { LEVELS, nearbyLevels } = require('../utils/levels');

const router = express.Router();
router.use(authenticate);

const CARD_COLUMNS = `id, slug, title, cefr_level, kind, themes, cover_emoji,
                      word_count, est_minutes, source, license`;

// The library list. Students get their own reading band by default so the shelf
// is never full of texts that would defeat them.
router.get('/', async (req, res, next) => {
  try {
    const { level, theme, kind, search, all } = req.query;
    const filters = [];
    const params = [];

    if (level) {
      if (!LEVELS.includes(level)) throw new HttpError(400, `level must be one of ${LEVELS.join(', ')}`);
      params.push(level);
      filters.push(`cefr_level = $${params.length}`);
    } else if (req.user.role === 'student' && all !== 'true') {
      const profile = await db.query('SELECT cefr_level FROM student_profiles WHERE student_id = $1', [req.user.id]);
      params.push(nearbyLevels(profile.rows[0]?.cefr_level || 'preA1'));
      filters.push(`cefr_level = ANY($${params.length})`);
    }
    if (theme) {
      params.push(theme);
      filters.push(`$${params.length} = ANY(themes)`);
    }
    if (kind) {
      params.push(kind);
      filters.push(`kind = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      filters.push(`title ILIKE $${params.length}`);
    }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const { rows } = await db.query(
      `SELECT ${CARD_COLUMNS} FROM texts ${where}
        ORDER BY array_position(ARRAY['preA1','A1','A2','B1'], cefr_level), title`,
      params
    );
    res.json({ texts: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/themes', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'SELECT DISTINCT unnest(themes) AS theme FROM texts ORDER BY theme'
    );
    res.json({ themes: rows.map((r) => r.theme) });
  } catch (err) {
    next(err);
  }
});

// A single text, with its glossary and its questions. Correct answers are never
// sent to the browser - grading happens server-side in routes/reading.js.
router.get('/:slug', async (req, res, next) => {
  try {
    const text = await db.query('SELECT * FROM texts WHERE slug = $1', [req.params.slug]);
    if (!text.rows[0]) throw new HttpError(404, 'No text with that slug');

    const [glossary, questions] = await Promise.all([
      db.query(
        'SELECT word, definition_en, translation_tr, example FROM glossary_entries WHERE text_id = $1 ORDER BY word',
        [text.rows[0].id]
      ),
      db.query(
        'SELECT id, position, prompt, options FROM questions WHERE text_id = $1 ORDER BY position',
        [text.rows[0].id]
      ),
    ]);

    res.json({
      text: text.rows[0],
      glossary: glossary.rows,
      questions: questions.rows,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
