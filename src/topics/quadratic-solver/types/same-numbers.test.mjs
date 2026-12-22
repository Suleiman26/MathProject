/* qtypes qs-6-1-f: node --test src/topics/quadratic-solver/types/same-numbers.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, skins, why, IDS, FIRST, TEXT, eqOf } from './same-numbers.js';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkDeck, lint } from '../../../components/sort/sort-testkit.mjs';
import { calc, splitsOf } from '../../equations-advanced/match-testkit.mjs';

/* the story read by itself, word by word, into a value of (small, big) */
const value = (t, s, b) => {
  const half = /^חצי מ/.test(t) ? 0.5 : 1;
  if (/היקף|גדר סביב/.test(t)) return 2 * s + 2 * b;
  if (/פעמיים הסכום/.test(t)) return 2 * (s + b);
  if (/השטח של משולש ישר/.test(t)) return (s * b) / 2;
  if (/ יחד הם /.test(t)) return s + b;
  if (/מכפלה|שטח של מלבן|השטח של גינה/.test(t)) return half * s * b;
  if (/^הסכום/.test(t)) return s + b;
  throw new Error(t);
};
const boxOf = (t, it) => IDS.find((b) => [3, 7.5, 11].every((x) => Math.abs(calc(eqOf(b, it.d, it.N).split(' = ')[0], x) - value(t, x, x + it.d)) < 1e-9));
const deal = (seed) => makeDeck(seeded(seed));

test('4000 rounds: the story read by itself gives the equation; word and length shortcuts', () => {
  const has = (re, b) => (t) => (re.test(t) ? b : null);
  const byLen = (t, it) => { const v = it.cards.map((c) => c.text.length).sort((a, b) => a - b); return ['SUM', 'MUL', 'TRI', 'PER'][Math.min(3, Math.floor((4 * v.indexOf(t.length)) / v.length))]; };
  const out = checkDeck({
    makeDeck: () => deal(9), spec, boxOf, n: 4000,
    rules: {
      'מלבן → perimeter': has(/מלבן|מלבנית/, 'PER'), 'משולש → triangle': has(/משולש/, 'TRI'), 'שטח → product': has(/שטח/, 'MUL'), 'שטח → half': has(/שטח/, 'TRI'),
      'סכום → sum': has(/סכום/, 'SUM'), 'מכפלה → product': has(/מכפלה/, 'MUL'), 'מספרים → sum': has(/מספרים/, 'SUM'),
    },
  });
  assert.ok(out.empty > 0.1);
  let hit = 0; const dl = deal(5); for (let i = 0; i < 4000; i++) { const it = dl(); hit += it.cards.filter((c) => byLen(c.text, it) === c.box).length / 5; }
  console.log(`  by the length of the story: ${(hit / 4000).toFixed(2)}`); assert.ok(hit / 4000 < 0.35);
  const s = splitsOf(deal(4), spec, 4000); console.log(JSON.stringify(s)); assert.ok(s.three > 0.2 && s.three < 0.3);
  const d = deal(2);
  for (let i = 0; i < 2000; i++) { const it = d(), x = (-it.d + Math.sqrt(it.d ** 2 + 4 * it.N)) / 2; assert.ok(Number.isInteger(x) && it.N > 2 * it.d, `${it.d} ${it.N}`); }
});
test('every story × every wrong equation; two lines at most on a card', () => {
  for (let d = 2; d <= 7; d++) for (const b of IDS) skins(b, d, 90).forEach(([text, mean], i) => {
    lint(text); assert.ok(text.replace(/\[|\]/g, '').length <= 78, `${text.length} ${text}`);
    for (const said of IDS) if (said !== b) { const w = why({ mean }, said); lint(w, { fb: true }); assert.ok(!w.includes('='), w); }
    assert.equal(boxOf(text, { d, N: 90 }), b, `${b}${i}`);
  });
});
test('his four stories first, texts', () => {
  const t = FIRST[0].cards.map((c) => c.text.replace(/\[|\]/g, ''));
  for (const s of ['המכפלה של שני מספרים שההפרש ביניהם 3 היא 40', 'הסכום של שני מספרים שההפרש ביניהם 3 הוא 40', 'ההיקף של מלבן שאורכו גדול מרוחבו ב-3 הוא 40']) assert.ok(t.includes(s), s);
  Object.values(TEXT).forEach((s) => lint(s));
});
