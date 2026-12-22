// node --test src/topics/powers-roots/two-pans.test.mjs  (pr-3-4-e "מאזניים של שני צדדים" + the shared balance core)
import test from 'node:test';
import assert from 'node:assert/strict';
import { PICKS, exprOf, judge, lesson, makeCard, makeDeck, panLabel, parts, total, weigh, TEXT } from './two-pans.js';
import { onceEach, panShift, signedSum, tiltDeg, LETTERS, SAME } from './exp-balance-core.js';
import { lintW } from '../equations-advanced/more-testkit.mjs';
import { evaluate, eqQ, seeded } from './pow-eval.mjs';

/** house rules on a shown text (exponent braces are not drawn, so they do not count in the width) */
const house = (t) => assert.deepEqual(lintW(t.replace(/\^\{([^}]*)\}/g, '^$1')), [], t);

// 200 seeds, 20 cards each = 4000 cards
const cards = [];
for (let s = 1; s <= 200; s++) { const r = seeded(s * 7919); for (let k = 0; k < 20; k++) cards.push(makeCard(r, LETTERS[k % LETTERS.length])); }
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

test('4000 cards: card shape, natural running sums, at least one ÷', () => {
  for (const c of cards) {
    const n = c.pans.map((p) => p.length);
    assert.ok(n.every((k) => k === 2 || k === 3) && n[0] + n[1] >= 4 && n[0] + n[1] <= 5, String(n));
    assert.ok(c.pans.some((p) => p.some((t) => t.op === '÷')));
    for (const p of c.pans) {
      assert.equal(p[0].op, null);
      assert.ok(!/÷.*·/.test(exprOf(p, c.v)), `the divided powers come last: ${c.key}`);
      let s = 0;
      for (const x of parts(p)) { s += x; assert.ok(s >= 1, `running sum ${s} in ${c.key}`); }
    }
    for (const [s, p] of c.pans.entries()) p.forEach((t, i) => { if (!(s === c.side && i === c.q)) assert.ok(t.e >= 2 && t.e <= 9); });
    assert.ok(c.ans >= 2 && c.ans <= 12);
    assert.ok(c.sum >= 1 && c.sum <= 24);
    assert.equal(total(parts(c.pans[0])), total(parts(c.pans[1])));
  }
});

test('4000 cards: exactly one pick of 1–12 balances, it is the answer (read from the shown math)', () => {
  for (const c of cards) {
    const good = PICKS.filter((p) => balances(c, p));
    assert.deepEqual(good, [c.ans], c.key);
    for (const p of PICKS) assert.equal(judge(c, p).ok, p === c.ans);
  }
});

test('messages: the real sums on both pans (totals only in the closing line), house rules, nothing raw', () => {
  for (const c of cards) {
    for (const p of PICKS) {
      const r = judge(c, p);
      if (r.ok) { assert.equal(p, c.ans); continue; }
      const { L, R } = weigh(c, p);
      house(r.msg);
      assert.ok(!r.msg.includes('='), r.msg); // a total would leave one subtraction for the next try
      const ms = [...r.msg.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]);
      assert.equal(ms.length, 3);
      assert.equal(Number(evaluate(ms[1], {}).n), L);
      assert.equal(Number(evaluate(ms[2], {}).n), R);
      assert.notEqual(L, R); // "not equal" is true
      assert.equal(r.diff, L - R);
      assert.match(r.msg, new RegExp(`^עם \\[\\[${p}\\]\\] המאזניים נוטים, כי המעריכים לא שווים: בכף השמאלית \\[\\[.+\\]\\], ובכף הימנית \\[\\[.+\\]\\]$`));
    }
    const a = lesson(c);
    house(a);
    const m = sumsTrue(a);
    assert.equal(m.length, 2);
    for (const x of m) assert.equal(Number(evaluate(x.split('=')[1], {}).n), c.sum);
    assert.ok(a.startsWith(`המעריך החסר הוא [[${c.ans}]], כי`));
    assert.ok(!/[{}]/.test(panLabel(c, null)) && panLabel(c, null).includes('^?') && !panLabel(c, null).includes('null'));
    for (const s of [0, 1]) assert.ok(shown(c, s, 12).replace(/[\^{}]/g, '').length <= 18, shown(c, s, 12));
  }
  for (const t of Object.values(TEXT)) house(t);
});

test('nothing picked = a note, the same wrong pick again = a note, not a second try', () => {
  const chk = onceEach((c, p) => judge(c, p));
  const [a, b] = [{ ...cards[0], key: 'one' }, { ...cards[1], key: 'two' }];
  const bad = PICKS.find((p) => p !== a.ans); const bad2 = PICKS.find((p) => p !== a.ans && p !== bad);
  assert.deepEqual(chk(a)(null), { empty: true, note: TEXT.first });
  assert.equal(chk(a)(bad).ok, false);
  assert.deepEqual(chk(a)(bad), { empty: true, note: SAME });
  assert.equal(chk(a)(bad2).ok, false);
  assert.equal(chk(a)(bad).ok, false); // another answer was tried in between: a real try again
  assert.equal(chk(a)(a.ans).ok, true);
  assert.equal(chk(b)(PICKS.find((p) => p !== b.ans)).ok, false); // a new card starts clean
});

test('anti-guessing: no shortcut wins far above chance (1/12)', () => {
  let asMul = 0; let copy = 0; let shownPick = 0; let sideL = 0; let divMiss = 0; let firstMiss = 0;
  const freq = new Map();
  for (const c of cards) {
    // "÷ is like ·": add every exponent
    const all = c.pans.map((p, s) => p.reduce((acc, t, i) => acc + (s === c.side && i === c.q ? 0 : t.e), 0));
    const naive = all[1 - c.side] - all[c.side];
    if (naive === c.ans) asMul++;
    // "copy the exponent in the same place of the other pan"
    const o = c.pans[1 - c.side][c.q]; if (o && o.e === c.ans) copy++;
    // "pick one of the exponents you see" (uniformly)
    const seen = c.pans.flatMap((p, s) => p.filter((_, i) => !(s === c.side && i === c.q)).map((t) => t.e));
    shownPick += seen.filter((e) => e === c.ans).length / seen.length;
    if (c.side === 0) sideL++;
    if (c.pans[c.side][c.q].op === '÷') divMiss++;
    if (c.q === 0) firstMiss++;
    freq.set(c.ans, (freq.get(c.ans) || 0) + 1);
  }
  const pct = (x) => `${(100 * x / N).toFixed(1)}%`;
  console.log(`pr-3-4-e shortcuts: ÷ as · ${pct(asMul)}, a shown exponent ${pct(shownPick)}, same place ${pct(copy)}, commonest ${pct(Math.max(...freq.values()))}, blind 8.3%`);
  assert.ok(copy / N < 0.2, `same place ${copy / N}`);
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
