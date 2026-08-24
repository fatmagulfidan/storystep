'use strict';
const crypto = require('crypto');
const express = require('express');
const db = require('../db/pool');
const password = require('../utils/password');
const { authenticate, requireRole } = require('../middleware/auth');
const { HttpError } = require('../middleware/errors');
const { LEVELS } = require('../utils/levels');

const router = express.Router();
router.use(authenticate, requireRole('owner', 'teacher'));

// No 0/O or 1/I - the code gets read out loud to seven-year-olds.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeJoinCode() {
  return Array.from(crypto.randomBytes(6), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
}

async function ownClass(classId, orgId) {
  const { rows } = await db.query('SELECT * FROM classes WHERE id = $1 AND org_id = $2', [classId, orgId]);
  if (!rows[0]) throw new HttpError(404, 'No class with that id in your organization');
  return rows[0];
}

router.get('/', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT c.*, COUNT(cm.student_id)::int AS student_count
         FROM classes c
         LEFT JOIN class_members cm ON cm.class_id = c.id
        WHERE c.org_id = $1
        GROUP BY c.id ORDER BY c.created_at`,
      [req.user.orgId]
    );
    res.json({ classes: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name } = req.body || {};
    if (!name) throw new HttpError(400, 'name is required');

    // Codes are random and unique; retry a couple of times on the rare clash.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const { rows } = await db.query(
          'INSERT INTO classes (org_id, teacher_id, name, join_code) VALUES ($1, $2, $3, $4) RETURNING *',
          [req.user.orgId, req.user.id, name, makeJoinCode()]
        );
        return res.status(201).json({ class: rows[0] });
      } catch (err) {
        if (err.code !== '23505' || attempt === 2) throw err;
      }
    }
    throw new HttpError(500, 'Could not allocate a join code');
  } catch (err) {
    next(err);
  }
});

// The dashboard row for a class: every child with the numbers a teacher scans
// for - level, streak, texts read, quiz accuracy, last seen.
router.get('/:id', async (req, res, next) => {
  try {
    const klass = await ownClass(req.params.id, req.user.orgId);
    const { rows } = await db.query(
      `SELECT u.id, u.display_name, u.username,
              sp.cefr_level, sp.xp, sp.streak_days, sp.last_read_on,
              COALESCE(r.texts_finished, 0)::int AS texts_finished,
              COALESCE(ROUND(r.total_seconds / 60.0), 0)::int AS minutes,
              r.last_finished_at,
              CASE WHEN q.asked > 0 THEN ROUND(q.correct * 100.0 / q.asked)::int END AS quiz_accuracy
         FROM class_members cm
         JOIN users u ON u.id = cm.student_id
         LEFT JOIN student_profiles sp ON sp.student_id = u.id
         LEFT JOIN LATERAL (
           SELECT COUNT(*) AS texts_finished, SUM(duration_seconds) AS total_seconds,
                  MAX(finished_at) AS last_finished_at
             FROM reading_sessions WHERE student_id = u.id AND finished_at IS NOT NULL
         ) r ON TRUE
         LEFT JOIN LATERAL (
           SELECT SUM(score) AS correct, SUM(total) AS asked
             FROM quiz_attempts WHERE student_id = u.id
         ) q ON TRUE
        WHERE cm.class_id = $1
        ORDER BY u.display_name`,
      [klass.id]
    );
    res.json({ class: klass, students: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/students', async (req, res, next) => {
  const client = await db.pool.connect();
  try {
    const klass = await ownClass(req.params.id, req.user.orgId);
    const { displayName, username, pin, cefrLevel = 'preA1' } = req.body || {};
    if (!displayName || !username || !pin) {
      throw new HttpError(400, 'displayName, username and pin are required');
    }
    if (!/^\d{4}$/.test(String(pin))) throw new HttpError(400, 'pin must be exactly 4 digits');
    if (!LEVELS.includes(cefrLevel)) throw new HttpError(400, `cefrLevel must be one of ${LEVELS.join(', ')}`);

    await client.query('BEGIN');
    const student = await client.query(
      `INSERT INTO users (org_id, role, display_name, username, pin_hash)
       VALUES ($1, 'student', $2, $3, $4) RETURNING *`,
      [req.user.orgId, displayName, username, password.hash(pin)]
    );
    await client.query('INSERT INTO class_members (class_id, student_id) VALUES ($1, $2)', [
      klass.id,
      student.rows[0].id,
    ]);
    await client.query('INSERT INTO student_profiles (student_id, cefr_level) VALUES ($1, $2)', [
      student.rows[0].id,
      cefrLevel,
    ]);
    await client.query('COMMIT');

    res.status(201).json({
      student: {
        id: student.rows[0].id,
        displayName: student.rows[0].display_name,
        username: student.rows[0].username,
        cefrLevel,
      },
      joinCode: klass.join_code,
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    if (err.code === '23505') return next(new HttpError(409, 'That username is already taken here'));
    next(err);
  } finally {
    client.release();
  }
});

router.patch('/:id/students/:studentId', async (req, res, next) => {
  try {
    await ownClass(req.params.id, req.user.orgId);
    const { cefrLevel } = req.body || {};
    if (!LEVELS.includes(cefrLevel)) throw new HttpError(400, `cefrLevel must be one of ${LEVELS.join(', ')}`);

    const { rows } = await db.query(
      `UPDATE student_profiles sp SET cefr_level = $2
         FROM users u
        WHERE sp.student_id = u.id AND u.id = $1 AND u.org_id = $3
        RETURNING sp.*`,
      [req.params.studentId, cefrLevel, req.user.orgId]
    );
    if (!rows[0]) throw new HttpError(404, 'No student with that id in your organization');
    res.json({ profile: rows[0] });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/students/:studentId', async (req, res, next) => {
  try {
    await ownClass(req.params.id, req.user.orgId);
    const { rowCount } = await db.query(
      'DELETE FROM class_members WHERE class_id = $1 AND student_id = $2',
      [req.params.id, req.params.studentId]
    );
    if (!rowCount) throw new HttpError(404, 'That student is not in this class');
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

router.get('/:id/assignments', async (req, res, next) => {
  try {
    const klass = await ownClass(req.params.id, req.user.orgId);
    const { rows } = await db.query(
      `SELECT a.id, a.due_at, a.created_at,
              t.id AS text_id, t.slug, t.title, t.cefr_level, t.cover_emoji,
              (SELECT COUNT(DISTINCT rs.student_id)::int
                 FROM reading_sessions rs
                 JOIN class_members cm ON cm.student_id = rs.student_id
                WHERE cm.class_id = a.class_id AND rs.text_id = a.text_id
                  AND rs.finished_at IS NOT NULL) AS finished_count
         FROM assignments a
         JOIN texts t ON t.id = a.text_id
        WHERE a.class_id = $1
        ORDER BY a.created_at DESC`,
      [klass.id]
    );
    res.json({ assignments: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/assignments', async (req, res, next) => {
  try {
    const klass = await ownClass(req.params.id, req.user.orgId);
    const { textId, dueAt } = req.body || {};
    if (!textId) throw new HttpError(400, 'textId is required');

    const { rows } = await db.query(
      `INSERT INTO assignments (class_id, text_id, assigned_by, due_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (class_id, text_id) DO UPDATE SET due_at = EXCLUDED.due_at
       RETURNING *`,
      [klass.id, textId, req.user.id, dueAt || null]
    );
    res.status(201).json({ assignment: rows[0] });
  } catch (err) {
    if (err.code === '23503') return next(new HttpError(404, 'No text with that id'));
    next(err);
  }
});

router.delete('/:id/assignments/:assignmentId', async (req, res, next) => {
  try {
    await ownClass(req.params.id, req.user.orgId);
    const { rowCount } = await db.query('DELETE FROM assignments WHERE id = $1 AND class_id = $2', [
      req.params.assignmentId,
      req.params.id,
    ]);
    if (!rowCount) throw new HttpError(404, 'No assignment with that id');
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
