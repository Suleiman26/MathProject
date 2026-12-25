// node --test src/components/eqbox/own-eq.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEXT, checkCalc, checkOwn } from './own-eq.js';

/* a triangle with the side a, the height h to it and the area S = ah/2 */
const area = (a, h) => ({
  at: [{ a, h }, { a: a + 1.3, h: h + 0.7 }, { a: a - 0.9, h: h + 2.1 }], x: (p) => p.h, letter: 'h', names: ['PM', 'MP'], what: 'הגובה',
  known: [(p) => p.a, (p) => (p.a * p.h) / 2, (p) => p.a / 2, (p) => p.a * p.h], rule: 'שטח = צלע כפול גובה לחלק ל-2', done: 'תשובה', wrong: [{ x: (p) => p.h / 2, msg: 'חסרה החלוקה ב-[[2]]' }],
});
test('every right form of the area equation is accepted', () => {
  for (const [a, h] of [[35, 16.8], [24, 7], [18, 11], [10, 8]]) {
    const S = (a * h) / 2, s = area(a, h);
    for (const e of [`${a}h/2=${S}`, `${a}*h/2 = ${S}`, `${S}=${a}h/2`, `h*${a}/2=${S}`, `${a}*h=${2 * S}`, `${a}h=2*${S}`, `0.5*${a}*h=${S}`, `${a / 2}h=${S}`, `h=2*${S}/${a}`, `(${a}*h)/2=${S}`, `${a}*PM/2=${S}`, `${a}:2*h=${S}`, `${S}*2/h=${a}`, `${a}/2=${S}/h`, `${a}h-${2 * S}=0`]) assert.ok(checkOwn(s, e).ok, `${a} ${h}: ${e} ${JSON.stringify(checkOwn(s, e))}`);
  }
});
test('a wrong equation is refused, also when its root is right by chance', () => {
  const s = area(35, 16.8), S = 294;
  for (const e of [`35h=${S}`, `h+35=${S}`, `35h/2=${S + 1}`, `35+h/2=${S}`, `h/2=${S}`, `35h/2=35`]) assert.ok(!checkOwn(s, e).ok && !checkOwn(s, e).format, e);
  assert.equal(checkOwn(s, `35h=${S}`).msg, 'חסרה החלוקה ב-[[2]]');
  for (const e of ['h+277.2=294', '2h=33.6', '10h=168', '35h-588=h-16.8']) { const r = checkOwn(s, e); assert.ok(!r.ok && r.format, `${e} ${JSON.stringify(r)}`); }
  assert.match(checkOwn(s, '35h=35h').msg, /נכונה לכל מספר/); assert.match(checkOwn(s, '10h=300').msg, /המספר \[\[(10|300)\]\] לא מופיע/);
});
test('what is not an equation yet gets a friendly note', () => {
  const s = area(24, 7);
  for (const [e, m] of [['', TEXT.empty], ['24h/2', TEXT.noEq], ['24h=1=2', TEXT.two], ['24h=', TEXT.side], ['h=7', 'תשובה'], ['(24h/2=84', TEXT.paren]]) { const r = checkOwn(s, e); assert.ok(!r.ok && r.format, e); assert.equal(r.msg, m); }
  for (const e of ['24y=84', '24*7/2=84', '24h/0=84', '24*/h=2']) assert.ok(checkOwn(s, e).format, e);
});
test('a calculation: in one line, in parts, and a slip in the result', () => {
  const s = { at: [{ a: 32 }, { a: 34.3 }, { a: 30.3 }], x: (p) => (180 - p.a) / 2, known: [(p) => p.a, (p) => 180 - p.a], mids: [(p) => 180 - p.a], midText: (t) => `נכון ${t}`, unit: '°', rule: 'כלל' };
  for (const e of ['(180-32)/2', '(180 - 32) : 2', '148/2', '90-32/2', '(180°-32°):2=74°', 'x=(180-32)/2', '(180-32)/2=']) assert.equal(checkCalc(s, e).value, '74', e);
  assert.equal(checkCalc(s, '(180-32):2').line, '(180° - 32°) : 2 = 74°'); assert.equal(checkCalc(s, '180-32').mid, '180° - 32° = 148°'); assert.equal(checkCalc(s, '148:2').line, '148° : 2 = 74°');
  assert.equal(checkCalc(s, '(180-32):2=75').msg, TEXT.again('75°')); assert.ok(checkCalc(s, '180-32/2').msg); assert.ok(checkCalc(s, '100-26').note); assert.ok(checkCalc(s, '74').note); assert.ok(checkCalc(s, '').note); assert.ok(checkCalc(s, '32/0').note); assert.ok(checkCalc(s, '32+').note);
  const t = { ...s, x: (p) => 180 - 2 * p.a, known: [(p) => p.a] }; assert.equal(checkCalc(t, '180-2*32').line, '180° - 2 * 32° = 116°'); assert.equal(checkCalc(t, '180-32-32').value, '116');
});
