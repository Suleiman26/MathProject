/* qtypes st-3-1-c "חצי-חצי של יוסי": node --test src/topics/statistics/half-half.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, check, msgFor, situations, claim, reasonText, FALLACY, solvedLine, TRUE_SHARE } from './half-half.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const isPrime = (x) => x > 1 && [...Array(x).keys()].slice(2).every((d) => x % d);

/* independent recount of every situation from its own words */
function recount(s) {
  if (s.kind === 'bag') { const [rd, bl] = (s.setup.match(/\d+/g) || []).map(Number); return { n: rd + bl, k: rd }; }
  if (s.kind === 'coins') {
    const all = [['H', 'H'], ['H', 'T'], ['T', 'H'], ['T', 'T']];
    const t = /בשני/.test(s.ev) ? (o) => o[0] === 'H' && o[1] === 'H' : /לפחות/.test(s.ev) ? (o) => o.includes('H') : (o) => o[0] !== o[1];
    return { n: 4, k: all.filter(t).length };
  }
  const n = s.kind === 'die' ? 6 : Number(/\[\[(\d+)\]\] כרטיסים/.exec(s.setup)[1]);
  const num = Number((/\[\[(\d+)\]\]$/.exec(s.ev) || [])[1]);
  const t = /זוגי/.test(s.ev) && !/אי-זוגי/.test(s.ev) ? (x) => x % 2 === 0 : /אי-זוגי/.test(s.ev) ? (x) => x % 2 === 1
    : /ראשוני/.test(s.ev) ? isPrime : /מתחלק/.test(s.ev) ? (x) => x % num === 0 : /גדול/.test(s.ev) ? (x) => x > num
    : /קטן/.test(s.ev) ? (x) => x < num : (x) => x === num;
  const fit = [...Array(n).keys()].map((i) => i + 1).filter(t);
  assert.equal(s.outs, fit.join(', '), s.ev);
  return { n, k: fit.length };
}

test('situations: every count recomputed; both kinds (Yossi right / wrong) exist', () => {
  const all = situations();
  for (const s of all) { const c = recount(s); assert.equal(s.n, c.n, s.setup + s.ev); assert.equal(s.k, c.k, s.setup + s.ev); assert.ok(s.k >= 1 && s.k < s.n); }
  assert.ok(all.filter((s) => 2 * s.k === s.n).length >= 12);
  assert.ok(all.filter((s) => 2 * s.k !== s.n).length >= 30);
});

test('anti-guessing: "לא נכון" alone ≈ 60%, no reason shortcut far above a third', () => {
  const r = seeded(41); const T = 6000;
  let truths = 0, first = 0, longest = 0, withN = 0, notFallacy = 0;
  const kinds = {};
  for (let t = 0; t < T; t++) {
    const it = make(r);
    kinds[it.kind] = (kinds[it.kind] || 0) + 1;
    if (it.truth) truths++;
    assert.equal(it.truth, 2 * it.k === it.n);
    assert.equal(it.opts.length, 3);
    assert.equal(new Set(it.opts.map((o) => o.text)).size, 3);
    assert.equal(it.opts.find((o) => o.key === 'right').text, reasonText(it.n, it.k));
    assert.equal(it.opts.find((o) => o.key === 'fallacy').text, FALLACY);
    assert.ok(it.opts.every((o) => /\[\[\d+\]\]/.test(o.text)), 'every reason has numbers');
    if (it.opts[0].key === 'right') first++;
    const L = Math.max(...it.opts.map((o) => o.text.length));
    if (it.opts.find((o) => o.text.length === L).key === 'right') longest++;
    if (it.opts.find((o) => o.text.includes(`[[${it.n}]]`)).key === 'right') withN++;
    if (it.opts.find((o) => o.key !== 'fallacy').key === 'right') notFallacy++;
    assert.ok(claim(it).includes('חצי'));
  }
  const share = truths / T;
  assert.ok(Math.abs(share - TRUE_SHARE) < 0.03, `true share ${share}`);
  assert.ok(first / T < 0.38, `first ${first / T}`);
  assert.ok(longest / T < 0.55, `longest ${longest / T}`);
  assert.ok(withN / T < 0.58 && notFallacy / T < 0.58, `${withN / T} ${notFallacy / T}`);
  assert.ok(Object.keys(kinds).length === 4 && kinds.bag / T < 0.4, JSON.stringify(kinds));
});

test('step 3: any equal fraction is right; Yossi\'s half has its own message when he is wrong', () => {
  const r = seeded(42);
  for (let t = 0; t < 2000; t++) {
    const it = make(r);
    assert.deepEqual(check(it, [[String(it.k), String(it.n)]]).ok, [true]);
    assert.deepEqual(check(it, [[String(it.k * 3), String(it.n * 3)]]).ok, [true]);
    if (!it.truth) { assert.deepEqual(check(it, [['1', '2']]).ok, [false]); assert.match(msgFor(it, { n: 1, d: 2 }), /יוסי/); }
    else assert.deepEqual(check(it, [['1', '2']]).ok, [true]);
    assert.match(msgFor(it, { n: it.n - it.k, d: it.n }), it.truth ? /./ : /לא יקרה/);
    const sl = solvedLine(it); const [a, b] = /\{(\d+)\|(\d+)\}/.exec(sl).slice(1).map(Number);
    assert.equal(a * it.n, b * it.k);
  }
  const d = makeDeck(seeded(43)); let p = d();
  for (let t = 0; t < 100; t++) { const it = d(); assert.notEqual(it.ev + it.setup, p.ev + p.setup); p = it; }
});
