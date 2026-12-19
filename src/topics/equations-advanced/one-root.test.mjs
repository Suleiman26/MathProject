// qtypes ea-6-4-b "כמה פתרונות?": node --test src/topics/equations-advanced/one-root.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, TEXT, OPTS2, parts1, check1, msg1, solved1, ask2, why2, wrong2, check3, solved3, lesson, valueAt } from './one-root.js';
import { fx, lint, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const XS = [-3, -1, 2, 5, 7];

test('2000 cards: Slots line = left side, roots by scanning the SHOWN equation, kinds 2:3:2, fixed card', () => {
  const cs = cards(61, 2000); const k = { ZERO: 0, POS: 0, NEG: 0 };
  for (const it of cs) {
    k[it.kind] += 1;
    const [L, R] = it.eq.split(' = ');
    const filled = `${parts1(it)[0]}${Math.abs(it.r)}${parts1(it)[2]}`;
    for (const x of XS) assert.equal(fx(L)(x), fx(filled)(x), filled);
    assert.equal(`[[${L} = ${filled}]]`, solved1(it));
    const roots = []; for (let x = -40; x <= 40; x++) if (fx(L)(x) === Number(R)) roots.push(x);
    assert.deepEqual(roots, [...it.roots].sort((p, q) => p - q), it.eq);
    assert.equal(it.count, roots.length);
    // the count question is asked on the factored line: it has the same roots
    const sq = pieces(ask2(it))[0].split(' = ');
    for (const x of XS) assert.equal(fx(sq[0])(x), fx(L)(x));
    assert.ok(check1(it, [String(Math.abs(it.r))]).ok[0]);
    if (it.count) assert.ok(check3(it, it.roots.map(String).reverse()).ok.every(Boolean));
    for (const t of [`[[${it.eq}]]`, TEXT.line1, solved1(it), ask2(it), why2(it), solved3(it), lesson(it), ...OPTS2.map((o) => o.text)]) assert.deepEqual(lint(t), [], t);
    for (const o of OPTS2) if (o.key !== it.count) assert.deepEqual(lint(wrong2(it, o.key)), []);
    // the lesson's equalities
    const lp = pieces(lesson(it)); const [a, b] = lp[0].split(' = ');
    for (const x of XS) assert.equal(fx(a)(x), fx(b)(x));
    for (const p of lp.filter((s) => /^x = /.test(s))) assert.ok(it.roots.includes(Number(p.slice(4))), p);
  }
  assert.ok(Math.abs(k.ZERO / 2000 - 2 / 7) < 0.03 && Math.abs(k.POS / 2000 - 3 / 7) < 0.03 && Math.abs(k.NEG / 2000 - 2 / 7) < 0.03, JSON.stringify(k));
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.eq === 'x^2 - 10x + 25 = 0'));
});

test('messages: true for their card; shortcuts measured', () => {
  let n = 0, one = 0, copy = 0, zero = 0, sign = 0;
  for (const it of cards(62, 1500)) {
    n += 1;
    for (let v = -30; v <= 90; v++) if (v !== Math.abs(it.r)) {
      const t = msg1(it, v); assert.deepEqual(lint(t), [], t);
      if (/האיבר האמצעי/.test(t)) { assert.equal(v, 2 * Math.abs(it.r)); assert.equal(pieces(t)[0], `${-2 * it.r}x`); }
      if (/בסוגריים בריבוע/.test(t)) assert.equal(v, it.r * it.r);
    }
    // ZERO: "two" → only 0 squared is 0; "none" → the bracket is 0 somewhere (at x = r)
    if (it.kind === 'ZERO') { const b = pieces(wrong2(it, 0))[1]; assert.equal(fx(b)(it.r), 0); }
    if (it.count) for (let v = -30; v <= 30; v++) if (!it.roots.includes(v)) {
      const res = check3(it, it.count === 1 ? [String(v)] : [String(v), String(it.roots[1])]);
      assert.equal(res.ok[0], false);
      assert.equal(Number(pieces(res.msgs[0])[1]), valueAt(it, v)); assert.equal(Number(pieces(res.msgs[0])[2]), it.k);
    }
    if (it.count === 1) one += 1;
    if (it.kind === 'ZERO') { zero += 1; if (Math.abs(it.r) === it.r) copy += 1; }
    if ((it.k > 0 ? 2 : it.k === 0 ? 1 : 0) === it.count) sign += 1;
  }
  console.log(`  ea-6-4-b: blind "פתרון אחד" ${Math.round(100 * one / n)}%; count by the sign of the right side ${Math.round(100 * sign / n)}% (the rule itself); ZERO: step 1's box copied = the solution on ${Math.round(100 * copy / zero)}%`);
  assert.ok(one / n < 0.33);
});
