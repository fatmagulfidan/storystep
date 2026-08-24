'use strict';
const express = require('express');
const db = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');
const { HttpError } = require('../middleware/errors');

const router = express.Router();
router.use(authenticate, requireRole('student'));

// Days until a word comes back, one rung per successful recall.
const SRS_INTERVALS_DAYS = [1, 2, 4, 8, 16, 32];

router.get('/', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT wb.*, t.title AS text_title, t.slug AS text_slug
         FROM word_bank wb
         LEFT JOIN texts t ON t.id = wb.text_id
        WHERE wb.student_id = $1
        ORDER BY wb.created_at DESC`,
      [req.user.id]
    );
    res.json({ words: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/review', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT id, word, definition_en, translation_tr, srs_level, due_at
         FROM word_bank
        WHERE student_id = $1 AND due_at <= now()
        ORDER BY due_at
        LIMIT 20`,
      [req.user.id]
    );
    res.json({ cards: rows });
  } catch (err) {
    next(err);
  }
});

// Tapping a word in the reader lands here. Saving the same word twice just
// refreshes the entry instead of failing.
router.post('/', async (req, res, next) => {
  try {
    const { word, definitionEn, translationTr, textId } = req.body || {};
    if (!word || !definitionEn || !translationTr) {
      throw new HttpError(400, 'word, definitionEn and translationTr are required');
    }

    const { rows } = await db.query(
      `INSERT INTO word_bank (student_id, word, definition_en, translation_tr, text_id)
       VALUES ($1, lower($2), $3, $4, $5)
       ON CONFLICT (student_id, word)
       DO UPDATE SET definition_en = EXCLUDED.definition_en,
                     translation_tr = EXCLUDED.translation_tr,
                     text_id = COALESCE(EXCLUDED.text_id, word_bank.text_id)
       RETURNING *`,
      [req.user.id, word, definitionEn, translationTr, textId || null]
    );
    res.status(201).json({ word: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/review', async (req, res, next) => {
  try {
    const remembered = req.body?.remembered;
    if (typeof remembered !== 'boolean') throw new HttpError(400, 'remembered must be true or false');

    const card = await db.query('SELECT * FROM word_bank WHERE id = $1 AND student_id = $2', [
      req.params.id,
      req.user.id,
    ]);
    if (!card.rows[0]) throw new HttpError(404, 'No word with that id');

    const level = remembered
      ? Math.min(card.rows[0].srs_level + 1, SRS_INTERVALS_DAYS.length)
      : 0;
    // A forgotten word comes back in the same session, ten minutes later.
    const interval = remembered ? `${SRS_INTERVALS_DAYS[level - 1]} days` : '10 minutes';

    const { rows } = await db.query(
      `UPDATE word_bank SET srs_level = $2, due_at = now() + $3::interval
        WHERE id = $1 RETURNING *`,
      [card.rows[0].id, level, interval]
    );
    res.json({ word: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await db.query('DELETE FROM word_bank WHERE id = $1 AND student_id = $2', [
      req.params.id,
      req.user.id,
    ]);
    if (!rowCount) throw new HttpError(404, 'No word with that id');
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
