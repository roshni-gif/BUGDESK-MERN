import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { memoryRepository } from '../server/repository.js';
import { validateBug } from '../server/validation.js';

const repo = memoryRepository();
let server, base;
before(async () => {
  server = createApp(repo, 'memory').listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port + '/api';
});
after(() => new Promise((resolve) => server.close(resolve)));

const sample = { title: 'Login error', description: 'Valid credentials fail.', priority: 'High', status: 'Open' };
const send = (path, method = 'GET', body) => fetch(base + path, {
  method, headers: { 'Content-Type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) })
});

test('Health reports temporary memory storage', async () => {
  const response = await send('/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, storage: 'memory' });
});
test('Full CRUD journey: create, read, update and delete', async () => {
  let response = await send('/bugs', 'POST', sample);
  assert.equal(response.status, 201);
  const bug = await response.json();
  assert.equal(bug.title, sample.title);
  response = await send('/bugs');
  assert.equal(response.status, 200);
  assert.ok((await response.json()).some((item) => item._id === bug._id));
  response = await send('/bugs/' + bug._id, 'PUT', { ...sample, status: 'Resolved' });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'Resolved');
  response = await send('/bugs/' + bug._id, 'DELETE');
  assert.equal(response.status, 204);
  assert.ok(!(await (await send('/bugs')).json()).some((item) => item._id === bug._id));
  assert.equal((await send('/bugs/' + bug._id, 'DELETE')).status, 404);
});
test('Missing required fields are rejected', async () => {
  const response = await send('/bugs', 'POST', { title: ' ' });
  assert.equal(response.status, 400);
  assert.ok((await response.json()).errors.description);
});
test('Invalid priority and status are rejected', async () => {
  const response = await send('/bugs', 'POST', { ...sample, priority: 'Urgent', status: 'Broken' });
  assert.equal(response.status, 400);
  assert.ok((await response.json()).errors.priority);
});
test('Oversized title is rejected', async () => {
  assert.equal((await send('/bugs', 'POST', { ...sample, title: 'x'.repeat(101) })).status, 400);
});
test('Invalid ID returns 400; missing valid ID returns 404', async () => {
  assert.equal((await send('/bugs/not-an-id', 'DELETE')).status, 400);
  assert.equal((await send('/bugs/000000000000000000000000', 'PUT', sample)).status, 404);
});
test('Malformed JSON returns 400', async () => {
  const response = await fetch(base + '/bugs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(response.status, 400);
});
test('Validation trims fields and defaults priority and status', () => {
  const result = validateBug({ title: ' test ', description: ' details ' });
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.data, { title: 'test', description: 'details', priority: 'Medium', status: 'Open' });
});
