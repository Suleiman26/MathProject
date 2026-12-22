/* qtypes pp-11-1-d: node --test src/topics/parabola-practice/types/two-parabolas.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, make, spec, tested, facts, fn, at, PAIRS, FIRST, TEXT, IDS, whyOf, boxesOf } from './two-parabolas.js';
import { rng, elCount } from './pp-kit.js';
import { checkDeck, lint } from '../../../components/sort/sort-testkit.mjs';
import { calc, splitsOf, pieces } from '../../equations-advanced/match-testkit.mjs';

/* the fact read from its shown text and checked on the shown formula, by values only */
const val = (eq, x) => calc(eq.replace('y = ', ''), x);
const xs = Array.from({ length: 81 }, (_, i) => (i - 40) / 2);
function holds(text, eq) {
  const m = pieces(text), nums = m.join(' ').match(/-?\d+(\.\d+)?/g)?.map(Number), up = val(eq, 50) > 0;
  if (/קודקוד/.test(text)) return val(eq, nums[0]) === nums[1] && xs.every((x) => (up ? val(eq, x) >= nums[1] : val(eq, x) <= nums[1]));
  if (/שורשים/.test(text)) return val(eq, nums[0]) === 0 && val(eq, nums[1]) === 0;
  if (/חיתוך/.test(text)) return nums[0] === 0 && val(eq, 0) === nums[1];
  if (/ציר סימטריה/.test(text)) return [1, 2, 5].every((d) => val(eq, nums[0] - d) === val(eq, nums[0] + d));
  return up === /מעלה/.test(text);
}
const boxOf = (t, it) => { const a = holds(t, it.A.eq), b = holds(t, it.B.eq); return a && b ? 'BOTH' : a ? 'A' : b ? 'B' : 'NONE'; };
const deal = (seed) => makeDeck(rng(seed));

test('4000 rounds: each fact checked on the shown formulas, reasons, shortcuts', () => {
  const kind = (t) => ['קודקוד', 'שורשים', 'חיתוך', 'ציר ס', 'פתוחה'].findIndex((w) => t.startsWith(w));
  const out = checkDeck({
    makeDeck: () => deal(8), spec, boxOf, n: 4000,
    rules: {
      'roots and axis → both, else the first': (t) => ([1, 3].includes(kind(t)) ? 'BOTH' : 'A'),
      'a vertex → neither': (t) => (kind(t) === 0 ? 'NONE' : null),
      'a number of the fact is printed in one formula': (t, it) => { const n = (t.match(/\d+/g) || []).filter((v) => v !== '0'), h = (f) => n.length > 0 && n.every((v) => new RegExp(`(^|\\D)${v}(\\D|$)`).test(f.eq.replace('x^2', ''))); const a = h(it.A), b = h(it.B); return !n.length ? null : a && b ? 'BOTH' : a ? 'A' : b ? 'B' : 'NONE'; },
    },
  });
  assert.ok(out.empty > 0.1);
  const s = splitsOf(deal(4), spec, 4000); console.log(JSON.stringify(s)); assert.ok(s.three > 0.2 && s.three < 0.3);
});
test('the whole message table: every pair, every fact, every function: true by values; a vertex card never lies on the other function', () => {
  let n = 0;
  for (const [p, q] of PAIRS) for (const sa of [1, -1]) for (const sr of [1, -1]) for (const [x, y] of [[-1, 1], [1, -1], [-1, -1]]) {
    const A = fn(p, q, sa, sr), B = fn(p, q, sa * x, sr * y), it = { A, B };
    boxesOf(it).forEach((b) => lint(b.title));
    for (const c of facts(p, q, A, B)) {
      assert.equal(c.box, boxOf(c.text, it)); lint(c.text);
      for (const g of [A, B]) {
        const t = tested(c, g), m = pieces(t); n++; lint(t);
        assert.ok(m.includes(g.eq), t);
        if (c.kind === 'vertex') assert.equal(at(g, c.g.h) === c.g.k, c.holds(g), `${c.text} on ${g.eq}`);
        if (c.kind === 'axis') { const [u, v] = /\{(-?\d+)\|(-?\d+)\}$/.exec(m[1]).slice(1).map(Number); assert.equal(u / v === c.g.h, c.holds(g)); continue; }
        if (c.kind === 'open') { assert.equal(Number(m[2]), val(g.eq, 1) + val(g.eq, -1) === 2 * val(g.eq, 0) + 2 ? 1 : -1); continue; }
        const ys = Number(m.at(-1).replace('y = ', ''));
        m.filter((k) => /^x = /.test(k)).forEach((k) => assert.equal(val(g.eq, Number(k.slice(4))), ys, t));
      }
      for (const said of IDS) if (said !== c.box) { const w = whyOf(it)(c, said); assert.ok(elCount(w, 3) <= 38, `${elCount(w, 3)} ${w}`); }
    }
  }
  console.log(`  ${PAIRS.length} pairs of roots, ${n} checks`);
});
test('his functions first, kinds, texts', () => {
  const it = FIRST[0]; assert.equal(it.A.eq, 'y = x^2 - 4x + 3'); assert.equal(it.B.eq, 'y = -x^2 + 4x - 3');
  const r = rng(1), k = {}; for (let i = 0; i < 4000; i++) { const v = make(r).rel; k[v] = (k[v] || 0) + 1; } console.log('  ', JSON.stringify(k));
  Object.values(TEXT).forEach((s) => lint(s));
});
