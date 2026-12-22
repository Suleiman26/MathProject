// node --test src/topics/powers-roots/weights-balloons.test.mjs  (pr-3-6-d "משקולות ובלונים")
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_ADD, answerOf, judge, leftExpr, leftSum, leftTotal, lesson, makeCard, makeDeck, panLabel, panWords, rightExpr, TEXT } from './weights-balloons.js';
import { LETTERS } from './exp-balance-core.js';
import { lintW } from '../equations-advanced/more-testkit.mjs';
import { evaluate, eqQ, seeded } from './pow-eval.mjs';

/** house rules on a shown text (exponent braces are not drawn, so they do not count in the width) */
const house = (t) => assert.deepEqual(lintW(t.replace(/\^\{([^}]*)\}/g, '^$1')), [], t);

const cards = [];
for (let s = 1; s <= 200; s++) { const r = seeded(s * 7919); for (let k = 0; k < 20; k++) cards.push(makeCard(r, LETTERS[k % LETTERS.length])); }
const N = cards.length;
const sumsTrue = (msg) => {
  for (const m of [...msg.matchAll(/\[\[([^\]]+)\]\]/g)].map((x) => x[1]).filter((x) => x.includes('='))) {
    const [l, r] = m.split('=');
    assert.ok(eqQ(evaluate(l, {}), evaluate(r, {})), m);
  }
};

test('4000 cards: card ranges, half the cards need balloons', () => {
  let neg = 0;
  for (const c of cards) {
    assert.ok(c.g && Math.abs(c.g) <= 5 && c.t && Math.abs(c.t) <= 5 && c.t !== c.g, c.key);
    assert.equal(c.a, c.t - c.g);
    assert.ok(c.a && Math.abs(c.a) <= 9 && Math.abs(c.a) <= MAX_ADD);
    if (c.a < 0) neg++;
  }
  assert.ok(neg / N > 0.42 && neg / N < 0.58, `balloons needed ${neg / N}`);
  // sign mixes all occur
  const mix = new Set(cards.map((c) => `${Math.sign(c.g)}${Math.sign(c.t)}${Math.sign(c.a)}`));
  for (const k of ['-111', '1-1-1', '11-1', '111', '-1-11', '-1-1-1']) assert.ok(mix.has(k), k);
});

test('4000 cards: every (weights, balloons) mix is accepted exactly when the totals match (by value)', () => {
  for (const c of cards) {
    let wins = 0;
    for (let w = 0; w <= MAX_ADD; w++) {
      for (let b = 0; b <= MAX_ADD; b++) {
        const r = judge(c, w, b);
        if (!w && !b) { assert.deepEqual(r, { empty: true, note: TEXT.first }); continue; }
        const shouldWin = c.g + w - b === c.t;
        assert.equal(r.ok, shouldWin, `${c.key} w${w} b${b}`);
        // the shown left pan really weighs what the line says (x = 2 and 3, exact)
        for (const x of [2, 3]) {
          const lv = evaluate(leftExpr(c, w, b), { [c.v]: x });
          assert.ok(eqQ(lv, evaluate(`${c.v}^{${leftTotal(c, w, b)}}`, { [c.v]: x })));
          if (shouldWin) assert.ok(eqQ(lv, evaluate(rightExpr(c), { [c.v]: x })));
        }
        if (shouldWin) wins++;
        if (!r.ok) { assert.equal(r.diff, c.g + w - b - c.t); assert.ok(r.msg.includes(r.diff > 0 ? 'כבדה' : 'קלה')); sumsTrue(r.msg); }
      }
    }
    assert.ok(wins >= 1, `${c.key} has no solution within the caps`);
  }
});

test('texts: house rules, true sums, the total only once the beam is released, "x" and never "x^1"', () => {
  for (const c of cards) {
    const ans = answerOf(c);
    assert.ok(judge(c, ans.w, ans.b).ok);
    for (const [w, b] of [[0, 0], [1, 0], [0, 1], [3, 0], [0, 4], [9, 2], [10, 0], [0, 10], [5, 5], [ans.w, ans.b]]) {
      const s = leftSum(c, w, b);
      assert.ok(eqQ(evaluate(s.split('=')[0], {}), evaluate(String(leftTotal(c, w, b)), {})));
      assert.ok(!leftSum(c, w, b, false).includes('='));
      for (const t of [s, leftExpr(c, w, b), rightExpr(c)]) { house(`[[${t}]]`); assert.ok(!/\^\{1\}/.test(t), t); }
      const r = judge(c, w, b);
      if (r.ok === false) house(r.msg);
      assert.ok(!/undefined|NaN|null/.test(panLabel(c, w, b)));
    }
    const l = lesson(c);
    house(l);
    const [x, y] = l.match(/\[\[(.+)\]\]/)[1].split('=');
    for (const v of [2, 3]) assert.ok(eqQ(evaluate(x, { [c.v]: v }), evaluate(y, { [c.v]: v })), l);
    // the reason fits the card: balloons and weights really meet, or both exponents have one sign
    if (l.includes('מבטל')) assert.ok(c.g * c.a < 0); else assert.ok(l.includes('שליליים') ? c.g < 0 && c.a < 0 : c.g > 0 && c.a > 0);
  }
  for (const t of Object.values(TEXT)) house(t);
  assert.equal(panWords(1), 'משקולת אחת'); assert.equal(panWords(-1), 'בלון אחד');
  assert.equal(panWords(3), '3 משקולות'); assert.equal(panWords(-4), '4 בלונים');
});

test('anti-guessing: no shortcut far above chance', () => {
  const hit = { target: 0, add: 0, sizes: 0, gap: 0 };
  const freq = new Map();
  for (const c of cards) {
    if (c.t === c.a) hit.target++;                                                   // "put the target on the pan"
    if (c.t + c.g === c.a) hit.add++;                                                // adds instead of completing
    if (Math.sign(c.t) * (Math.abs(c.t) + Math.abs(c.g)) === c.a) hit.sizes++;       // "add the two numbers, sign of the target"
    if (Math.sign(c.t) * Math.abs(Math.abs(c.t) - Math.abs(c.g)) === c.a) hit.gap++; // "subtract the two numbers, sign of the target"
    freq.set(c.a, (freq.get(c.a) || 0) + 1);
  }
  const pct = (x) => `${(100 * x / N).toFixed(1)}%`;
  const top = Math.max(...freq.values());
  console.log(`pr-3-6-d shortcuts: target ${pct(hit.target)}, g + t ${pct(hit.add)}, sizes added ${pct(hit.sizes)}, sizes subtracted ${pct(hit.gap)}, commonest ${pct(top)}`);
  assert.equal(hit.target + hit.add, 0);
  assert.ok(hit.sizes / N < 0.55 && hit.gap / N < 0.55 && top / N < 0.2);
});

test('deck: letters change every card, no card twice within 10', () => {
  const d = makeDeck(seeded(5));
  const seen = [];
  let last = null;
  for (let k = 0; k < 400; k++) {
    const c = d();
    assert.notEqual(c.v, last); last = c.v;
    assert.ok(!seen.slice(-10).includes(c.key));
    seen.push(c.key);
  }
});
