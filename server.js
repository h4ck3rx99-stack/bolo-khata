/*
 * Bolo Khata server.
 * - Serves the voice web app from /public
 * - Stores customers and entries in a JSON file (data/db.json)
 * - Optional AI parser (Gemini) when GEMINI_API_KEY is set; otherwise the
 *   built-in rule parser in the browser does all the work. No key is needed
 *   to start or use the app.
 */
'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

// ------------------------------------------------------------------ storage
function daysAgo(n, hour = 11) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

function seedData() {
  const c = (id, name, nickname, phone, lang) => ({ id, name, nickname, phone, lang, createdAt: daysAgo(40) });
  const customers = [
    c('c-ramesh-d', 'Ramesh', 'dhobi', '9845000001', 'hi'),
    c('c-ramesh-a', 'Ramesh', 'auto wale', '9845000002', 'hi'),
    c('c-sunita', 'Sunita', 'teacher', '9845000003', 'hi'),
    c('c-imran', 'Imran', 'bakery', '9845000004', 'hi'),
    c('c-lakshmi', 'Lakshmi', 'flower shop', '9845000005', 'kn'),
    c('c-murugan', 'Murugan', 'security', '9845000006', 'ta'),
  ];
  const e = (customerId, type, amount, items, ago, hour) => ({
    id: 'e-' + crypto.randomUUID(), customerId, type, amount, items, status: 'confirmed',
    raw: '', lang: 'hi', createdAt: daysAgo(ago, hour),
  });
  const entries = [
    e('c-ramesh-d', 'udhaar', 850, ['atta', 'dal'], 9, 10),
    e('c-ramesh-d', 'udhaar', 280, ['doodh'], 3, 9),
    e('c-ramesh-a', 'udhaar', 1200, ['chawal', 'tel'], 12, 18),
    e('c-ramesh-a', 'payment', 500, [], 5, 19),
    e('c-sunita', 'udhaar', 640, ['cheeni', 'chai patti'], 8, 17),
    e('c-sunita', 'payment', 640, [], 1, 18),
    e('c-imran', 'udhaar', 2100, ['maida', 'ghee'], 15, 8),
    e('c-imran', 'udhaar', 450, ['ande'], 2, 8),
    e('c-lakshmi', 'udhaar', 390, ['akki'], 6, 12),
    e('c-murugan', 'udhaar', 760, ['arisi', 'paruppu'], 4, 20),
  ];
  return { customers, entries, updatedAt: new Date().toISOString() };
}

let db;
function loadDb() {
  try {
    db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    if (!Array.isArray(db.customers) || !Array.isArray(db.entries)) throw new Error('bad shape');
  } catch {
    db = seedData();
    saveDb();
  }
}

let writing = Promise.resolve();
function saveDb() {
  db.updatedAt = new Date().toISOString();
  const snapshot = JSON.stringify(db, null, 2);
  writing = writing.then(() => new Promise((resolve) => {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = DB_FILE + '.tmp';
    fs.writeFile(tmp, snapshot, (err) => {
      if (err) { console.error('save failed', err); return resolve(); }
      fs.rename(tmp, DB_FILE, (err2) => { if (err2) console.error('rename failed', err2); resolve(); });
    });
  }));
  return writing;
}

// --------------------------------------------------------------- validation
const LANGS = ['hi', 'en', 'kn', 'ta', 'te'];
const clean = (v, max = 80) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, max);

function validCustomer(body) {
  const name = clean(body.name, 60);
  if (!name) return { error: 'name is required' };
  return {
    value: {
      id: clean(body.id, 64) || 'c-' + crypto.randomUUID(),
      name,
      nickname: clean(body.nickname, 60),
      phone: clean(body.phone, 15).replace(/[^\d+]/g, ''),
      lang: LANGS.includes(body.lang) ? body.lang : 'hi',
    },
  };
}

function validEntry(body) {
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000000) return { error: 'amount must be a positive number' };
  if (!['udhaar', 'payment'].includes(body.type)) return { error: 'type must be udhaar or payment' };
  if (!db.customers.some((c) => c.id === body.customerId)) return { error: 'unknown customer' };
  return {
    value: {
      id: clean(body.id, 64) || 'e-' + crypto.randomUUID(),
      customerId: body.customerId,
      type: body.type,
      amount: Math.round(amount * 100) / 100,
      items: Array.isArray(body.items) ? body.items.slice(0, 10).map((i) => clean(i, 30)).filter(Boolean) : [],
      status: body.status === 'draft' ? 'draft' : 'confirmed',
      raw: clean(body.raw, 300),
      lang: LANGS.includes(body.lang) ? body.lang : 'hi',
      createdAt: body.createdAt && !Number.isNaN(Date.parse(body.createdAt)) ? new Date(body.createdAt).toISOString() : new Date().toISOString(),
    },
  };
}

