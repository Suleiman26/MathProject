// qtypes ea-6-5-g "סכום של שני ריבועים": node --test src/topics/equations-advanced/sum-squares.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, make, TEXT, PARTS1, check1, msgs1, solved1, check2, solved2, lesson, valueAt } from './sum-squares.js';
import { fx, lint, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const XS = [-3, -1, 2, 5, 7];

test('2000 cards: the Slots result = the SHOWN left side, roots by scan = the answer, |N| ≤ 200, kinds 3:2, fixed card', () => {
  const cs = cards(81, 2000); let sum = 0;
  for (const it of cs) {
    if (it.kind === 'SUM') sum += 1;
    const [L, R] = it.eq.split(' = ');
    const filled = PARTS1.map((s) => (s === 'א' ? `(${it.coefs[0]})` : s === 'ב' ? `(${it.coefs[1]})` : s === 'ג' ? `(${it.coefs[2]})` : s)).join('').replace(/\)x/g, ')*x');
    for (const x of XS) assert.equal(fx(L)(x), fx(filled)(x), `${L} | ${filled}`);
    assert.ok(Math.abs(Number(R)) <= 200 && Number(R) === it.N);
    const roots = []; for (let x = -40; x <= 40; x++) if (fx(L)(x) === it.N) roots.push(x);
    assert.deepEqual(roots, [...it.roots].sort((p, q) => p - q), it.eq);
    assert.ok(check1(it, it.coefs.map(String)).ok.every(Boolean));
    assert.ok(check2(it, [...it.roots].reverse().map(String)).ok.every(Boolean));
    for (const t of [`[[${it.eq}]]`, TEXT.line1, TEXT.zero, solved1(it), solved2(it), lesson(it)]) assert.deepEqual(lint(t), [], t);
    const [l, r] = pieces(solved1(it))[0].split(' = '); for (const x of XS) assert.equal(fx(l)(x), fx(r)(x));
    const lp = pieces(lesson(it)); const [l2, r2] = lp[0].split(' = '); for (const x of XS) assert.equal(fx(l2)(x), fx(r2)(x));
    for (const p of lp.filter((s) => /^x = /.test(s))) assert.ok(it.roots.includes(Number(p.slice(4))), p);
  }
  assert.ok(Math.abs(sum / 2000 - 0.6) < 0.03, String(sum));
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.eq === '(x + 1)^2 + (x - 1)^2 = 10'));
  const seen = new Set(); const r = seeded(3); for (let i = 0; i < 20000; i++) { const it = make(r, 'SUM'); seen.add(`${it.a}|${it.k}`); }
  assert.equal(seen.size, 52);
});

test('messages: true for their card; step 2 values are the card\'s own left side', () => {
  for (const it of cards(82, 1200)) {
    const [A, B, C] = it.coefs;
    for (let va = -3; va <= 3; va++) for (let vb = -30; vb <= 30; vb += 1) for (const vc of [C, 0, it.a * it.a, 2 * it.a * it.a, 7]) {
      if (va === A && vb === B && vc === C) continue;
      const ms = msgs1(it, [va, vb, vc]); assert.ok(ms.length >= 1);
      for (const t of ms) {
        assert.deepEqual(lint(t), [], t);
        if (/המינוס/.test(t)) { assert.equal(it.kind, 'DIFF'); const [l, r] = pieces(t); for (const x of XS) assert.ok(Math.abs(fx(l)(x) - fx(r)(x)) < 1e-9); assert.equal(fx(l.slice(1))(2), fx(it.expr.slice(it.expr.lastIndexOf('(')))(2)); }
        if (/x\]\] ו-\[\[/.test(t)) { assert.equal(it.kind, 'SUM'); assert.ok(vb !== 0); }
        if (/לא מתבטל, כי/.test(t)) assert.equal(it.kind, 'SUM');
      }
    }
    if (it.kind === 'DIFF') for (const vb of [2 * it.a, -2 * it.a]) assert.match(msgs1(it, [0, vb, 0])[0], /המינוס לפני הסוגריים/);
    for (let v = -25; v <= 25; v++) if (!it.roots.includes(v)) {
      const res = check2(it, it.roots.length === 1 ? [String(v)] : [String(v), String(it.roots[1])]);
      assert.equal(res.ok[0], false); const t = res.msgs[0]; assert.deepEqual(lint(t), [], t);
      if (/בהצבה/.test(t)) { assert.equal(Number(pieces(t)[1]), valueAt(it, v) + 0); assert.equal(Number(pieces(t)[2]), it.N); }
      if (/מחסרים/.test(t)) assert.equal(v, it.N / 2);
      if (/הערך של/.test(t)) assert.equal(v, it.k * it.k);
    }
  }
  console.log('  ea-6-5-g: "plus → (2, 0, 2a²)" and "minus → א = 0" 100% = the rule itself; step 2 row count follows step 1 (over by then)');
});
