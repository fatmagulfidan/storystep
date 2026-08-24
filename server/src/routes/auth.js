'use strict';
const express = require('express');
const db = require('../db/pool');
const password = require('../utils/password');
const { sign } = require('../utils/jwt');
const { authenticate } = require('../middleware/auth');
const { HttpError } = require('../middleware/errors');

const router = express.Router();

function publicUser(row) {
  return {
    id: row.id,
    role: row.role,
    displayName: row.display_name,
    email: row.email,
    username: row.username,
    orgId: row.org_id,
  };
}

// A grown-up signs up and gets an organization: a family by default, a school
// if they say so. Either way they are the owner of that organization.
router.post('/register', async (req, res, next) => {
  const client = await db.pool.connect();
  try {
    const { orgName, kind = 'family', displayName, email, password: pwd } = req.body || {};
    if (!displayName || !email || !pwd) {
      throw new HttpError(400, 'displayName, email and password are required');
    }
    if (String(pwd).length < 8) throw new HttpError(400, 'Password must be at least 8 characters');
    if (!['family', 'school'].includes(kind)) throw new HttpError(400, 'kind must be family or school');

    await client.query('BEGIN');
    const org = await client.query(
      'INSERT INTO organizations (name, kind) VALUES ($1, $2) RETURNING *',
      [orgName || `${displayName}'s ${kind}`, kind]
    );
    const user = await client.query(
      `INSERT INTO users (org_id, role, display_name, email, password_hash)
       VALUES ($1, 'owner', $2, lower($3), $4) RETURNING *`,
      [org.rows[0].id, displayName, email, password.hash(pwd)]
    );
    await client.query('COMMIT');

    res.status(201).json({ token: sign(user.rows[0]), user: publicUser(user.rows[0]) });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    if (err.code === '23505') return next(new HttpError(409, 'That e-mail is already registered'));
    next(err);
  } finally {
    client.release();
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password: pwd } = req.body || {};
    if (!email || !pwd) throw new HttpError(400, 'email and password are required');

    const { rows } = await db.query('SELECT * FROM users WHERE email = lower($1)', [email]);
    if (!rows[0] || !password.verify(pwd, rows[0].password_hash)) {
      throw new HttpError(401, 'Wrong e-mail or password');
    }
    res.json({ token: sign(rows[0]), user: publicUser(rows[0]) });
  } catch (err) {
    next(err);
  }
});

// Children never type an e-mail address. They pick their class code, their name
// and a four-digit PIN.
router.post('/student-login', async (req, res, next) => {
  try {
    const { joinCode, username, pin } = req.body || {};
    if (!joinCode || !username || !pin) {
      throw new HttpError(400, 'joinCode, username and pin are required');
    }

    const { rows } = await db.query(
      `SELECT u.* FROM users u
         JOIN class_members cm ON cm.student_id = u.id
         JOIN classes c ON c.id = cm.class_id
        WHERE upper(c.join_code) = upper($1) AND lower(u.username) = lower($2) AND u.role = 'student'`,
      [joinCode, username]
    );
    if (!rows[0] || !password.verify(pin, rows[0].pin_hash)) {
      throw new HttpError(401, 'Wrong class code, name or PIN');
    }
    res.json({ token: sign(rows[0]), user: publicUser(rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    if (!rows[0]) throw new HttpError(404, 'User no longer exists');

    const body = { user: publicUser(rows[0]) };
    if (rows[0].role === 'student') {
      const profile = await db.query('SELECT * FROM student_profiles WHERE student_id = $1', [rows[0].id]);
      body.profile = profile.rows[0] || null;
    }
    res.json(body);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
module.exports.publicUser = publicUser;
