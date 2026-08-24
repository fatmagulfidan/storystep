'use strict';
const request = require('supertest');
const app = require('../src/app');
const { prepareDatabase, db } = require('./helpers');

let teacherToken;
let studentToken;
let classId;
let studentId;
let joinCode;

beforeAll(async () => {
  await prepareDatabase();
}, 60000);

afterAll(async () => {
  await db.pool.end();
});

describe('health', () => {
  it('reports the database as up', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', database: 'up' });
  });
});

describe('grown-up accounts', () => {
  it('registers an organization and its owner', async () => {
    const res = await request(app).post('/api/auth/register').send({
      orgName: 'Test School',
      kind: 'school',
      displayName: 'Ms Yilmaz',
      email: 'Teacher@Test.com',
      password: 'supersecret',
    });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ role: 'owner', email: 'teacher@test.com' });
    teacherToken = res.body.token;
  });

  it('rejects a short password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ displayName: 'X', email: 'x@test.com', password: 'short' });
    expect(res.status).toBe(400);
  });

  it('rejects the same e-mail twice', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ displayName: 'Copy', email: 'teacher@test.com', password: 'supersecret' });
    expect(res.status).toBe(409);
  });

  it('logs in and rejects a wrong password', async () => {
    const ok = await request(app)
      .post('/api/auth/login')
      .send({ email: 'teacher@test.com', password: 'supersecret' });
    expect(ok.status).toBe(200);

    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: 'teacher@test.com', password: 'wrongpassword' });
    expect(bad.status).toBe(401);
  });
});

describe('classes and students', () => {
  it('creates a class with a join code', async () => {
    const res = await request(app)
      .post('/api/classes')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ name: 'Class 4B' });
    expect(res.status).toBe(201);
    expect(res.body.class.join_code).toMatch(/^[A-Z2-9]{6}$/);
    classId = res.body.class.id;
    joinCode = res.body.class.join_code;
  });

  it('adds a student with a four digit PIN', async () => {
    const res = await request(app)
      .post(`/api/classes/${classId}/students`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ displayName: 'Ada', username: 'ada', pin: '1234', cefrLevel: 'A1' });
    expect(res.status).toBe(201);
    studentId = res.body.student.id;
  });

  it('refuses a PIN that is not four digits', async () => {
    const res = await request(app)
      .post(`/api/classes/${classId}/students`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ displayName: 'Bo', username: 'bo', pin: '12' });
    expect(res.status).toBe(400);
  });

  it('logs a student in with class code, name and PIN', async () => {
    const res = await request(app)
      .post('/api/auth/student-login')
      .send({ joinCode: joinCode.toLowerCase(), username: 'ADA', pin: '1234' });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('student');
    studentToken = res.body.token;
  });

  it('refuses a student from another class code', async () => {
    const res = await request(app)
      .post('/api/auth/student-login')
      .send({ joinCode: 'ZZZZZZ', username: 'ada', pin: '1234' });
    expect(res.status).toBe(401);
  });
});

describe('library', () => {
  it('needs a token', async () => {
    expect((await request(app).get('/api/library')).status).toBe(401);
  });

  it('shows a student only their own reading band', async () => {
    const res = await request(app).get('/api/library').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    const levels = [...new Set(res.body.texts.map((t) => t.cefr_level))].sort();
    expect(levels).toEqual(['A1', 'A2', 'preA1']);
    expect(res.body.texts.some((t) => t.cefr_level === 'B1')).toBe(false);
  });

  it('can be filtered by level and theme', async () => {
    const res = await request(app)
      .get('/api/library?level=B1&theme=fables')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.texts).toHaveLength(1);
    expect(res.body.texts[0].slug).toBe('the-ant-and-the-grasshopper');
  });

  it('returns a text with its glossary but never the answer key', async () => {
    const res = await request(app)
      .get('/api/library/the-lion-and-the-mouse')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.glossary.length).toBeGreaterThan(3);
    expect(res.body.questions.length).toBeGreaterThan(0);
    expect(JSON.stringify(res.body.questions)).not.toContain('correct_index');
  });
});

