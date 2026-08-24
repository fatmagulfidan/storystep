'use strict';
const express = require('express');
const db = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');
const { HttpError } = require('../middleware/errors');
const progress = require('../services/progress');

const router = express.Router();
router.use(authenticate, requireRole('student'));

const XP_PER_TEXT = 10;
const XP_PER_CORRECT_ANSWER = 5;

// Opening a text starts a session; finishing it is what turns into minutes read,
// words per minute and a streak day.
router.post('/sessions', async (req, res, next) => {
  try {
    const { textId } = req.body || {};
    if (!textId) throw new HttpError(400, 'textId is required');

    const text = await db.query('SELECT id FROM texts WHERE id = $1', [textId]);
    if (!text.rows[0]) throw new HttpError(404, 'No text with that id');

    const { rows } = await db.query(
      'INSERT INTO reading_sessions (student_id, text_id) VALUES ($1, $2) RETURNING *',
      [req.user.id, textId]
    );
    res.status(201).json({ session: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.post('/sessions/:id/finish', async (req, res, next) => {
  try {
    const durationSeconds = Number(req.body?.durationSeconds);
    if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
      throw new HttpError(400, 'durationSeconds must be a positive number');
    }

    const session = await db.query(
      `SELECT rs.*, t.word_count FROM reading_sessions rs
         JOIN texts t ON t.id = rs.text_id
        WHERE rs.id = $1 AND rs.student_id = $2`,
      [req.params.id, req.user.id]
    );
    if (!session.rows[0]) throw new HttpError(404, 'No session with that id');
    if (session.rows[0].finished_at) throw new HttpError(409, 'This session is already finished');

    const wpm = Math.round(session.rows[0].word_count / (durationSeconds / 60));
    const finished = await db.query(
      `UPDATE reading_sessions
          SET finished_at = now(), duration_seconds = $2, wpm = $3
        WHERE id = $1 RETURNING *`,
      [session.rows[0].id, Math.round(durationSeconds), wpm]
    );

    await progress.ensureProfile(req.user.id);
    await progress.touchStreak(req.user.id);
    const profile = await progress.addXp(req.user.id, XP_PER_TEXT + session.rows[0].word_count / 20);

    res.json({ session: finished.rows[0], profile });
  } catch (err) {
    next(err);
  }
});

// Grading stays on the server: the browser only ever sees the options.
router.post('/quiz', async (req, res, next) => {
  try {
    const { textId, sessionId, answers } = req.body || {};
    if (!textId || !Array.isArray(answers)) {
      throw new HttpError(400, 'textId and an answers array are required');
    }

    const { rows: questions } = await db.query(
      'SELECT id, position, correct_index FROM questions WHERE text_id = $1 ORDER BY position',
      [textId]
    );
    if (!questions.length) throw new HttpError(404, 'That text has no questions');
    if (answers.length !== questions.length) {
      throw new HttpError(400, `Expected ${questions.length} answers, got ${answers.length}`);
    }

    const results = questions.map((q, i) => ({
      questionId: q.id,
      position: q.position,
      given: answers[i],
      correctIndex: q.correct_index,
      correct: answers[i] === q.correct_index,
    }));
    const score = results.filter((r) => r.correct).length;

    const attempt = await db.query(
      `INSERT INTO quiz_attempts (session_id, student_id, text_id, score, total, answers)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [sessionId || null, req.user.id, textId, score, questions.length, JSON.stringify(answers)]
    );

    await progress.ensureProfile(req.user.id);
    await progress.addXp(req.user.id, score * XP_PER_CORRECT_ANSWER);
    const { promoted, profile } = await progress.maybePromote(req.user.id);

    res.status(201).json({
      attempt: { id: attempt.rows[0].id, score, total: questions.length },
      results,
      promoted,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
