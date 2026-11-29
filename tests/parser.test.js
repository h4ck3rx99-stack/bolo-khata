'use strict';
const test = require('node:test');
const assert = require('node:assert');
const P = require('../public/parser.js');

const customers = [
  { id: 'r1', name: 'Ramesh', nickname: 'dhobi' },
  { id: 'r2', name: 'Ramesh', nickname: 'auto wale' },
  { id: 's', name: 'Sunita', nickname: '' },
  { id: 'l', name: 'Lakshmi', nickname: '' },
];

test('Hinglish udhaar with item quantities picks the rupee amount', () => {
  const r = P.parse('Ramesh bhaiya, do kilo chawal aur ek tel, teen sau bees rupaye udhaar', customers);
  assert.strictEqual(r.intent, 'udhaar');
  assert.strictEqual(r.amount, 320);
  assert.deepStrictEqual(r.items, ['chawal', 'tel']);
  assert.strictEqual(r.matches.length, 2); // two Rameshes -> must ask which one
});

test('Devanagari sentence with nickname resolves one customer', () => {
  const r = P.parse('रमेश धोबी को तीन सौ बीस रुपये उधार', customers);
  assert.strictEqual(r.amount, 320);
  assert.strictEqual(r.matches.length, 1);
  assert.strictEqual(r.matches[0].customer.id, 'r1');
  assert.strictEqual(r.lang, 'hi');
});

test('payment vs credit by particle', () => {
  assert.strictEqual(P.parse('Sunita ne 500 diye', customers).intent, 'payment');
  assert.strictEqual(P.parse('सुनीता ने ५०० दिए', customers).intent, 'payment');
  assert.strictEqual(P.parse('Imran ko 200 diye', customers).intent, 'udhaar');
});

test('queries', () => {
  assert.strictEqual(P.parse('Sunita ka kitna baaki hai?', customers).intent, 'balance');
  assert.strictEqual(P.parse('Is hafte kisne paisa nahi diya?', customers).intent, 'unpaid');
  assert.strictEqual(P.parse('Aaj kitna udhaar gaya?', customers).intent, 'today');
  assert.strictEqual(P.parse('galat hai, hatao', customers).intent, 'undo');
  assert.strictEqual(P.parse('sabko reminder bhejo', customers).intent, 'reminder');
});

test('mixed-language numbers all become 350', () => {
  for (const t of ['three fifty', 'saade teen sau', 'teen sau pachas', 'munnooru aivattu', '350', '₹350', 'Rs. 350', 'teen pachas']) {
    assert.strictEqual(P.extractAmount(P.tokenize(t)).amount, 350, t);
  }
});

test('fractions and big numbers', () => {
  const v = (t) => P.extractAmount(P.tokenize(t)).amount;
  assert.strictEqual(v('dedh sau'), 150);
  assert.strictEqual(v('sawa sau'), 125);
  assert.strictEqual(v('paune do sau'), 175);
  assert.strictEqual(v('dhai hazaar'), 2500);
  assert.strictEqual(v('2 hazaar 5 sau'), 2500);
  assert.strictEqual(v('₹1,450'), 1450);
  assert.strictEqual(v('do kilo chawal'), null); // quantity only, no amount
});

test('Kannada sentence', () => {
  const r = P.parse('Lakshmi avarige munnooru aivattu rupayi saala', customers);
  assert.strictEqual(r.intent, 'udhaar');
  assert.strictEqual(r.amount, 350);
  assert.strictEqual(r.matches[0].customer.id, 'l');
  assert.strictEqual(r.lang, 'kn');
});

test('yes / no / ordinal in many languages', () => {
  for (const y of ['haan', 'हाँ', 'ok', 'sari', 'ಹೌದು', 'சரி']) assert.strictEqual(P.yesNo(y), 'yes', y);
  for (const n of ['nahi', 'नहीं', 'galat', 'illa', 'இல்லை']) assert.strictEqual(P.yesNo(n), 'no', n);
  assert.strictEqual(P.ordinal('doosra wala'), 1);
  assert.strictEqual(P.ordinal('pehla'), 0);
});

test('transliteration for name matching', () => {
  assert.ok(P.similar('रमेश', 'Ramesh'));
  assert.ok(P.similar('सुनीता', 'Sunita'));
  assert.ok(P.similar('ಲಕ್ಷ್ಮಿ', 'Lakshmi'));
  assert.ok(!P.similar('Suresh', 'Ramesh'));
});

test('new customer name is guessed from the start of the sentence', () => {
  const r = P.parse('Suresh three fifty on credit', customers);
  assert.strictEqual(r.matches.length, 0);
  assert.strictEqual(r.name, 'Suresh');
  assert.strictEqual(r.amount, 350);
});
