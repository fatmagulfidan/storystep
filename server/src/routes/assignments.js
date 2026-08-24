'use strict';
const express = require('express');
const db = require('../db/pool');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate, requireRole('student'));

// What the child's teacher asked them to read, and whether they have done it.
router.get('/mine', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      `SELECT a.id, a.due_at, c.name AS class_name,
              t.id AS text_id, t.slug, t.title, t.cefr_level, t.cover_emoji, t.est_minutes,
              EXISTS (
                SELECT 1 FROM reading_sessions rs
                 WHERE rs.student_id = $1 AND rs.text_id = a.text_id AND rs.finished_at IS NOT NULL
              ) AS finished
         FROM assignments a
         JOIN classes c ON c.id = a.class_id
         JOIN class_members cm ON cm.class_id = c.id AND cm.student_id = $1
         JOIN texts t ON t.id = a.text_id
        ORDER BY a.due_at NULLS LAST, a.created_at DESC`,
      [req.user.id]
    );
    res.json({ assignments: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
