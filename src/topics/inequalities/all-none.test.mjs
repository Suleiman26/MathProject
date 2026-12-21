// qtypes ineq-4-1-b "כל מספר או אף מספר": node --test src/topics/inequalities/all-none.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, OPTS, TEXT, wrong1, why1, ask2, check2, msg2, solved2, lesson } from './all-none.js';
import { sat, clean, cardsOf, near, pct, noRepeat, pieces, fx, HALVES } from './iq-testkit.mjs';
const cards = cardsOf(makeDeck);

test('3500 cards: the answer by scanning the shown text, all 12 (said, true) messages true, shares, his three cards first', () => {
  const cs = cards(71, 3500), k = {}, pairs = new Set(); noRepeat(cs); let pos = 0;
  for (const it of cs) {
    const f = sat(it.text), L = fx(it.text.split(/ [<>]/)[0]), yes = HALVES.filter(f), no = HALVES.filter((x) => !f(x));
    const want = !no.length ? 'ALL' : !yes.length ? 'NONE' : yes.length === 1 ? 'ONE' : no.length === 1 ? 'BUT' : '?';
    assert.equal(it.right, want, it.text); k[want] = (k[want] || 0) + 1; pos += it.a > 0 ? 1 : 0;
    clean([`[[${it.text}]]`, why1(it), lesson(it)], 19);
    const w = why1(it); assert.equal(/ישרה/.test(w), !it.special && it.a > 0); if (/וכולה/.test(w)) { assert.equal(/וכולה מעל/.test(w), L(0) > 0); const [vx, vy] = pieces(w).at(-1).slice(1, -1).split(', ').map(Number); assert.equal(L(vx), vy); assert.ok(HALVES.every((x) => (it.a > 0 ? L(x) >= vy : L(x) <= vy))); }
    for (const o of OPTS) if (o.key !== want) {
      const t = wrong1(it, o.key), q = pieces(t); clean([t]); pairs.add(`${o.key}>${want}`);
      if (/כאשר/.test(t)) { const x = Number(q[0].slice(4)); assert.equal(L(x), Number(q[1])); assert.equal(Number(q[2]), x); assert.equal(/לא פתרון/.test(t), !f(x)); }
      else if (/הציבו/.test(t)) { const [a, b] = q.map(Number); assert.notEqual(a, b); assert.equal(/לא פתרונות/.test(t), !f(a)); assert.equal(f(a), f(b)); }
      else if (/אף פעם/.test(t)) assert.ok(HALVES.every((x) => L(x) !== 0));
      else { assert.ok(HALVES.some((x) => L(x) === 0)); assert.equal(q[1], it.op); assert.equal(/לא כולל/.test(t), it.op.length === 1); }
      if (it.special) assert.ok(!q.some((p) => p === String(it.v) || p === `x = ${it.v}`) || it.v === 0, t);   // the number is not given away
    }
    if (it.special) {
      const r = (want === 'ONE' ? yes : no)[0]; assert.equal(r, it.v); assert.ok(r !== 0);
      assert.ok(check2(it, [String(r)]).ok[0]); clean([ask2(it), solved2(it)]); assert.ok(!pieces(why1(it)).includes(String(r)));
      for (const v of [-9, -r, r + 1, 0, 1.5, r + 0.01]) if (v !== r) { const t = msg2(it, v); clean([t]); if (/בהצבה/.test(t)) assert.equal(L(v), Number(pieces(t)[1])); }
    }
  }
  assert.equal(pairs.size, 12); near(pos / 3500, 0.6, 0.03, 'a = 1');
  for (const [x, w] of [['ALL', 2], ['NONE', 2], ['ONE', 2], ['BUT', 1]]) near(k[x] / 3500, w / 7, 0.03, x);
  for (let s = 1; s < 30; s++) assert.deepEqual(cards(s, 3).map((c) => c.text), ['x^2 + 4 > 0', 'x^2 - 6x + 9 <= 0', 'x^2 + 2x + 5 < 0']);
  clean([TEXT.hint, TEXT.ask1]);
});

test('shortcuts', () => {
  const cs = cards(72, 3500); let s1 = 0, s2 = 0, sq = 0, n1 = 0;
  for (const it of cs) {
    if ((it.op[0] === '>' ? 'ALL' : 'NONE') === it.right) s1 += 1;
    if ((it.op[0] === '>' ? 'ALL' : it.op === '<=' ? 'ONE' : 'NONE') === it.right) s2 += 1;
    if (it.zero) { n1 += 1; if (it.right === 'ONE') sq += 1; }
  }
  console.log(`  ineq-4-1-b: "> all, < none" ${pct(s1 / 3500)}; the same with "≤ one" ${pct(s2 / 3500)}; perfect square → one number ${pct(sq / n1)}; blind 28.6%`);
  assert.ok(s1 / 3500 < 0.55 && s2 / 3500 < 0.55 && sq / n1 < 0.55);
});
