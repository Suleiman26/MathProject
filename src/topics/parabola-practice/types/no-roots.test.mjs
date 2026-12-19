// node --test src/topics/parabola-practice/types/no-roots.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, FIXED, OPTS, head, wrong1, why1, label2, ask2, check2, msg2, solved2, answer2, TEXT } from './no-roots.js';
import { rng, elCount } from './pp-kit.js';

const N = 5000;
const cards = (() => { const r = rng(57); return Array.from({ length: N }, (_, i) => make(r, `r${i}`)); })();
const y = (it, x) => it.a * x * x + it.b * x + it.c;
const nums = (s) => [...String(s).matchAll(/-?\d+(\.\d+)?/g)].map((m) => Number(m[0]));
const rate = (f) => cards.filter(f).length / N;

/** which options are TRUE, by brute force over x ∈ −20…20 step 0.25 */
function truths(it) {
  const ys = []; for (let x = -20; x <= 20; x += 0.25) ys.push(y(it, x));
  const zeros = ys.filter((v) => v === 0).length;
  return {
    pos: ys.every((v) => v > 0), neg: ys.every((v) => v < 0),
    pos1: zeros === 1 && ys.every((v) => v >= 0), neg1: zeros === 1 && ys.every((v) => v <= 0),
  };
}

test('cards: Δ = −4ak = b^2 − 4ac; exactly one option true (brute force); |c| ≤ 40; O cards never h = 0', () => {
  for (const it of [...cards, ...FIXED.map((f) => f('t'))]) {
    assert.equal(it.D, -4 * it.a * it.k + 0);
    assert.equal(it.D, it.b * it.b - 4 * it.a * it.c);
    assert.ok(Math.abs(it.c) <= 40);
    if (it.one) { assert.equal(it.D, 0); assert.notEqual(it.h, 0); } else assert.ok(it.D < 0);
    const t = truths(it);
    assert.equal(Object.values(t).filter(Boolean).length, 1, JSON.stringify(it));
    assert.ok(t[it.right]);
    assert.equal(new Set(it.opts.map((o) => o.key)).size, 4);
  }
});

test('fixed cards: y = x^2 + 2 (positive everywhere, smallest 2) and y = −x^2 + 2x − 1 (negative but at x = 1)', () => {
  const [p, q] = FIXED.map((f) => f('t'));
  assert.equal(head(p), 'בלי שרטוט: [[y = x^2 + 2]]');
  assert.equal(p.right, 'pos'); assert.equal(answer2(p), 2); assert.equal(label2(p), 'הערך הקטן ביותר');
  assert.equal(head(q), 'בלי שרטוט: [[y = -x^2 + 2x - 1]]');
  assert.equal(q.right, 'neg1'); assert.equal(answer2(q), 1); assert.equal(label2(q), 'איפה היא 0');
  for (let s = 1; s <= 30; s++) {
    const d = makeDeck(rng(s));
    const first = Array.from({ length: 8 }, () => d());
    assert.equal(first.filter((it) => it.key.startsWith('fixed')).length, 2);
  }
});

test('step 1 texts are true and never hold the step-2 answer (no h, no k); ≤ 40 elements', () => {
  for (const it of cards) {
    const ans = answer2(it);
    for (const o of OPTS) {
      if (o.key === it.right) continue;
      const m = wrong1(it, o.key);
      const lines = m.split('\n');
      const signSlip = o.key.startsWith('pos') !== it.up, oneSlip = o.key.endsWith('1') !== it.one;
      assert.equal(lines.length, Number(signSlip) + Number(oneSlip));
      if (signSlip) {
        const g = lines[0].match(/x = (-?\d+)\]\] מקבלים \[\[y = (-?\d+)\]\], מספר (חיובי|שלילי)/);
        assert.ok(g, lines[0]);
        assert.equal(y(it, Number(g[1])), Number(g[2]));
        assert.equal(g[3] === 'חיובי', Number(g[2]) > 0);
        assert.notEqual(Number(g[3] === 'חיובי'), Number(o.key.startsWith('pos')));
      }
      for (const n of nums(m)) assert.notEqual(n, ans, `${m} | answer ${ans}`);
      assert.ok(elCount(m, lines.length) + 1 <= 40);
      assert.ok(!/\]\]\./.test(m));
    }
    for (const n of nums(why1(it))) assert.notEqual(n, ans, why1(it));
    assert.ok(why1(it).includes(it.up ? '∪' : '∩'));
  }
});

test('step 2: right answer accepted; messages true and fire only where they apply', () => {
  for (const it of cards.slice(0, 2000)) {
    assert.deepEqual(check2(it, [String(answer2(it)).replace('-', '−')]).ok, [true]);
    for (let t = -10; t <= 10; t++) {
      if (t === answer2(it)) continue;
      const m = msg2(it, t);
      if (it.one) {
        const g = m[0].match(/x = (-?\d+)\]\] מקבלים \[\[y = (-?\d+)\]\], ולא 0/);
        assert.equal(y(it, Number(g[1])), Number(g[2]));
        assert.equal(m.length, t === -it.h ? 2 : 1);
      } else {
        if (t === it.c && it.h !== 0) assert.match(m[0], /הוא הערך כאשר/);
        else if (t === it.h) assert.match(m[0], /של הקודקוד, והערך/);
        else assert.match(m[0], /מצאו את ה-/);
        if (!(t === it.h && !(t === it.c && it.h !== 0))) assert.ok(m[0].includes(it.up ? 'הקטן' : 'הגדול'));
        assert.ok(!m[0].includes(it.up ? 'הגדול' : 'הקטן'));
      }
      for (const ln of m) assert.ok(elCount(ln, 1) + 1 <= 40);
      assert.ok(!/\]\]\./.test(m.join('')));
    }
    assert.ok(!/\]\]\./.test(ask2(it) + solved2(it) + head(it) + TEXT.lesson));
  }
});

test('shortcuts (5000 cards; numbers in the report)', () => {
  const always = rate((it) => !it.one);
  const byB = rate((it) => (it.b === 0 ? it.up : it.b > 0) === it.up);
  const kinds = rate((it) => it.one), opens = rate((it) => it.up);
  const pos = [0, 1, 2, 3].map((i) => rate((it) => it.opts[i].key === it.right));
  console.log(`pp-10-1-a: always-everywhere ${always.toFixed(3)}, sign-by-b ${byB.toFixed(3)}, one-root ${kinds.toFixed(3)}, ∪ ${opens.toFixed(3)}, right option by place ${pos.map((v) => v.toFixed(3)).join('/')}, blind 0.25`);
  assert.ok(Math.abs(always - 0.5) < 0.02);
  assert.ok(byB <= 0.55);
  assert.ok(Math.abs(kinds - 0.5) < 0.02 && Math.abs(opens - 0.5) < 0.02);
  for (const v of pos) assert.ok(v < 0.3);
});
