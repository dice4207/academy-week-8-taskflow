import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';

async function runServer(app, exercise) {
  const server = app.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const origin = 'http://127.0.0.1:' + server.address().port;
    await exercise(origin + '/api');
  } finally {
    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
        server.closeAllConnections();
      });
    }
  }
}

function request(base, path, method = 'GET', body, token) {
  return fetch(base + path, {
    method, signal: AbortSignal.timeout(5000),
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

import { randomBytes, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';

const mongoose = createRequire(new URL('../server/package.json', import.meta.url))('mongoose');

const uri = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/taskflow_grade';
assert.match(uri, /^mongodb:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?\//,
  'Use a local MongoDB instance for grading, with TEST_MONGO_URI if needed.');
const dbName = 'taskflow_grade_' + randomUUID().replaceAll('-', '');

async function withDatabase(exercise) {
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  try { await exercise(); }
  finally {
    try { await mongoose.connection.dropDatabase(); }
    finally { await mongoose.disconnect(); }
  }
}

test('JWT signup, login, and task ownership protect the live API', { timeout: 30000 }, () => withDatabase(async () => {
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.CLIENT_URL = 'http://localhost:5173';
  process.env.TRUST_PROXY = '0';
  const { default: app } = await import('../server/src/server.js');
  const { default: User } = await import('../server/src/models/User.js');
  await User.init();
  let token, taskId;
  await runServer(app, async base => {
    assert.equal((await request(base, '/tasks')).status, 401);
    const account = email => ({ email, password: 'taskflow-grade-password' });
    const credentials = account('owner@example.test');
    const signup = await request(base, '/auth/signup', 'POST', credentials);
    assert.equal(signup.status, 201);
    const session = await signup.json();
    assert.equal(session.user.email, credentials.email);
    assert.ok(!('passwordHash' in session.user));
    assert.equal((await request(base, '/auth/signup', 'POST', credentials)).status, 409);
    const login = await request(base, '/auth/login', 'POST', credentials);
    assert.equal(login.status, 200);
    ({ token } = await login.json());
    const other = await request(base, '/auth/signup', 'POST', account('reviewer@example.test'));
    assert.equal(other.status, 201);
    const { token: otherToken } = await other.json();
    const created = await request(base, '/tasks', 'POST', { title: 'Private task' }, token);
    assert.equal(created.status, 201);
    const { id } = await created.json();
    taskId = id;
    assert.ok((await (await request(base, '/tasks', 'GET', undefined, token)).json()).some(task => task.id === id));
    assert.deepEqual(await (await request(base, '/tasks', 'GET', undefined, otherToken)).json(), []);
    assert.equal((await request(base, '/tasks/' + id, 'PATCH', { status: 'done' }, otherToken)).status, 404);
    assert.equal((await request(base, '/tasks/' + id, 'DELETE', undefined, otherToken)).status, 404);
    assert.equal((await request(base, '/tasks/' + id, 'PATCH', { status: 'done' }, token)).status, 200);
  });
  await mongoose.disconnect();
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  await runServer(app, async base => {
    const response = await request(base, '/tasks', 'GET', undefined, token);
    assert.equal(response.status, 200);
    const saved = (await response.json()).find(task => task.id === taskId);
    assert.equal(saved?.title, 'Private task');
    assert.equal(saved?.status, 'done');
    assert.equal((await request(base, '/tasks/' + taskId, 'DELETE', undefined, token)).status, 204);
  });
}));
