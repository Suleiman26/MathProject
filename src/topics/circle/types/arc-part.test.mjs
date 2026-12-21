// node --test src/topics/circle/types/arc-part.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, PARTS, ksOf, NOT_REDUCED, head, check1, check2, msg1, msg2, solved1, solved2, lesson } from './arc-part.js';
import { gcd } from '../../equations-advanced/more-kit.js';
import { seeded } from './circ-kit.js';
import { lint, noStop, sample, deckRules, share, about, maths, passes } from './circ-testkit.mjs';

const cards = sample(makeDeck, seeded(51), 4000);
const given = (it) => maths(head(it)).map((s) => parseInt(s, 10));
test('right answers, from the shown text', () => {
  deckRules(makeDeck, seeded, 1);
  console.log(`cir-5-1-g: ${PARTS.reduce((n, [, q]) => n + ksOf(q).length, 0)} pairs`);
  for (const it of cards) {
    const [A, C] = given(it), g = gcd(A, C);
    assert.ok(g > 1 && A < C && C <= 60 && C % 2 === 0, head(it));
    assert.ok(passes(check1(it, [[String(A / g), String(C / g)]])));
    assert.ok(Number.isInteger((360 * A) / C)); assert.ok(passes(check2(it, [String((360 * A) / C)]))); assert.ok(passes(check2(it, [`${(360 * A) / C}°`])));
    assert.equal(/π/.test(head(it)), it.kind === 'PI');
  }
});
test('an equal fraction that is not reduced: a note, never right and never wrong', () => {
  for (const it of cards) {
    const [A, C] = given(it);
    for (const v of [[A, C], [`${A}π`, `${C}π`], [2 * it.p, 2 * it.q], [it.deg, 360]]) assert.deepEqual(check1(it, [v.map(String)]), { missing: [0], note: NOT_REDUCED });
  }
  const it = cards[0];
  assert.deepEqual(check1(it, [['', '']]), { empty: true });
  assert.match(check1(it, [['1', '']]).note, /המכנה/); assert.match(check1(it, [['', '4']]).note, /המונה/);
  assert.match(check1(it, [['1', '0']]).note, /0/); assert.match(check1(it, [['0.5', '2']]).note, /שלם/); assert.match(check1(it, [['5π', '20']]).note, /שלם/);
  assert.ok(passes(check1({ p: 1, q: 4 }, [['π', '4π']])));
});
test('messages are true', () => {
  for (const it of cards) {
    const { p, q } = it;
    const say = (n, d) => { const r = check1(it, [[String(n), String(d)]]); assert.deepEqual(r.ok, [false], `${it.sig} ${n}/${d}`); return r.msgs[0]; };
    assert.match(say(q, p), /הפוך/); assert.match(say(p, q - p), /לא לחלק שנשאר/);
    if (q !== 2) assert.match(say(q - p, q), /החלק שנשאר/);
    // step 2: the message says what the typed value really is
    for (let v = 1; v < 400; v++) {
      if (v === it.deg) { assert.ok(passes(check2(it, [String(v)]))); continue; }
      const m = check2(it, [String(v)]).msgs[0];
      if (/זה רק/.test(m)) assert.ok(p > 1 && v * q === 360); else if (/שאר/.test(m)) assert.equal(v + it.deg, 360); else if (/180/.test(m)) assert.equal(v * q, 180 * p);
    }
    if (p > 1) assert.match(msg2(it, 360 / q), /זה רק/);
    if (it.deg !== 180 && !(p > 1 && 360 - it.deg === 360 / q)) assert.match(msg2(it, 360 - it.deg), /שאר/);
  }
});
test('texts', () => {
  lint(TEXT.ask);
  for (const it of cards) {
    [head(it), solved1(it), solved2(it), lesson(it)].forEach((s) => { lint(s); noStop(s); });
    const m = [[1, 1], [it.q, it.p], [it.p, it.q - it.p], [it.q - it.p, it.q]].map(([n, d]) => msg1(it, { n, d }));
    [...m, ...[360 / it.q, 360 - it.deg, it.deg / 2, 7].map((v) => msg2(it, v)), NOT_REDUCED].forEach((s) => { lint(s, { fb: true }); noStop(s); });
  }
});
test('rates', () => {
  about(share(cards, (it) => it.kind === 'PI'), 0.6);
  const best = Math.max(...PARTS.map(([p, q]) => { const s = share(cards, (it) => it.p === p && it.q === q); about(s, 1 / 18, 0.015); return s; }));
  console.log(`cir-5-1-g: best single guess ${best.toFixed(3)}, copying the two numbers 0`);
});
