'use strict';
const db = require('../db/pool');
const { nextLevel } = require('../utils/levels');

// How many texts at the current level a child must pass before we move them up,
// and the score that counts as passing.
const PROMOTION_WINDOW = 3;
const PROMOTION_SCORE = 0.8;

async function ensureProfile(studentId) {
  const { rows } = await db.query(
    `INSERT INTO student_profiles (student_id) VALUES ($1)
     ON CONFLICT (student_id) DO UPDATE SET student_id = EXCLUDED.student_id
     RETURNING *`,
    [studentId]
  );
  return rows[0];
}

// Reading on consecutive days keeps the streak alive; a gap starts it over.
async function touchStreak(studentId) {
  const { rows } = await db.query(
    `UPDATE student_profiles
        SET streak_days = CASE
              WHEN last_read_on = CURRENT_DATE THEN streak_days
              WHEN last_read_on = CURRENT_DATE - 1 THEN streak_days + 1
              ELSE 1
            END,
            last_read_on = CURRENT_DATE
      WHERE student_id = $1
      RETURNING *`,
    [studentId]
  );
  return rows[0];
}

async function addXp(studentId, amount) {
  const { rows } = await db.query(
    'UPDATE student_profiles SET xp = xp + $2 WHERE student_id = $1 RETURNING *',
    [studentId, Math.max(0, Math.round(amount))]
  );
  return rows[0];
}

// Promotion is earned, not given: the last PROMOTION_WINDOW quizzes taken at the
// child's current level must all clear PROMOTION_SCORE.
async function maybePromote(studentId) {
  const profile = await ensureProfile(studentId);
  const { rows } = await db.query(
    `SELECT qa.score, qa.total
       FROM quiz_attempts qa
       JOIN texts t ON t.id = qa.text_id
      WHERE qa.student_id = $1 AND t.cefr_level = $2
      ORDER BY qa.created_at DESC
      LIMIT $3`,
    [studentId, profile.cefr_level, PROMOTION_WINDOW]
  );

  const ready =
    rows.length === PROMOTION_WINDOW &&
    rows.every((r) => r.total > 0 && r.score / r.total >= PROMOTION_SCORE);
  const promoted = nextLevel(profile.cefr_level);
  if (!ready || promoted === profile.cefr_level) return { promoted: false, profile };

  const updated = await db.query(
    'UPDATE student_profiles SET cefr_level = $2 WHERE student_id = $1 RETURNING *',
    [studentId, promoted]
  );
  return { promoted: true, profile: updated.rows[0] };
}

module.exports = { ensureProfile, touchStreak, addXp, maybePromote, PROMOTION_WINDOW, PROMOTION_SCORE };
