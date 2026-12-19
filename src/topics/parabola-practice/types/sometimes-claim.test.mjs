// node --test src/topics/parabola-practice/types/sometimes-claim.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, WITNESS, reasonText, wrong1, why2, wrong2, head, TEXT } from './sometimes-claim.js';
import { rng, elCount } from './pp-kit.js';

const N = 3000;
const cards = (() => { const r = rng(31); return Array.from({ length: N }, (_, i) => make(r, `s${i}`)); })();

/* numeric truth, b ∈ [−20, 20] step 0.05, several sizes of a and c with the cell's signs */
const Bs = Array.from({ length: 801 }, (_, i) => -20 + i * 0.05);
const sizes = [0.5, 1, 3];
const crosses = (a, b, c) => b * b - 4 * a * c >= 0;
function cellFacts(sa, sc) {
  const fam = [];
  for (const A of sizes) for (const C of sizes) for (const b of Bs) fam.push([sa * A, b, sc * C]);
  const cr = fam.map(([a, b, c]) => crosses(a, b, c));
  const vy = fam.map(([a, b, c]) => c - (b * b) / (4 * a));
  return {
    always: cr.every(Boolean), never: !cr.some(Boolean), some: cr.some(Boolean) && !cr.every(Boolean),
    heightAlwaysC: fam.every(([a, b, c], i) => Math.abs(vy[i] - c) < 1e-9),
    // "the whole parabola on the side of (0, c)": for every b, every x in [−50, 50]
    allOnSide: fam.every(([a, b, c]) => { for (let x = -50; x <= 50; x += 0.5) if (Math.sign(a * x * x + b * x + c) !== sc) return false; return true; }),
  };
}
const FACTS = {};
for (const sa of [1, -1]) for (const sc of [1, -1]) FACTS[`${sa}${sc}`] = cellFacts(sa, sc);

/** is reason k true in the cell (sa, sc)? */
function reasonTrue(k, sa, sc) {
  const F = FACTS[`${sa}${sc}`];
  switch (k) {
    case 'must': return F.always;
    case 'all': return F.allOnSide;
    case 'moves': return F.some && !F.heightAlwaysC;
    case 'opens': return false;         // the opening is the sign of a, for every b
    case 'sideways': return F.heightAlwaysC;
    case 'anyOpen': return [0.5, 1, 3].every((C) => crosses(sa, 0, sa * C)) && [0.5, 1, 3].every((C) => crosses(sa, 0, -sa * C));
    default: throw new Error(k);
  }
}

test('the table: a·c < 0 → always crosses; a·c > 0 → sometimes (checked numerically)', () => {
  for (const sa of [1, -1]) for (const sc of [1, -1]) {
    const F = FACTS[`${sa}${sc}`];
    if (sa * sc < 0) assert.ok(F.always); else assert.ok(F.some);
  }
  for (const it of cards) assert.equal(it.verdict, it.sa * it.sc < 0 ? 'always' : 'some');
});

test('witnesses: yes crosses, no does not, the vertex is right, signs match the cell', () => {
  for (const [s, W] of Object.entries(WITNESS)) {
    const sa = Number(s);
    assert.ok(crosses(...W.yes) && !crosses(...W.no));
    for (const w of [W.yes, W.no]) assert.ok(Math.sign(w[0]) === sa && Math.sign(w[2]) === sa);
    const [a, b, c] = W.yes, xv = -b / (2 * a);
    assert.deepEqual([xv, a * xv * xv + b * xv + c], W.v);
  }
});

test('exactly one reason is true; every offered wrong reason is false in its cell; no verdict word in a reason', () => {
  for (const it of cards) {
    const t = it.opts.filter((o) => reasonTrue(o.key, it.sa, it.sc));
    assert.equal(t.length, 1, JSON.stringify(it.opts.map((o) => o.key)));
    assert.equal(t[0].key, it.right2);
    for (const o of it.opts) assert.ok(!/תמיד|לפעמים|אף פעם/.test(o.text));
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 3);
  }
});

test('surface strategies: verdicts ½ each, surface wins on step 2 ≤ 60%, longest ≤ 45%', () => {
  const r = rng(6);
  const some = cards.filter((it) => it.verdict === 'some').length / N;
  assert.ok(Math.abs(some - 0.5) < 0.03);
  const aboutB = (o) => o.text.includes('[[b]]');
  const headSigns = (o) => /^פתוחה/.test(o.text);
  const surface = cards.filter((it) => {
    const pool = it.opts.filter(it.verdict === 'some' ? aboutB : headSigns);
    return (pool.length ? pool : it.opts)[Math.floor(r() * (pool.length || 3))].key === it.right2;
  }).length / N;
  const longest = cards.filter((it) => it.opts.reduce((a, b) => (b.text.length > a.text.length ? b : a)).key === it.right2).length / N;
  const shortest = cards.filter((it) => it.opts.reduce((a, b) => (b.text.length < a.text.length ? b : a)).key === it.right2).length / N;
  // "same ending as the verdict": 'must' says crossing for sure, moves/opens say "יש b … ויש b"
  const ending = cards.filter((it) => {
    const pool = it.opts.filter((o) => (it.verdict === 'always' ? /חייבת|חותכת את ציר \[\[x\]\]$/ : /ויש \[\[b\]\]/).test(o.text));
    return pool[Math.floor(r() * pool.length)].key === it.right2;
  }).length / N;
  const middle = cards.filter((it) => [...it.opts].sort((a, b) => a.text.length - b.text.length)[1].key === it.right2).length / N;
  assert.ok(middle <= 0.6, `middle ${middle}`);
  console.log(`  middle ${middle.toFixed(3)}, surface ${surface.toFixed(3)}, longest ${longest.toFixed(3)}, shortest ${shortest.toFixed(3)}, verdict-ending ${ending.toFixed(3)}`);
  assert.ok(surface <= 0.6, `surface ${surface}`);
  assert.ok(longest <= 0.45 && shortest <= 0.45, `longest ${longest} shortest ${shortest}`);
  assert.ok(ending <= 0.6, `ending ${ending}`);
  const pos = [0, 1, 2].map((p) => cards.filter((it) => it.opts[p].key === it.right2).length / N);
  for (const p of pos) assert.ok(Math.abs(p - 1 / 3) < 0.03);
});

test('messages: right for the card, no full stop after math, ≤ 40 elements', () => {
  for (const it of cards) {
    const ms = [head(it), why2(it), TEXT.lesson];
    for (const v of ['always', 'some', 'never']) if (v !== it.verdict) ms.push(wrong1(it, v));
    for (const o of it.opts) if (o.key !== it.right2) { const m = wrong2(it, o.key); assert.ok(m.length > 0); ms.push(m); }
    for (const m of ms) {
      assert.ok(elCount(m) + 1 < 40, m);
      assert.ok(!/\]\]\./.test(m), m);
    }
    for (const v of ['always', 'some', 'never']) if (v !== it.verdict) {
      const m = wrong1(it, v);
      for (const o of it.opts) assert.ok(!m.includes(o.text) && !o.text.includes(m), `step 1 message gives step 2 away: ${m}`);
    }
    if (it.verdict === 'some') {
      assert.match(wrong1(it, 'always'), /^לא תמיד/);
      assert.match(wrong1(it, 'never'), /^לפעמים כן/);
    }
  }
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(2));
  let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
