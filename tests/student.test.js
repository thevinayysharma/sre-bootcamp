import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import pool from '../src/db/pool.js';

const TEST_ID = 'student-e2e-check';

async function cleanup() {
  await pool.query('DELETE FROM students WHERE id = $1', [TEST_ID]);
}

after(async () => {
  await cleanup();
  await pool.end();
});

test('GET /healthcheck returns 200', async () => {
  const res = await request(app).get('/healthcheck');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: 'ok', db: 'connected' });
});

test('POST /api/v1/students creates a student and rejects duplicates', async () => {
  await cleanup();

  const first = await request(app)
    .post('/api/v1/students')
    .send({ id: TEST_ID, name: 'Aarav' });
  assert.strictEqual(first.status, 201);

  const duplicate = await request(app)
    .post('/api/v1/students')
    .send({ id: TEST_ID, name: 'Aarav' });
  assert.strictEqual(duplicate.status, 409);
});