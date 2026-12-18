// node --test src/topics/powers-roots/two-pans.test.mjs  (pr-3-4-e "מאזניים של שני צדדים" + the shared balance core)
import test from 'node:test';
import assert from 'node:assert/strict';
import { PICKS, answerLine, exprOf, judge, makeCard, makeDeck, parts, total, weigh, TEXT } from './two-pans.js';
import { panShift, signedSum, tiltDeg, LETTERS } from './exp-balance-core.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

// 500 seeds, 20 cards each
const cards = [];
for (let s = 1; s <= 500; s++) { const r = seeded(s * 7919); for (let k = 0; k < 20; k++) cards.push(makeCard(r, LETTERS[k % LETTERS.length])); }
const N = cards.length;
const shown = (c, s, pick) => exprOf(c.pans[s], c.v, s === c.side ? c.q : -1, pick);
/** the two pans' values at v = 2 and v = 3, read from the SHOWN strings (independent of the exponent sums) */
const balances = (c, pick) => [2, 3].every((x) => eqQ(evaluate(shown(c, 0, pick), { [c.v]: x }), evaluate(shown(c, 1, pick), { [c.v]: x })));
/** a sum line "[[a + b − c = d]]": the left side really makes d */
function sumsTrue(msg) {
  const ms = [...msg.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]).filter((x) => x.includes('='));
  for (const m of ms) {
    const [l, r] = m.split('=');
    assert.ok(eqQ(evaluate(l, {}), evaluate(r, {})), m);
  }
  return ms;
}

test('core: signed sums, the beam tilts toward the heavier pan, capped at 12°', () => {
  assert.equal(signedSum([3, 5, -2]), '3 + 5 − 2');
  assert.equal(signedSum([-5, 8]), '−5 + 8');
  assert.equal(signedSum([2, -6]), '2 − 6');
  assert.equal(tiltDeg(0), 0);
  assert.ok(tiltDeg(3) < 0 && tiltDeg(-3) > 0); // left heavier → left end down (counter-clockwise)
  assert.equal(Math.abs(tiltDeg(40)), 12);
  for (let d = 1; d < 20; d++) assert.ok(Math.abs(tiltDeg(d + 1)) >= Math.abs(tiltDeg(d)));
  const sh = panShift(tiltDeg(4));
  assert.ok(sh.L > 0 && sh.R < 0, 'the heavier left pan goes down (positive y)');
});

test('500 seeds × 20: card shape, natural running sums, at least one ÷', () => {
  for (const c of cards) {
    const n = c.pans.map((p) => p.length);
    assert.ok(n.every((k) => k === 2 || k === 3) && n[0] + n[1] >= 4 && n[0] + n[1] <= 5, String(n));
    assert.ok(c.pans.some((p) => p.some((t) => t.op === '÷')));
    for (const p of c.pans) {
      assert.equal(p[0].op, null);
      let s = 0;
      for (const x of parts(p)) { s += x; assert.ok(s >= 1, `running sum ${s} in ${c.key}`); }
    }
    for (const [s, p] of c.pans.entries()) p.forEach((t, i) => { if (!(s === c.side && i === c.q)) assert.ok(t.e >= 2 && t.e <= 9); });
    assert.ok(c.ans >= 2 && c.ans <= 12);
    assert.ok(c.sum >= 1 && c.sum <= 24);
    assert.equal(total(parts(c.pans[0])), total(parts(c.pans[1])));
  }
});

test('500 seeds × 20: exactly one pick of 1–12 balances, it is the answer (read from the shown math)', () => {
  for (const c of cards) {
    const good = PICKS.filter((p) => balances(c, p));
    assert.deepEqual(good, [c.ans], c.key);
    for (const p of PICKS) assert.equal(judge(c, p).ok, p === c.ans);
  }
});

test('messages: the real sums on both pans, short, no full stop after math', () => {
  for (const c of cards.slice(0, 3000)) {
    for (const p of PICKS) {
      const r = judge(c, p);
      const { L, R } = weigh(c, p);
      cleanText(assert, r.msg);
      const ms = sumsTrue(r.msg);
      assert.equal(ms.length, 2);
      assert.equal(Number(evaluate(ms[0].split('=')[1], {}).n), L);
      assert.equal(Number(evaluate(ms[1].split('=')[1], {}).n), R);
      assert.equal(r.diff, L - R);
      assert.ok(!/\]\]\.\s*$/.test(r.msg));
      if (!r.ok) assert.match(r.msg, /^המאזניים נוטים: בכף השמאלית \[\[.+\]\], ובכף הימנית \[\[.+\]\]$/);
      assert.ok(r.msg.length < 90, r.msg);
    }
    const a = answerLine(c);
    cleanText(assert, a); sumsTrue(a);
    assert.ok(a.startsWith(`המעריך החסר הוא [[${c.ans}]]:`));
  }
  for (const t of Object.values(TEXT)) { cleanText(assert, t); assert.ok(!/\]\]\.$/.test(t)); }
});

test('anti-guessing: no shortcut wins far above chance (1/12)', () => {
  let asMul = 0; let shownPick = 0; let sideL = 0; let divMiss = 0; let firstMiss = 0;
  const freq = new Map();
  for (const c of cards) {
    // "÷ is like ·": add every exponent
    const all = c.pans.map((p, s) => p.reduce((acc, t, i) => acc + (s === c.side && i === c.q ? 0 : t.e), 0));
    const naive = all[1 - c.side] - all[c.side];
    if (naive === c.ans) asMul++;
    // "pick one of the exponents you see" (uniformly)
    const seen = c.pans.flatMap((p, s) => p.filter((_, i) => !(s === c.side && i === c.q)).map((t) => t.e));
    shownPick += seen.filter((e) => e === c.ans).length / seen.length;
    if (c.side === 0) sideL++;
    if (c.pans[c.side][c.q].op === '÷') divMiss++;
    if (c.q === 0) firstMiss++;
    freq.set(c.ans, (freq.get(c.ans) || 0) + 1);
  }
  assert.ok(asMul / N < 0.1, `÷ as · wins ${asMul / N}`);
  assert.ok(shownPick / N < 0.2, `a shown exponent wins ${shownPick / N}`);
  assert.ok(Math.max(...freq.values()) / N < 0.2, `most common answer ${Math.max(...freq.values()) / N}`);
  assert.ok(sideL / N > 0.4 && sideL / N < 0.6, `missing on the left ${sideL / N}`);
  assert.ok(divMiss / N > 0.08, `a missing divisor ${divMiss / N}`);
  assert.ok(firstMiss / N > 0.2, `a missing first term ${firstMiss / N}`);
});

test('deck: letters change every card, no card twice within 10', () => {
  const d = makeDeck(seeded(99));
  const seen = [];
  let last = null;
  for (let k = 0; k < 400; k++) {
    const c = d();
    assert.notEqual(c.v, last); last = c.v;
    assert.ok(!seen.slice(-10).includes(c.key));
    seen.push(c.key);
  }
});