describe('reading a text', () => {
  let sessionId;
  let textId;

  it('starts a session', async () => {
    const text = await db.query("SELECT id FROM texts WHERE slug = 'the-lion-and-the-mouse'");
    textId = text.rows[0].id;

    const res = await request(app)
      .post('/api/reading/sessions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ textId });
    expect(res.status).toBe(201);
    sessionId = res.body.session.id;
  });

  it('finishes it and works out words per minute', async () => {
    const res = await request(app)
      .post(`/api/reading/sessions/${sessionId}/finish`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ durationSeconds: 180 });
    expect(res.status).toBe(200);
    expect(res.body.session.wpm).toBeGreaterThan(0);
    expect(res.body.profile.streak_days).toBe(1);
    expect(res.body.profile.xp).toBeGreaterThan(0);
  });

  it('will not finish the same session twice', async () => {
    const res = await request(app)
      .post(`/api/reading/sessions/${sessionId}/finish`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ durationSeconds: 90 });
    expect(res.status).toBe(409);
  });

  it('grades the quiz on the server', async () => {
    const keys = await db.query(
      'SELECT correct_index FROM questions WHERE text_id = $1 ORDER BY position',
      [textId]
    );
    const answers = keys.rows.map((r) => r.correct_index);
    answers[0] = (answers[0] + 1) % 4; // one deliberate mistake

    const res = await request(app)
      .post('/api/reading/quiz')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ textId, sessionId, answers });
    expect(res.status).toBe(201);
    expect(res.body.attempt.score).toBe(keys.rows.length - 1);
    expect(res.body.results[0].correct).toBe(false);
  });

  it('refuses the wrong number of answers', async () => {
    const res = await request(app)
      .post('/api/reading/quiz')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ textId, answers: [0] });
    expect(res.status).toBe(400);
  });
});

describe('word bank', () => {
  let wordId;

  it('saves a tapped word and does not duplicate it', async () => {
    const body = { word: 'Paw', definitionEn: 'the foot of an animal', translationTr: 'pençe' };
    const first = await request(app)
      .post('/api/wordbank')
      .set('Authorization', `Bearer ${studentToken}`)
      .send(body);
    expect(first.status).toBe(201);
    expect(first.body.word.word).toBe('paw');
    wordId = first.body.word.id;

    await request(app).post('/api/wordbank').set('Authorization', `Bearer ${studentToken}`).send(body);
    const list = await request(app).get('/api/wordbank').set('Authorization', `Bearer ${studentToken}`);
    expect(list.body.words.filter((w) => w.word === 'paw')).toHaveLength(1);
  });

  it('pushes a remembered word into the future and a forgotten one back', async () => {
    const good = await request(app)
      .post(`/api/wordbank/${wordId}/review`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ remembered: true });
    expect(good.status).toBe(200);
    expect(good.body.word.srs_level).toBe(1);
    expect(new Date(good.body.word.due_at).getTime()).toBeGreaterThan(Date.now());

    const due = await request(app)
      .get('/api/wordbank/review')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(due.body.cards).toHaveLength(0);

    const bad = await request(app)
      .post(`/api/wordbank/${wordId}/review`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ remembered: false });
    expect(bad.body.word.srs_level).toBe(0);
  });
});

describe('progress', () => {
  it('summarises the student for themselves', async () => {
    const res = await request(app).get('/api/progress/me').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.totals.texts_finished).toBe(1);
    expect(res.body.week).toHaveLength(7);
    expect(res.body.words.saved).toBe(1);
  });

  it('lets the teacher see the same child', async () => {
    const res = await request(app)
      .get(`/api/progress/students/${studentId}`)
      .set('Authorization', `Bearer ${teacherToken}`);
    expect(res.status).toBe(200);
    expect(res.body.student.display_name).toBe('Ada');
  });

  it('does not let a student read the class dashboard', async () => {
    const res = await request(app)
      .get(`/api/classes/${classId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });
});

describe('assignments', () => {
  it('assigns a text and shows it to the child', async () => {
    const text = await db.query("SELECT id FROM texts WHERE slug = 'sara-plays-football'");
    const created = await request(app)
      .post(`/api/classes/${classId}/assignments`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ textId: text.rows[0].id });
    expect(created.status).toBe(201);

    const mine = await request(app)
      .get('/api/assignments/mine')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(mine.status).toBe(200);
    expect(mine.body.assignments).toHaveLength(1);
    expect(mine.body.assignments[0].finished).toBe(false);
  });
});
