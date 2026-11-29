'use strict';
const test = require('node:test');
const assert = require('node:assert');
const os = require('os');
const fs = require('fs');
const path = require('path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'bk-'));
delete process.env.GEMINI_API_KEY;
const { app } = require('../server.js');

let server; let base;
test.before(() => new Promise((resolve) => {
  server = app.listen(0, () => { base = 'http://127.0.0.1:' + server.address().port; resolve(); });
}));
test.after(() => server.close());

const j = async (method, url, body) => {
  const r = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, body: await r.json() };
};

test('starts with demo data and no AI key', async () => {
  const r = await j('GET', '/api/state');
  assert.strictEqual(r.status, 200);
  assert.ok(r.body.customers.length >= 5);
  assert.strictEqual(r.body.ai.enabled, false);
  assert.match(r.body.ai.message, /key not set/i);
});

test('serves the app page', async () => {
  const r = await fetch(base + '/');
  const html = await r.text();
  assert.strictEqual(r.status, 200);
  assert.match(html, /Bolo Khata/);
});

test('parse endpoint says key not set', async () => {
  const r = await j('POST', '/api/parse', { text: 'Ramesh 300 udhaar' });
  assert.strictEqual(r.status, 501);
  assert.match(r.body.error, /key not set/i);
});

test('create customer and entries, idempotent replay, delete', async () => {
  const c = await j('POST', '/api/customers', { id: 'c-test', name: 'Suresh', lang: 'hi' });
  assert.strictEqual(c.status, 201);
  const e = { id: 'e-test', customerId: 'c-test', type: 'udhaar', amount: 350, items: ['chawal'] };
  assert.strictEqual((await j('POST', '/api/entries', e)).status, 201);
  assert.strictEqual((await j('POST', '/api/entries', e)).status, 200); // offline replay does not duplicate
  const s = await j('GET', '/api/state');
  assert.strictEqual(s.body.entries.filter((x) => x.id === 'e-test').length, 1);
  await j('DELETE', '/api/entries/e-test');
  const s2 = await j('GET', '/api/state');
  assert.strictEqual(s2.body.entries.filter((x) => x.id === 'e-test').length, 0);
});

test('rejects entries without a valid amount or customer', async () => {
  assert.strictEqual((await j('POST', '/api/entries', { customerId: 'c-test', type: 'udhaar', amount: 0 })).status, 400);
  assert.strictEqual((await j('POST', '/api/entries', { customerId: 'nope', type: 'udhaar', amount: 10 })).status, 400);
  assert.strictEqual((await j('POST', '/api/entries', { customerId: 'c-test', type: 'gift', amount: 10 })).status, 400);
});
