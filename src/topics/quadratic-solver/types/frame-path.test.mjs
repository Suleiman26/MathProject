// qtypes qs-6-1-g "מסגרת ושביל": node --test src/topics/quadratic-solver/types/frame-path.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, check1, check2, msgs2, check3, msg3, solved3, lesson } from './frame-path.js';
import { deal, okText, pieces, nums, scan, share, near, noRepeat, keysUnique, fixedDealt, sidesOf, pct } from './qs-testkit.mjs';

const cs = deal(makeDeck, 81, 4000);
test('area from the picture\'s sides; both equations have the same roots; ranges; texts', () => {
  for (const it of cs) {
    const x = it.x, sides = it.kind === 'FRAME' ? [2, 2] : it.kind === 'PATH2' ? [1, 1] : it.wall === 'TOP' ? [2, 1] : [1, 2];
    assert.deepEqual([it.p, it.q], sides); assert.equal((it.a + sides[0] * x) * (it.b + sides[1] * x), it.N);
    assert.ok(it.N <= 2000 && it.a !== it.b && it.a % 2 === 0 && it.b % 2 === 0 && x >= 2 && x <= 5);
    assert.ok(Number.isInteger(it.A) && Number.isInteger(it.B));
    const n = pieces(it.text).map(Number); assert.deepEqual(n, [it.a, it.b, it.N]);
    const r2 = scan(it.eq2); assert.equal(r2.filter((v) => v > 0).length, 1); assert.ok(r2.includes(x));
    const [L, R] = sidesOf(it.eq1); for (const v of r2) assert.equal(L(v), R(0)); assert.ok(r2.includes(Number(pieces(lesson(it))[0].slice(4))));
    assert.ok(check1(it, sides.map(String)).ok.every(Boolean)); assert.ok(check2(it, [String(it.A), String(it.B)]).ok.every(Boolean)); assert.ok(check3(it, [String(x)]).ok[0]);
    for (const t of [it.text, it.mark, it.line2, TEXT.line1, `[[${it.eq1}]]`, `[[${it.eq2}]]`, solved3(it), lesson(it)]) okText(t); okText(lesson(it), true);
  }
  near(share(cs, (c) => c.kind === 'FRAME'), 0.5); near(share(cs, (c) => c.kind === 'PATH3'), 1 / 3); noRepeat(cs); keysUnique(cs);
  fixedDealt(makeDeck, (c) => c.kind === 'FRAME' && c.a === 20 && c.b === 30 && c.N === 1064);
  console.log(`  qs-6-1-g step 1: "2, 2" ${pct(share(cs, (c) => c.p === 2 && c.q === 2))}`);
});
test('messages are true for the typed numbers', () => {
  for (const it of cs.slice(0, 1200)) {
    const { p, q, a, b, d, N, A, B, x } = it;
    for (const va of [-1, 0, 1, 2, 3]) for (const vb of [0, 1, 2, 4]) {
      if (va === p && vb === q) continue; const ms = check1(it, [String(va), String(vb)]).msgs; ms.forEach((t) => okText(t, true)); assert.equal(ms.length, (va !== p) + (vb !== q));
      for (const t of ms) { const side = Number(pieces(t).pop()); if (/משני הצדדים/.test(t)) assert.equal(side === a ? p : q, 2); if (/רק מצד אחד/.test(t)) assert.equal(Number(pieces(t)[0]) === a ? p : q, 1); }
    }
    for (const vb of [B * d, -B, a * b, a * b / d, -N, -N / d, 5]) for (const va of [A, A * d, -A, 1]) {
      const ok = [va === A, vb === B]; if (ok[0] && ok[1]) continue; const s = msgs2(it, [va, vb], ok); s.forEach((t) => okText(t, true)); const all = s.join();
      if (/חסר השטח/.test(all)) assert.ok(vb === a * b || vb === a * b / d); if (/חסרה המכפלה/.test(all)) assert.ok(vb === -N || vb === -N / d); if (/מתהפך/.test(all)) assert.equal(vb, -B);
      if (/מחלקים/.test(all)) assert.ok(d > 1);
    }
    for (const v of [-3, 0, 1, 2, 3, 4, 5, 6, 8, 10, 2.5, 5000]) if (v !== x) {
      const t = msg3(it, v); okText(t, true); if (/^עם רוחב/.test(t)) { const [L] = sidesOf(it.eq1); assert.deepEqual(nums(t), [v, L(v), N]); }
      if (/יחד/.test(t)) assert.ok(v === 2 * x && (p === 2 || q === 2));
    }
  }
});
