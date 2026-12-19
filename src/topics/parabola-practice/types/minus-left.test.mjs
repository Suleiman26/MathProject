// node --test src/topics/parabola-practice/types/minus-left.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, claim, formula, sayWho, wrong1, wrong2, right1, TEXT, PEOPLE } from './minus-left.js';
import { rng, elCount } from './pp-kit.js';

const N = 3000;
const cards = (() => { const r = rng(51); return Array.from({ length: N }, (_, i) => make(r, `n${i}`)); })();

/** where the formula's turning point really is (scan, no formula) */
function turn(it) {
  const f = (x) => it.a * (x - it.p) ** 2;
  let best = -20;
  for (let x = -20; x <= 20; x++) if (it.a > 0 ? f(x) < f(best) : f(x) > f(best)) best = x;
  return [best, f(best)];
}
const said = (it) => {      // the shift the sentence claims, as [dx, dy]
  const n = Math.abs(it.p);
  return { ימינה: [n, 0], שמאלה: [-n, 0], למעלה: [0, n], למטה: [0, -n] }[it.dir];
};

test('a claim is true exactly when it moves (0, 0) to the real turning point', () => {
  for (const it of cards) {
    const [x, y] = turn(it), [dx, dy] = said(it);
    assert.equal(it.truth, dx === x && dy === y);
    assert.equal(right1(it), it.truth ? 'yes' : 'no');
    assert.ok(claim(it).includes(`[[y = ${formula(it)}]]`));
  }
});

test('shares: true 50 ± 3%, swapped ≈ 35%, vertical ≈ 15%; p > 0 about half', () => {
  const share = (k) => cards.filter((it) => it.kind === k).length / N;
  assert.ok(Math.abs(share('true') - 0.5) < 0.03);
  assert.ok(Math.abs(share('swap') - 0.35) < 0.03 && Math.abs(share('vertical') - 0.15) < 0.03);
  assert.ok(Math.abs(cards.filter((it) => it.p > 0).length / N - 0.5) < 0.03);
});

test('reasons: the 2×2 is complete, exactly one true; surface strategies ≤ 55%, blind 25%', () => {
  const r = rng(13);
  const share = (choose) => cards.filter((it) => { const pool = it.opts.filter(choose(it)); return pool[Math.floor(r() * pool.length)].key === it.right2; }).length / N;
  for (const it of cards) {
    assert.equal(it.opts.length, 4);
    assert.deepEqual(it.opts.map((o) => o.key).sort(), ['ff', 'ft', 'tf', 'tt']);
    const [x] = turn(it);
    // true = the zero really solves the bracket AND (0, 0) really goes to the turning point
    const truth = it.opts.filter((o) => o.zero - it.p === 0 && o.to === x);
    assert.equal(truth.length, 1);
    assert.equal(truth[0].key, it.right2);
    for (const o of it.opts) {
      assert.ok(o.text.includes(`[[x = ${o.zero}]]`) && o.text.includes(`(${o.to}, 0)`));
      assert.ok(!o.text.includes('קודקוד'));
      assert.ok(elCount(o.text) + 1 < 40);
    }
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
  }
  // a student who knows the verdict keeps the options whose (0, 0) → (q, 0) agrees with it
  const agree = share((it) => (o) => {
    const [dx] = said(it);
    if (it.kind === 'vertical') return true;               // every option is a sideways move: all agree with "not up/down"
    return it.truth ? o.to === dx : o.to !== dx;
  });
  const zeroOnly = share((it) => (o) => o.zero === it.p);
  const blind = share(() => () => true);
  console.log(`  verdict-agree ${agree.toFixed(3)}, true-zero-only ${zeroOnly.toFixed(3)}, blind ${blind.toFixed(3)}`);
  assert.ok(agree <= 0.55 && zeroOnly <= 0.55, `${agree} ${zeroOnly}`);
  assert.ok(Math.abs(blind - 0.25) < 0.03);
  for (let p = 0; p < 4; p++) assert.ok(Math.abs(cards.filter((it) => it.opts[p].key === it.right2).length / N - 0.25) < 0.03);
});

test('messages: true for the card, gender agrees, ≤ 40 elements, no "קודקוד"', () => {
  const g = Object.fromEntries(PEOPLE);
  for (const it of cards) {
    assert.equal(g[it.who], it.verb);
    assert.ok(sayWho(it).endsWith(':'));
    const m1 = wrong1(it);
    if (it.truth) assert.equal(m1, 'זה נכון, ובשלב הבא בוחרים למה');
    if (it.kind === 'swap') assert.ok(m1.includes(it.p > 0 ? 'ימינה' : 'שמאלה'));
    assert.ok(!m1.includes('(0, 0)'));
    if (it.kind === 'vertical') assert.match(m1, /לא למעלה או למטה/);
    for (const o of it.opts) assert.ok(!m1.includes(o.text), `step 1 message gives step 2 away: ${m1}`);
    for (const o of it.opts) if (o.key !== it.right2) {
      const m = wrong2(it, o.key);
      assert.ok(m && elCount(m) + 1 < 40);
      if (o.zero !== it.p) assert.ok(m.includes(`[[x = ${it.p}]], לא כאשר [[x = ${-it.p}]]`));
      else assert.ok(m.includes(`מתאפסים: [[x = ${it.p}]]`));
    }
    for (const m of [m1, claim(it), TEXT.lesson, TEXT.why2]) { assert.ok(elCount(m) + 1 < 40); assert.ok(!m.includes('קודקוד')); }
    if (Math.abs(it.p) === 1) assert.match(claim(it), /יחידה אחת/);
  }
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(5));
  let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
