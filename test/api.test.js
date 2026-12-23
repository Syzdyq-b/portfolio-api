const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../app');
const model = require('../models/profileModel');

let server;
let base;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});

after(() => server.close());

const sample = {
  name: 'Aruzhan Test', email: 'aru@example.com',
  title: 'Developer', biography: 'I build web APIs.'
};

async function send(method, path, status, data) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: typeof data === 'string' ? data : JSON.stringify(data)
  });
  assert.equal(response.status, status, method + ' ' + path);
  assert.match(response.headers.get('content-type'), /^application\/json/);
  const result = await response.json();
  if (status >= 400) assert.ok(typeof result.error === 'string' && result.error);
  return result;
}

const path = '/api/profiles';

test('GET returns the initial profile and a JSON list', async () => {
  const all = await send('GET', path, 200);
  assert.ok(Array.isArray(all));
  assert.deepEqual(await send('GET', path + '/1', 200), all[0]);
});

test('Profile lifecycle, protected fields and non-reused IDs', async () => {
  const created = await send('POST', path, 201, { ...sample, id: 1, skills: [5] });
  assert.ok(created.id > 1);
  assert.deepEqual(created.skills, []);
  const url = path + '/' + created.id;
  const updated = await send('PUT', url, 200, { ...sample, name: '  Sam  ', id: 99 });
  assert.equal(updated.name, 'Sam');
  assert.equal(updated.id, created.id);
  assert.deepEqual(await send('GET', url, 200), updated);
  await send('DELETE', url, 200);
  await send('GET', url, 404);
  const next = await send('POST', path, 201, sample);
  assert.ok(next.id > created.id);
  await send('DELETE', path + '/' + next.id, 200);
});

test('All four required fields are validated on POST and PUT', async () => {
  const original = await send('GET', path + '/1', 200);
  for (const field of Object.keys(sample)) {
    for (const bad of [undefined, '  ', 12, null]) {
      const body = { ...sample, [field]: bad };
      await send('POST', path, 400, body);
      await send('PUT', path + '/1', 400, body);
    }
  }
  await send('POST', path, 400, { ...sample, email: 'a@b' });
  await send('POST', path, 400);
  await send('POST', path, 400, []);
  assert.deepEqual(await send('GET', path + '/1', 200), original);
  assert.equal((await send('GET', path, 200)).length, 1);
});

test('Malformed JSON, invalid IDs and missing resources', async () => {
  const bad = await send('POST', path, 400, '{"name":');
  assert.equal(bad.error, 'Malformed JSON.');
  for (const id of ['0', '-1', '1abc', '1.5', '9999999999999999999999']) {
    await send('GET', path + '/' + id, 400);
  }
  await send('GET', '/unknown', 404);
  await send('GET', path + '/999', 404);
  await send('PUT', path + '/999', 404, sample);
  await send('DELETE', path + '/999', 404);
});

test('Skills stay with their owner through profile updates', async () => {
  const person = await send('POST', path, 201, sample);
  const url = path + '/' + person.id;
  const skills = url + '/skills';
  const added = await send('POST', skills, 201, { name: 'JavaScript' });
  const one = skills + '/' + added.id;
  assert.deepEqual(await send('GET', one, 200), added);
  await send('GET', path + '/1/skills/' + added.id, 404);
  const updated = await send('PUT', one, 200, { name: 'Node.js' });
  assert.equal(updated.name, 'Node.js');
  assert.deepEqual((await send('PUT', url, 200, sample)).skills, [updated]);
  assert.deepEqual(await send('GET', skills, 200), [updated]);
  await send('DELETE', one, 200);
  await send('GET', one, 404);
  assert.deepEqual(await send('GET', skills, 200), []);
  await send('DELETE', url, 200);
  await send('GET', skills, 404);
});

test('Invalid skill data and skill IDs', async () => {
  const skills = path + '/1/skills';
  await send('POST', skills, 400, { name: '   ' });
  await send('PUT', skills + '/1', 400, { name: 42 });
  await send('GET', skills + '/abc', 400);
  await send('DELETE', skills + '/999', 404);
});

test('A simulated model failure returns a safe 500 response', async t => {
  t.mock.method(model, 'getAll', () => { throw new Error('Test-only error'); });
  const logger = t.mock.method(console, 'error', () => {});
  const result = await send('GET', path, 500);
  assert.deepEqual(result, { error: 'Internal server error.' });
  assert.equal(logger.mock.callCount(), 1);
});
