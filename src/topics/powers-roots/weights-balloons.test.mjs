// node --test src/topics/powers-roots/weights-balloons.test.mjs  (pr-3-6-d "משקולות ובלונים")
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_ADD, judge, leftExpr, leftSum, leftTotal, makeCard, makeDeck, panWords, rightExpr, TEXT } from './weights-balloons.js';
import { LETTERS } from './exp-balance-core.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

const cards = [];
for (let s = 1; s <= 500; s++) { const r = seeded(s * 7919); for (let k = 0; k < 20; k++) cards.push(makeCard(r, LETTERS[k % LETTERS.length])); }
const N = cards.length;
const sumsTrue = (msg) => {
  for (const m of [...msg.matchAll(/\[\[([^\]]+)\]\]/g)].map((x) => x[1]).filter((x) => x.includes('='))) {
    const [l, r] = m.split('=');
    assert.ok(eqQ(evaluate(l, {}), evaluate(r, {})), m);
  }
};

test('500 seeds × 20: card ranges, half the cards need balloons', () => {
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

test('500 seeds × 20: every (weights, balloons) mix is accepted exactly when the totals match (by value)', () => {
  for (const c of cards) {
    let wins = 0;
    for (let w = 0; w <= MAX_ADD; w++) {
      for (let b = 0; b <= MAX_ADD; b++) {
        const r = judge(c, w, b);
        if (!w && !b) { assert.equal(r, null); continue; }
        const shouldWin = c.g + w - b === c.t;
        assert.equal(r.ok, shouldWin, `${c.key} w${w} b${b}`);
        // the shown left pan really weighs what the line says (x = 2 and 3, exact)
        for (const x of [2, 3]) {
          const lv = evaluate(leftExpr(c, w, b), { [c.v]: x });
          assert.ok(eqQ(lv, evaluate(`${c.v}^{${leftTotal(c, w, b)}}`, { [c.v]: x })));
          if (shouldWin) assert.ok(eqQ(lv, evaluate(rightExpr(c), { [c.v]: x })));
        }
        if (shouldWin) wins++;
        if (r.ok) assert.ok(eqQ(evaluate(r.msg.slice(2, -2).split('=')[0], { [c.v]: 2 }), evaluate(r.msg.slice(2, -2).split('=')[1], { [c.v]: 2 })));
        else { assert.equal(r.diff, c.g + w - b - c.t); sumsTrue(r.msg); }
      }
    }
    assert.ok(wins >= 1, `${c.key} has no solution within the caps`);
  }
});

test('texts: clean, short, no full stop after math', () => {
  for (const c of cards.slice(0, 2000)) {
    for (const [w, b] of [[0, 0], [3, 0], [0, 4], [9, 2], [c.a > 0 ? c.a : 0, c.a < 0 ? -c.a : 0]]) {
      const s = leftSum(c, w, b);
      assert.ok(eqQ(evaluate(s.split('=')[0], {}), evaluate(String(leftTotal(c, w, b)), {})));
      const r = judge(c, w, b);
      if (!r) continue;
      cleanText(assert, r.msg);
      assert.ok(!/\]\]\.\s*$/.test(r.msg));
      assert.ok(r.msg.length < 80, r.msg);
      if (!r.ok) assert.match(r.msg, /^עוד לא מאוזן: בכף השמאלית \[\[.+\]\], ובכף הימנית \[\[.+\]\]$/);
    }
  }
  for (const t of Object.values(TEXT)) { cleanText(assert, t); assert.ok(!/\]\]\.$/.test(t)); }
  assert.equal(panWords(1), 'משקולת אחת'); assert.equal(panWords(-1), 'בלון אחד');
  assert.equal(panWords(3), '3 משקולות'); assert.equal(panWords(-4), '4 בלונים');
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
