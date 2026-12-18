/* qtypes es-5-1-b "התשובה הגיונית?": node --test src/topics/equation-solver/sense.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, makeCard, CONTEXTS, REASONS, why } from './sense.js';

// a seeded random, so a failure can be repeated
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// the rules written again, apart from sense.js: what each story's quantity may be
const RULES = {
  class: { whole: true, min: 0, total: true }, bus: { whole: true, min: 0, total: true },
  balls: { whole: true, min: 0, total: true }, books: { whole: true, min: 0, total: true },
  shirts: { whole: true, min: 0 }, coaches: { whole: true, min: 0 },
  rope: { min: 0, total: true }, price: { min: 0, total: true }, fruit: { min: 0, total: true },
  train: { min: 0 }, square: { min: 0 }, brother: { whole: true, min: 0 },
  hermon: {}, number: {}, lift: { whole: true },
};
function myJudge(card) {
  const r = RULES[card.id];
  const v = Number(card.val);
  const bad = [];
  if (r.whole && !Number.isInteger(v)) bad.push('whole');
  if (r.min != null && v < r.min) bad.push('neg');
  if (r.total && v > card.T) bad.push('big');
  return bad;
}

const N = 20000;
const cards = (() => { const R = rng(7); const d = deck(R); return Array.from({ length: N }, () => d()); })();

test('every context has its rules here', () => {
  for (const c of CONTEXTS) assert.ok(RULES[c.id], c.id);
});

test('the verdict and the reason match an independent judge; never two reasons', () => {
  for (const c of cards) {
    const bad = myJudge(c);
    assert.ok(bad.length <= 1, `${c.key} breaks ${bad}`);
    assert.equal(c.fits, bad.length === 0, c.key);
    assert.equal(c.reason, bad[0] || null, c.key);
    assert.ok(REASONS.some(([id]) => id === c.reason) || c.reason === null);
    assert.notEqual(Number(c.val), 0);
    if (c.T != null) assert.notEqual(Number(c.val), c.T);
  }
});

test('numbers are sensible: fractions .25/.5/.75 and positive, totals in range', () => {
  for (const c of cards) {
    const v = Number(c.val);
    if (!Number.isInteger(v)) { assert.ok(v > 0, c.key); assert.ok(Number.isInteger(v * 4), c.key); }
    if (c.id === 'price' || c.id === 'class' || c.id === 'bus') assert.ok(Number.isInteger(v * 2), c.key);
    if (c.id === 'hermon') assert.ok(v >= -9 && v <= 4, c.key);
    if (c.id === 'lift') assert.ok(v >= -4 && v <= 7, c.key);
    if (c.fits && c.T != null) assert.ok(v < c.T, c.key);
  }
});

const share = (list, f) => list.filter(f).length / list.length;

test('fit share is near one half; every reason is common', () => {
  const fit = share(cards, (c) => c.fits);
  assert.ok(fit > 0.45 && fit < 0.58, `fit ${fit}`);
  const no = cards.filter((c) => !c.fits);
  for (const [id] of REASONS) assert.ok(share(no, (c) => c.reason === id) > 0.25, `reason ${id}`);
});

test('no look-only shortcut wins far above chance', () => {
  const acc = (rule) => share(cards, (c) => rule(c) === c.fits);
  const v = (c) => Number(c.val);
  const rules = {
    'negative → not': (c) => !(v(c) < 0),
    'fraction → not': (c) => Number.isInteger(v(c)),
    'whole positive → fits': (c) => Number.isInteger(v(c)) && v(c) > 0,
    'story has a total → not': (c) => c.T == null,
    'count story → not': (c) => c.c.kind !== 'count',
    'measure story → fits': (c) => c.c.kind === 'measure' || c.c.kind === 'signed',
    'always fits': () => true,
    'always not': () => false,
  };
  for (const [name, rule] of Object.entries(rules)) {
    const a = acc(rule);
    assert.ok(a <= 0.62, `${name}: ${a.toFixed(3)}`);
  }
  // inside one look, the verdict is still close to a coin
  for (const look of ['neg', 'frac', 'whole']) {
    const sub = cards.filter((c) => c.look === look);
    const f = share(sub, (c) => c.fits);
    assert.ok(f > 0.38 && f < 0.62, `${look}: ${f}`);
  }
});

test('no context twice in a row; no same story within 8', () => {
  for (let i = 1; i < cards.length; i++) {
    assert.notEqual(cards[i].id, cards[i - 1].id);
    for (let j = Math.max(0, i - 8); j < i; j++) assert.notEqual(cards[i].key, cards[j].key);
  }
});

test('texts are clean', () => {
  const seen = new Set();
  for (const c of cards) {
    for (const t of [c.set, c.q, c.why]) {
      if (seen.has(t)) continue; seen.add(t);
      assert.ok(!/undefined|NaN|null/.test(t), t);
      assert.ok(!/ {2}/.test(t), t);
      assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
      assert.ok(!/\]\]\. \[\[/.test(t), t);
      assert.ok(/([.?]|\]\])$/.test(t) || t === c.q, t);
    }
    assert.ok(c.why.includes(`[[${c.val}]]`), c.why);
  }
});

test('makeCard / why are deterministic for a seed', () => {
  const a = makeCard(rng(3)), b = makeCard(rng(3));
  assert.equal(a.key, b.key);
  assert.equal(why(a.c, a.v, a.T, a.fits, a.reason), a.why);
});
