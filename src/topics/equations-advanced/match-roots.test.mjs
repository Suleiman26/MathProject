/* qtypes ea-6-4-e: node --test src/topics/equations-advanced/match-roots.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, spec, why, forms, boxesOf, IDS, FIRST, TEXT } from './match-roots.js';
import { seeded } from './more-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';
import { isRoot, sidesAt, pieces, splitsOf, listed } from './match-testkit.mjs';

/* the box from the shown equation: which whole numbers solve it */
const rootsOf = (eq) => { const out = []; for (let x = -12; x <= 12; x++) if (isRoot(eq, x)) out.push(x); return out; };
const boxOf = (eq, it) => ({ '': 'NONE', [`${it.k}`]: 'ONE', [`0,${it.k}`]: 'ZK', [`${-it.k},${it.k}`]: 'PM' }[rootsOf(eq).join()]);
const deal = (seed) => makeDeck(seeded(seed));

test('4000 rounds: boxes by putting numbers in, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => deal(11), spec, boxOf, n: 4000,
    rules: {
      'the square number is printed → k and −k': (t, it) => (new RegExp(`(^|\\D)${it.k * it.k}(\\D|$)`).test(t) ? 'PM' : null),
      'plus → none, brackets → one, x twice → 0 and k': (t) => (/^x\(|^\(.*\)\(/.test(t) || /^\(/.test(t) ? 'ONE' : /\+/.test(t) ? 'NONE' : /x.*x/.test(t) ? 'ZK' : 'PM'),
      'a minus before a number at the end → none': (t) => (/= -/.test(t) ? 'NONE' : null),
    },
  });
  assert.ok(out.empty > 0.1 && out.empty < 0.6);
  assert.ok(out.rules['plus → none, brackets → one, x twice → 0 and k'].card <= 0.55);
});
test('no equation has another real solution than its box says', () => {
  for (let k = 2; k <= 9; k++) for (const b of IDS) for (const f of forms(b, k, 5)) {
    const want = { PM: [-k, k], ONE: [k], ZK: [0, k], NONE: [] }[b];
    assert.deepEqual(rootsOf(f.math), want, f.math);
    let flips = 0, prev = null;                       // a sign change anywhere = a root; none may lie outside `want`
    for (let x = -100.05; x < 100; x += 0.1) { const [l, r] = sidesAt(f.math, x), s = Math.sign(l - r); if (prev !== null && s !== prev) flips++; prev = s; }
    assert.equal(flips, b === 'PM' || b === 'ZK' ? 2 : 0, f.math);
  }
});
test('the whole message table: every form × every wrong box, each number put in', () => {
  let n = 0;
  for (let k = 2; k <= 9; k++) for (const b of IDS) for (const f of forms(b, k, 6)) for (const said of IDS) {
    if (said === b) continue;
    n++;
    const w = why(f, said); lint(w); lint(f.note);
    const at = /x = (-?\d+)\]\]/.exec(w);
    if (b === 'NONE') { const v = Number(/\[\[(-\d+)\]\]/.exec(w)[1]); for (const x of [0, 1, 2.5, -3]) { const [l, r] = sidesAt(f.math, x); assert.ok(Math.abs(Math.abs(l - r) - Math.abs(x * x - v)) < 1e-9, w); } continue; }
    const x = Number(at[1]), [l, r] = sidesAt(f.math, x), claims = { PM: [-k, k], ONE: [k], ZK: [0, k], NONE: [] }[said];
    if (/שני האגפים שווים/.test(w)) { assert.ok(l === r, w); assert.ok(!claims.includes(x), `${w}: the box ${said} already says it`); }
    else { assert.notEqual(l, r, w); assert.deepEqual(pieces(w).slice(1).map(Number), [l, r], w); assert.ok(claims.includes(x), w); }
  }
  assert.ok(n >= 8 * 17 * 3);
});
test('the rounds: splits, always a hidden square, his four first', () => {
  const s = splitsOf(deal(5), spec, 4000); console.log(JSON.stringify(s));
  assert.ok(s.three > 0.2 && s.three < 0.3);
  const r = seeded(3);
  for (let i = 0; i < 3000; i++) { const it = make(r); assert.ok(it.cards.length === 6 && it.cards.some((c) => c.box === 'ONE' && !c.math.startsWith('('))); }
  const shown = FIRST[0].cards.map((c) => c.math);
  for (const q of ['x^2 - 16 = 0', '(x - 4)^2 = 0', 'x^2 - 4x = 0', 'x^2 + 16 = 0']) assert.ok(shown.includes(q));
  boxesOf(9).forEach((b) => lint(b.title)); lint(TEXT.ask); lint(TEXT.lesson);
  assert.ok(listed('ea-6-4-e', 'MatchRoots'));
});
