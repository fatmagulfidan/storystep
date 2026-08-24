'use strict';
const jwt = require('jsonwebtoken');
const env = require('../config/env');

function sign(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, org: user.org_id, name: user.display_name },
    env.jwtSecret,
    { expiresIn: env.jwtTtl }
  );
}

function verify(token) {
  return jwt.verify(token, env.jwtSecret);
}

module.exports = { sign, verify };
