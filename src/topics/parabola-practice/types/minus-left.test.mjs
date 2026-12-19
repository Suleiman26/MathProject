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

test('reasons: exactly one true ("zero" really solves it), wrong solve says −p, no "קודקוד"; verdict-agree rate', () => {
  let agree = 0;
  for (const it of cards) {
    const z = it.opts.find((o) => o.key === 'zero'), s = it.opts.find((o) => o.key === 'solve');
    assert.ok(z.text.endsWith(`[[x = ${it.p}]]`) && s.text.endsWith(`[[x = ${-it.p}]]`));
    const inside = (x) => x - it.p;
    assert.equal(inside(it.p), 0);
    assert.notEqual(inside(-it.p), 0);
    assert.equal(it.opts.length, 3);
    for (const o of it.opts) assert.ok(!o.text.includes('קודקוד'));
    // a student who maps "zero at x = q" to "moves to q" keeps the options that agree with the verdict
    // (the wrong solve still says "sideways", so it agrees only with "not up or down")
    const agrees = it.opts.filter((o) => o.key === 'zero' || (o.key === 'solve' && it.kind === 'vertical'));
    if (agrees[Math.floor((it.p + 7) % agrees.length)].key === 'zero') agree += 1;
  }
  console.log(`  "pick the reason that agrees with the verdict": ${(agree / N).toFixed(3)}`);
});

test('messages: true for the card, gender agrees, ≤ 40 elements, no "קודקוד"', () => {
  const g = Object.fromEntries(PEOPLE);
  for (const it of cards) {
    assert.equal(g[it.who], it.verb);
    assert.ok(sayWho(it).endsWith(':'));
    const m1 = wrong1(it);
    if (it.truth) assert.ok(m1.startsWith('זה נכון') && m1.includes(`(${it.p}, 0)`));
    if (it.kind === 'swap') assert.ok(m1.includes(it.p > 0 ? 'מימין' : 'משמאל'));
    if (it.kind === 'vertical') assert.match(m1, /לא למעלה או למטה/);
    for (const o of it.opts) assert.ok(!m1.includes(o.text), `step 1 message gives step 2 away: ${m1}`);
    for (const o of it.opts) if (o.key !== 'zero') { const m = wrong2(it, o.key); assert.ok(m && elCount(m) + 1 < 40); }
    for (const m of [m1, claim(it), TEXT.lesson, TEXT.why2]) { assert.ok(elCount(m) + 1 < 40); assert.ok(!m.includes('קודקוד')); }
    if (Math.abs(it.p) === 1) assert.match(claim(it), /יחידה אחת/);
  }
});

test('deck never deals the same card twice in a row', () => {
  const d = makeDeck(rng(5));
  let last = null;
  for (let i = 0; i < 500; i++) { const it = d(); assert.notEqual(it.sig, last); last = it.sig; }
});
