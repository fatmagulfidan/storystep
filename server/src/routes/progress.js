'use strict';
const express = require('express');
const db = require('../db/pool');
const { authenticate } = require('../middleware/auth');
const { HttpError } = require('../middleware/errors');
const { ensureProfile } = require('../services/progress');

const router = express.Router();
router.use(authenticate);

// Everything the progress screen (and the grown-up dashboard) needs about one
// child, in a single round trip.
async function summaryFor(studentId) {
  const profile = await ensureProfile(studentId);

  const [totals, quiz, daily, recent, words] = await Promise.all([
    db.query(
      `SELECT COUNT(*)::int AS texts_finished,
              COALESCE(SUM(duration_seconds), 0)::int AS total_seconds,
              COALESCE(ROUND(AVG(wpm)), 0)::int AS avg_wpm
         FROM reading_sessions
        WHERE student_id = $1 AND finished_at IS NOT NULL`,
      [studentId]
    ),
    db.query(
      `SELECT COUNT(*)::int AS attempts,
              COALESCE(SUM(score), 0)::int AS correct,
              COALESCE(SUM(total), 0)::int AS asked
         FROM quiz_attempts WHERE student_id = $1`,
      [studentId]
    ),
    db.query(
      `SELECT d::date AS day,
              COUNT(rs.id)::int AS texts,
              COALESCE(SUM(rs.duration_seconds), 0)::int AS seconds
         FROM generate_series(CURRENT_DATE - 6, CURRENT_DATE, '1 day') d
         LEFT JOIN reading_sessions rs
                ON rs.student_id = $1
               AND rs.finished_at IS NOT NULL
               AND rs.finished_at::date = d::date
        GROUP BY d ORDER BY d`,
      [studentId]
    ),
    db.query(
      `SELECT t.slug, t.title, t.cefr_level, t.cover_emoji, rs.finished_at, rs.wpm,
              (SELECT score || '/' || total FROM quiz_attempts qa
                WHERE qa.student_id = rs.student_id AND qa.text_id = rs.text_id
                ORDER BY qa.created_at DESC LIMIT 1) AS last_quiz
         FROM reading_sessions rs
         JOIN texts t ON t.id = rs.text_id
        WHERE rs.student_id = $1 AND rs.finished_at IS NOT NULL
        ORDER BY rs.finished_at DESC LIMIT 8`,
      [studentId]
    ),
    db.query(
      `SELECT COUNT(*)::int AS saved,
              COUNT(*) FILTER (WHERE due_at <= now())::int AS due
         FROM word_bank WHERE student_id = $1`,
      [studentId]
    ),
  ]);

  const q = quiz.rows[0];
  return {
    profile,
    totals: {
      ...totals.rows[0],
      minutes: Math.round(totals.rows[0].total_seconds / 60),
      quiz_accuracy: q.asked ? Math.round((q.correct / q.asked) * 100) : null,
      quiz_attempts: q.attempts,
    },
    week: daily.rows,
    recent: recent.rows,
    words: words.rows[0],
  };
}

router.get('/me', async (req, res, next) => {
  try {
    if (req.user.role !== 'student') throw new HttpError(403, 'Only students have a reading profile');
    res.json(await summaryFor(req.user.id));
  } catch (err) {
    next(err);
  }
});

// A teacher or parent may look at any child inside their own organization.
router.get('/students/:id', async (req, res, next) => {
  try {
    if (req.user.role === 'student') throw new HttpError(403, 'Not allowed for this role');

    const student = await db.query(
      `SELECT id, display_name, username FROM users
        WHERE id = $1 AND org_id = $2 AND role = 'student'`,
      [req.params.id, req.user.orgId]
    );
    if (!student.rows[0]) throw new HttpError(404, 'No student with that id in your organization');

    res.json({ student: student.rows[0], ...(await summaryFor(student.rows[0].id)) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
module.exports.summaryFor = summaryFor;
