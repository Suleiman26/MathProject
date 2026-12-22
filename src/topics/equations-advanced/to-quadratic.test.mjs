/* qtypes ea-5-1-e: node --test src/topics/equations-advanced/to-quadratic.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, spec, why, card, boxesOf, IDS, ARR, PAIRS, FIRST, TEXT } from './to-quadratic.js';
import { seeded } from './more-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';
import { calc, sidesAt, pieces, splitsOf, listed } from './match-testkit.mjs';

const XS = [-3.7, -1.3, 0.6, 2.4, 7.1];
/* ±(left − right) · x = the quadratic of the box, for every x */
const fits = (eq, quad) => [1, -1].some((s) => XS.every((x) => { const [l, r] = sidesAt(eq, x); return Math.abs(s * (l - r) * x - calc(quad, x)) < 1e-6; }));
const quadOf = (b) => pieces(b.title)[0].replace(' = 0', '');
const boxOf = (eq, it) => { const f = boxesOf(it.P, it.Q).filter((b) => fits(eq, quadOf(b))); assert.equal(f.length, 1, eq); return f[0].id; };
const deal = (seed) => makeDeck(seeded(seed));
/* the sign printed in front of the number / of the fraction */
const signs = (t) => { const at = (re) => { const m = re.exec(` = ${t}`.replace(/= /g, '= +').replace(/\+-/g, '-').replace(/ ([+-]) /g, '$1')); return m[1] === '-' ? 'M' : 'P'; }; return [at(/([+-])\d+(?![|x])/), at(/([+-])\{/)]; };
const flip = (s) => (s === 'P' ? 'M' : 'P');

test('4000 rounds: boxes by value, reasons, shortcuts', () => {
  assert.deepEqual(signs('-{6|x} = 5 - x'), ['P', 'M']); assert.deepEqual(signs('x - 5 = {6|x}'), ['M', 'P']);
  const out = checkDeck({
    makeDeck: () => deal(11), spec, boxOf, n: 4000,
    rules: {
      'the signs as printed': (t) => signs(t).join(''),
      'both signs turned': (t) => signs(t).map(flip).join(''),
      'the number turns, the fraction stays': (t) => { const [b, c] = signs(t); return flip(b) + c; },
      'the fraction turns, the number stays': (t) => { const [b, c] = signs(t); return b + flip(c); },
    },
  });
  assert.ok(out.rules['the signs as printed'].card < 0.3);
  assert.ok(out.empty > 0.1);
});
test('every arrangement and its note say the same quadratic; the message is true and tells no sign', () => {
  for (const [P, Q] of PAIRS) {
    assert.ok(P !== Q && P <= 9 && Q >= 2 && Q <= 12);
    for (const b of IDS) for (const a of ARR) {
      const c = card(b, a, P, Q), quad = quadOf(boxesOf(P, Q).find((x) => x.id === b));
      assert.ok(fits(c.math, quad), c.math); lint(c.note);
      const n = pieces(c.note)[0]; assert.ok([1, -1].some((s) => XS.every((x) => { const [l, r] = sidesAt(n, x); return Math.abs(s * (l - r) - calc(quad, x)) < 1e-6; })), n);
      const w = why(c); assert.ok(!pieces(w).some((t) => /-/.test(t)), w);
      const p = pieces(w); for (const [from, to] of [[1, 2], [3, 4], [5, 6]]) for (const x of XS) assert.ok(Math.abs(calc(p[from], x) * x - calc(p[to], x)) < 1e-9, w);
    }
  }
});
test('the rounds: splits, his numbers first', () => {
  const s = splitsOf(deal(5), spec, 4000); console.log(JSON.stringify(s), PAIRS.length);
  assert.ok(s.three > 0.2 && s.three < 0.3);
  const shown = FIRST[0].cards.map((c) => c.math);
  assert.ok(shown.includes('x + {6|x} = 5') && shown.includes('x - {6|x} = 5'));
  assert.equal(new Set(shown).size, 6);
  lint(TEXT.ask); lint(TEXT.lesson);
  assert.ok(listed('ea-5-1-e', 'ToQuadratic'));
});
