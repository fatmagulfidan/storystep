-- StoryStep schema
-- Multi-tenant: an organization is either a family or a school.

CREATE TABLE IF NOT EXISTS organizations (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  kind        TEXT NOT NULL DEFAULT 'family' CHECK (kind IN ('family', 'school')),
  plan        TEXT NOT NULL DEFAULT 'trial'  CHECK (plan IN ('trial', 'family', 'school')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Grown-ups sign in with e-mail + password, students with a class code + PIN.
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  org_id        INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role          TEXT NOT NULL CHECK (role IN ('owner', 'teacher', 'student')),
  display_name  TEXT NOT NULL,
  email         TEXT UNIQUE,
  password_hash TEXT,
  username      TEXT,
  pin_hash      TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    (role = 'student' AND username IS NOT NULL AND pin_hash IS NOT NULL) OR
    (role <> 'student' AND email IS NOT NULL AND password_hash IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS users_org_username_idx
  ON users (org_id, lower(username)) WHERE username IS NOT NULL;

CREATE TABLE IF NOT EXISTS classes (
  id          SERIAL PRIMARY KEY,
  org_id      INTEGER NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  teacher_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name        TEXT NOT NULL,
  join_code   TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS class_members (
  class_id    INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  student_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (class_id, student_id)
);

-- The library. cefr_level drives which texts a child is shown.
CREATE TABLE IF NOT EXISTS texts (
  id           SERIAL PRIMARY KEY,
  slug         TEXT NOT NULL UNIQUE,
  title        TEXT NOT NULL,
  cefr_level   TEXT NOT NULL CHECK (cefr_level IN ('preA1', 'A1', 'A2', 'B1')),
  kind         TEXT NOT NULL DEFAULT 'story' CHECK (kind IN ('story', 'nonfiction')),
  themes       TEXT[] NOT NULL DEFAULT '{}',
  cover_emoji  TEXT NOT NULL DEFAULT 'BOOK',
  body         TEXT NOT NULL,
  word_count   INTEGER NOT NULL,
  est_minutes  INTEGER NOT NULL,
  source       TEXT NOT NULL DEFAULT 'original',
  license      TEXT NOT NULL DEFAULT 'StoryStep original',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS texts_level_idx ON texts (cefr_level);

-- Per-text glossary: what a tapped word shows.
CREATE TABLE IF NOT EXISTS glossary_entries (
  id             SERIAL PRIMARY KEY,
  text_id        INTEGER NOT NULL REFERENCES texts(id) ON DELETE CASCADE,
  word           TEXT NOT NULL,
  definition_en  TEXT NOT NULL,
  translation_tr TEXT NOT NULL,
  example        TEXT,
  UNIQUE (text_id, word)
);

CREATE TABLE IF NOT EXISTS questions (
  id             SERIAL PRIMARY KEY,
  text_id        INTEGER NOT NULL REFERENCES texts(id) ON DELETE CASCADE,
  position       INTEGER NOT NULL,
  prompt         TEXT NOT NULL,
  options        JSONB NOT NULL,
  correct_index  INTEGER NOT NULL,
  UNIQUE (text_id, position)
);

CREATE TABLE IF NOT EXISTS reading_sessions (
  id               SERIAL PRIMARY KEY,
  student_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text_id          INTEGER NOT NULL REFERENCES texts(id) ON DELETE CASCADE,
  started_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at      TIMESTAMPTZ,
  duration_seconds INTEGER,
  wpm              INTEGER
);

CREATE INDEX IF NOT EXISTS reading_sessions_student_idx ON reading_sessions (student_id, started_at DESC);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id          SERIAL PRIMARY KEY,
  session_id  INTEGER REFERENCES reading_sessions(id) ON DELETE SET NULL,
  student_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text_id     INTEGER NOT NULL REFERENCES texts(id) ON DELETE CASCADE,
  score       INTEGER NOT NULL,
  total       INTEGER NOT NULL,
  answers     JSONB NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Words a child saved while reading, reviewed with a small spaced-repetition ladder.
CREATE TABLE IF NOT EXISTS word_bank (
  id             SERIAL PRIMARY KEY,
  student_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word           TEXT NOT NULL,
  definition_en  TEXT NOT NULL,
  translation_tr TEXT NOT NULL,
  text_id        INTEGER REFERENCES texts(id) ON DELETE SET NULL,
  srs_level      INTEGER NOT NULL DEFAULT 0,
  due_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, word)
);

CREATE INDEX IF NOT EXISTS word_bank_due_idx ON word_bank (student_id, due_at);

CREATE TABLE IF NOT EXISTS assignments (
  id           SERIAL PRIMARY KEY,
  class_id     INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  text_id      INTEGER NOT NULL REFERENCES texts(id) ON DELETE CASCADE,
  assigned_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  due_at       TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (class_id, text_id)
);

-- One row per student: their level, streak and XP.
CREATE TABLE IF NOT EXISTS student_profiles (
  student_id    INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  cefr_level    TEXT NOT NULL DEFAULT 'preA1' CHECK (cefr_level IN ('preA1', 'A1', 'A2', 'B1')),
  xp            INTEGER NOT NULL DEFAULT 0,
  streak_days   INTEGER NOT NULL DEFAULT 0,
  last_read_on  DATE
);
