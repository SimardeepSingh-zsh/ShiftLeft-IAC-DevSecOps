// Run with: npm test
const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');

describe('app', () => {
  let server;
  let base;

  before(async () => {
    delete process.env.ENABLE_INSECURE_DEMO;
    const app = require('../src/index.js');
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(() => server.close());

  it('GET /health returns ok', async () => {
    const res = await fetch(`${base}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
  });

  it('GET /greet truncates the name to 50 characters', async () => {
    const res = await fetch(`${base}/greet?name=${'a'.repeat(80)}`);
    const { message } = await res.json();
    assert.equal(message, `Hello, ${'a'.repeat(50)}!`);
  });

  it('does not expose /insecure-eval unless ENABLE_INSECURE_DEMO=true', async () => {
    const res = await fetch(`${base}/insecure-eval?code=process.pid`);
    assert.equal(res.status, 404);
  });
});
