// Integration smoke test for a running backend and MongoDB.
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const base = process.env.TEST_API_URL || 'http://localhost:5000/api';
let tokenA, tokenB, taskId;
async function request(path, method = 'GET', data, token) {
  const response = await fetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    },
    ...(data === undefined ? {} : { body: JSON.stringify(data) })
  });
  return { status: response.status, body: await response.json() };
}

async function main() {
  const id = randomUUID().slice(0, 12);
  for (const suffix of ['a', 'b']) {
    const email = `test-${id}-${suffix}@example.com`;
    const password = 'DemoTestPassword123!';
    const result = await request('/auth/signup', 'POST', { username: `test-${id}-${suffix}`, email, password });
    assert.equal(result.status, 201, JSON.stringify(result.body));
    const login = await request('/auth/login', 'POST', { identifier: email, password });
    assert.equal(login.status, 200, JSON.stringify(login.body));
    assert.ok(login.body.token);
    if (suffix === 'a') tokenA = login.body.token;
    else tokenB = login.body.token;
  }
  assert.equal((await request('/tasks')).status, 401);
  assert.equal((await request('/tasks', 'GET', undefined, 'invalid')).status, 401);
  const created = await request('/tasks', 'POST', { title: 'Test task', description: 'Test description', dueDate: '2027-01-01' }, tokenA);
  assert.equal(created.status, 201, JSON.stringify(created.body));
  taskId = created.body.data._id;
  assert.equal((await request('/tasks', 'GET', undefined, tokenA)).body.data.some(task => task._id === taskId), true);
  assert.equal((await request('/tasks', 'GET', undefined, tokenB)).body.data.some(task => task._id === taskId), false);
  assert.equal((await request('/tasks/' + taskId, 'GET', undefined, tokenB)).status, 404);
  assert.equal((await request('/tasks/' + taskId, 'PATCH', { title: 'Forbidden' }, tokenB)).status, 404);
  assert.equal((await request('/tasks/' + taskId, 'DELETE', undefined, tokenB)).status, 404);
  const updated = await request('/tasks/' + taskId, 'PATCH', { title: 'Updated', description: 'Changed', dueDate: '2027-01-02', isCompleted: true }, tokenA);
  assert.equal(updated.status, 200, JSON.stringify(updated.body));
  assert.equal(updated.body.data.title, 'Updated');
  assert.equal(updated.body.data.description, 'Changed');
  assert.equal(updated.body.data.dueDate.slice(0, 10), '2027-01-02');
  assert.equal(updated.body.data.isCompleted, true);
  const deleted = await request('/tasks/' + taskId, 'DELETE', undefined, tokenA);
  assert.equal(deleted.status, 200);
  assert.equal((await request('/tasks/' + taskId, 'GET', undefined, tokenA)).status, 404);
  taskId = null;
  console.log('PASS: signup, login, JWT protection, CRUD, completion and account isolation');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(async () => {
  if (taskId && tokenA) await request('/tasks/' + taskId, 'DELETE', undefined, tokenA).catch(() => {});
});
