// qtypes qs-2-1-a "מקדם גדול מ-1": node --test src/topics/quadratic-solver/types/common-coef.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, PARTS, TEXT, line1, check1, msgs1, solved1, check2, solved2, lesson } from './common-coef.js';
import { deal, okText, fx, pieces, nums, share, near, noRepeat, keysUnique, fixedDealt, sidesOf, pct } from './qs-testkit.mjs';

const cs = deal(makeDeck, 101, 4000);
test('answers from the SHOWN equation; the solved line is the same equation; bag; fixed cards; texts', () => {
  for (const it of cs) {
    const [L, R] = sidesOf(it.eq), d = (x) => L(x) - R(x), line = PARTS.map((p) => (p === 'א' ? it.a : p === 'ב' ? `(${it.b})` : p)).join('');
    const g = fx(line.split(' = ')[0]), h = fx(solved1(it).split(' = ')[0]);
    for (const x of [-3, 1, 2.5, 7]) { assert.ok(Math.abs(d(x) - g(x)) < 1e-9, it.eq); assert.ok(Math.abs(g(x) - h(x)) < 1e-9); }
    assert.ok(it.a >= 2 && it.a <= 5 && it.b !== 0 && it.root !== 0); assert.equal(d(0), 0); assert.ok(Math.abs(d(it.root)) < 1e-9);
    assert.ok(check1(it, [String(it.a), String(it.b)]).ok.every(Boolean)); assert.ok(check2(it, [String(it.root), '0']).ok.every(Boolean));
    assert.deepEqual(pieces(solved2(it)).map((p) => Number(p.slice(4))), [0, it.root]);
    for (const t of [`[[${it.eq}]]`, `[[${solved1(it)}]]`, solved2(it), lesson(it), line1(it), TEXT.head]) okText(t); okText(lesson(it), true);
  }
  near(share(cs, (c) => c.sides), 0.6); near(share(cs, (c) => Number.isInteger(c.root)), 0.5); noRepeat(cs); keysUnique(cs);
  fixedDealt(makeDeck, (c) => c.eq === '3x^2 + 12x = 0'); fixedDealt(makeDeck, (c) => c.eq === '2x^2 = 7x');
  const copy = share(cs, (c) => !c.sides); console.log(`  qs-2-1-a: ${new Set(cs.map((c) => c.sig)).size} cards; copying the printed coefficients gives step 1 on ${pct(copy)}`); assert.ok(copy < 0.55);
});
test('messages are true for the typed numbers', () => {
  for (const it of cs.slice(0, 900)) {
    const { a, b } = it, [L, R] = sidesOf(it.eq);
    for (const va of [a, 1, 0, -a, a + 1]) for (const vb of [b, -b, b / a, 0, 17.5]) {
      const ok = [va === a, vb === b]; if (ok[0] && ok[1]) continue;
      const ms = msgs1(it, [va, vb], ok); assert.equal(ms.length, ok.filter((x) => !x).length); ms.forEach((t) => okText(t, true));
      if (!ok[1]) { const t = ms[ms.length - 1]; if (/מתהפך/.test(t)) assert.ok(it.sides && vb === -b); if (/בלי לחלק/.test(t)) assert.equal(vb, b / a); if (/נשאר מספר/.test(t)) assert.equal(vb, 0); }
    }
    for (const v of [-b, -it.root, b, 1, 2.5, 1.23, 1.234, 5000, -7]) {
      if (v === it.root) continue;
      const [t] = check2(it, ['0', String(v)]).msgs; okText(t, true);
      if (/זה הערך של/.test(t)) { assert.equal(v, -b); assert.ok(Math.abs(a * it.root - v) < 1e-9); }
      if (/בדקו את הסימן/.test(t)) { assert.equal(v, -it.root); assert.ok(Math.abs(fx(pieces(t)[0])(it.root)) < 1e-9); }
      if (/^בהצבה|^עם/.test(t) && !/לא שווים/.test(t)) { const n = nums(t); assert.equal(n[0], v); assert.ok(Math.abs(n[1] - L(v)) < 1e-9 && Math.abs(n[2] - R(v)) < 1e-9 && n[1] !== n[2], t); }
      if (/לא שווים/.test(t)) assert.ok(Math.abs(L(v) - R(v)) > 1e-9);
    }
  }
});
