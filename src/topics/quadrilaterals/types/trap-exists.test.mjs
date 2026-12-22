// node --test src/topics/quadrilaterals/types/trap-exists.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { makeDeck, OPTS, TEXT } from './trap-exists.js';
import { issues } from './qd-kit.js';
import { shows, figOk, textOk, wrongTexts, different, long } from './qd-testkit.mjs';

const cards = []; { const d = makeDeck(seeded(73)); for (let i = 0; i < 4000; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig, c])).values()];
const read = (c) => [...c.text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));

test('the truth from the text; the drawing is exact, and the legs come only at the end', () => {
  for (const c of uniq) {
    const [a, b, g] = read(c), d = (b - a) / 2, yes = g > d;
    assert.ok(Number.isInteger(d) && g !== d && b <= 26); assert.deepEqual(c.check1([String(d)]).ok, [true]);
    assert.equal(c.right, yes ? 'yL' : 'nS'); if (yes) assert.ok(g < 2 * d, 'the leg is shorter than the whole difference');
    const P = c.fig.points, u = long(c.fig, 'AD') / a, legs = c.fig.tip.map((t, i) => long(c.fig, `${'CB'[i]}${t}`) / u);
    for (const l of legs) assert.ok(Math.abs(l - g) < 1e-9);
    if (!yes) assert.ok(long(c.fig, 'CD') / u > 1.12 * g, 'the gap is seen');
    assert.ok(Math.abs(P.D[0] - P.C[0] - (P.B[0] - P.A[0])) < 1e-9);
    const at = [0, 1, 2].map((n) => Object.values(shows(c.fig, c.veil(n))));
    assert.deepEqual(at[0].sort(), ['?', String(a), String(b)].sort()); assert.equal(at[1].filter((x) => x === String(d)).length >= 2, true); assert.equal(at[1].length, 4); assert.equal(at[2].length, 6);
    assert.deepEqual(Object.values(c.states(0)), ['qdm-off', 'qdm-off']);
    assert.deepEqual(issues(c.fig, c.h0), []); figOk(c.fig, c.h0);
    textOk(c.text, c.done1, c.why, TEXT.lesson, TEXT.ask, c.opts.map((o) => o.text));
  }
});
test('step 2: one right answer; every message true and with the right mistake', () => {
  for (const c of uniq) {
    const [a, b, g] = read(c), d = (b - a) / 2, says = Object.fromEntries(OPTS);
    const truth = c.opts.filter((o) => (says[o.key].startsWith('כן') === g > d) && (/ארוכה/.test(o.text) === g > d)); assert.deepEqual(truth.map((o) => o.key), [c.right]); assert.equal(c.opts.length, 4);
    for (const o of c.opts) if (o.key !== c.right) {
      const t = c.wrong(o.key); textOk(t);
      if (/השוו/.test(t)) assert.ok(/ארוכה/.test(o.text) !== g > d && t.includes(`[[${g}]]`) && t.includes(`[[${d}]]`)); else assert.ok(/ארוכה/.test(o.text) === g > d && /ארוכה/.test(t) === g > d);
    }
    for (const [, v, t] of wrongTexts(c.check1, [d], [2 * d, a + b, (a + b) / 2, b / 2, g, 1, 50])) {
      if (/כל ההפרש/.test(t)) assert.equal(v, 2 * d);
      if (/לא בחיבור/.test(t)) assert.ok(v === a + b || v === (a + b) / 2);
      if (/חצי מהבסיס הארוך/.test(t)) assert.equal(v, b / 2);
    }
  }
});
test('blind: nothing but the comparison itself tells yes from no', () => {
  const best = (f) => { let top = 0; for (const x of new Set(cards.map(f))) { const k = cards.filter((c) => (f(c) > x) === c.yes).length / cards.length; top = Math.max(top, k, 1 - k); } return top; };
  const rates = Object.fromEntries(Object.entries({ leg: (c) => c.g, small: (c) => c.a, big: (c) => c.b, 'leg:small': (c) => c.g / c.a, 'leg:big': (c) => c.g / c.b, 'leg-small': (c) => c.g - c.a, drawn: (c) => Math.round(c.q * 100) }).map(([k, f]) => [k, Number(best(f).toFixed(2))]));
  console.log(rates, 'yes', cards.filter((c) => c.yes).length / cards.length);
  for (const k of ['leg', 'small', 'big', 'leg-small', 'drawn', 'leg:small']) assert.ok(rates[k] < 0.68, `${k} ${rates[k]}`);
  const place = [0, 1, 2, 3].map((i) => cards.filter((c) => c.opts[i].key === c.right).length / cards.length); for (const p of place) assert.ok(p > 0.2 && p < 0.3);
  cards.forEach((c, i) => { if (i) assert.notEqual(c.sig, cards[i - 1].sig); }); console.log('different', different(cards)); assert.ok(different(cards) >= 150);
});