// ---------------------------------------------------------------- optional AI
async function aiParse(text, customers) {
  const prompt = [
    'You read one sentence spoken by an Indian kirana shop owner (Hindi, English, Kannada, Tamil or a mix).',
    'Return ONLY JSON: {"intent":"udhaar|payment|balance|unpaid|today|reminder|undo|unknown",',
    '"customer": string or null, "amount": number or null, "items": string[], "lang": "hi|en|kn|ta"}.',
    'udhaar = shop gave goods on credit to the customer. payment = customer paid money back.',
    'amount is the rupee amount, not item quantities. Convert number words in any language to digits.',
    'Known customers: ' + customers.map((c) => c.name + (c.nickname ? ' (' + c.nickname + ')' : '')).join(', '),
    'Sentence: ' + JSON.stringify(text),
  ].join('\n');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0, responseMimeType: 'application/json' },
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error('AI request failed: ' + res.status);
  const data = await res.json();
  const out = data && data.candidates && data.candidates[0] && data.candidates[0].content &&
    data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
  const parsed = JSON.parse(String(out || '{}').replace(/^```json|```$/g, ''));
  return {
    intent: clean(parsed.intent, 20) || 'unknown',
    customer: parsed.customer ? clean(parsed.customer, 60) : null,
    amount: Number.isFinite(Number(parsed.amount)) && Number(parsed.amount) > 0 ? Number(parsed.amount) : null,
    items: Array.isArray(parsed.items) ? parsed.items.slice(0, 10).map((i) => clean(i, 30)) : [],
    lang: LANGS.includes(parsed.lang) ? parsed.lang : null,
  };
}

// --------------------------------------------------------------------- app
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/state', (req, res) => {
  res.json({
    customers: db.customers,
    entries: db.entries,
    ai: { enabled: Boolean(GEMINI_API_KEY), provider: GEMINI_API_KEY ? 'gemini' : null,
      message: GEMINI_API_KEY ? 'AI parser on' : 'AI key not set - using built-in parser' },
  });
});

app.post('/api/customers', (req, res) => {
  const { value, error } = validCustomer(req.body || {});
  if (error) return res.status(400).json({ error });
  const existing = db.customers.find((c) => c.id === value.id);
  if (existing) return res.json(existing); // idempotent for offline replays
  value.createdAt = new Date().toISOString();
  db.customers.push(value);
  saveDb();
  res.status(201).json(value);
});

app.patch('/api/customers/:id', (req, res) => {
  const c = db.customers.find((x) => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'not found' });
  const { value, error } = validCustomer({ ...c, ...req.body, id: c.id });
  if (error) return res.status(400).json({ error });
  Object.assign(c, value);
  saveDb();
  res.json(c);
});

app.post('/api/entries', (req, res) => {
  const { value, error } = validEntry(req.body || {});
  if (error) return res.status(400).json({ error });
  const existing = db.entries.find((e) => e.id === value.id);
  if (existing) return res.json(existing);
  db.entries.push(value);
  saveDb();
  res.status(201).json(value);
});

app.patch('/api/entries/:id', (req, res) => {
  const e = db.entries.find((x) => x.id === req.params.id);
  if (!e) return res.status(404).json({ error: 'not found' });
  if (req.body.status) e.status = req.body.status === 'draft' ? 'draft' : 'confirmed';
  if (req.body.amount != null) {
    const a = Number(req.body.amount);
    if (!Number.isFinite(a) || a <= 0) return res.status(400).json({ error: 'bad amount' });
    e.amount = Math.round(a * 100) / 100;
  }
  saveDb();
  res.json(e);
});

app.delete('/api/entries/:id', (req, res) => {
  const before = db.entries.length;
  db.entries = db.entries.filter((e) => e.id !== req.params.id);
  if (db.entries.length !== before) saveDb();
  res.json({ ok: true });
});

app.post('/api/parse', async (req, res) => {
  if (!GEMINI_API_KEY) return res.status(501).json({ error: 'AI key not set', fallback: 'rules' });
  const text = clean(req.body && req.body.text, 400);
  if (!text) return res.status(400).json({ error: 'text is required' });
  try {
    res.json(await aiParse(text, db.customers));
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: 'AI unavailable', fallback: 'rules' });
  }
});

app.post('/api/reset', (req, res) => {
  db = seedData();
  saveDb();
  res.json({ ok: true });
});

app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.use((req, res) => res.status(404).json({ error: 'not found' }));

loadDb();
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bolo Khata running on http://localhost:${PORT}`);
    console.log(GEMINI_API_KEY ? 'AI parser: Gemini (' + GEMINI_MODEL + ')' : 'AI key not set - using built-in parser');
  });
}

module.exports = { app, seedData };
