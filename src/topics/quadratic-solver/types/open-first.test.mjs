// qtypes qs-5-1-a "קודם פותחים": node --test src/topics/quadratic-solver/types/open-first.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, check1, msgs1, check2, solved2, lesson } from './open-first.js';
import { deal, okText, fx, pieces, nums, scan, share, near, noRepeat, keysUnique, fixedDealt, sidesOf, srt } from './qs-testkit.mjs';

const cs = deal(makeDeck, 111, 4000);
test('both shown equations are the same one; whole roots by scan; never 0 in a box; bag; fixed card; texts', () => {
  for (const it of cs) {
    const [L, R] = sidesOf(it.eq), g = fx(it.eq2.split(' = ')[0]);
    for (const x of [-3, 0, 1, 2.5, 7]) assert.ok(Math.abs(L(x) - R(x) - g(x)) < 1e-9 && Math.abs(g(x) - (x * x + it.A * x + it.B)) < 1e-9, it.eq);
    assert.deepEqual(scan(it.eq), srt(it.roots)); assert.equal(new Set(it.roots).size, 2); assert.ok(it.A !== 0 && it.B !== 0 && it.roots.every((x) => x && Math.abs(x) <= 9));
    if (it.kind === 'PROD') assert.ok(it.N >= 2 && it.N <= 30 && it.p !== it.q && !it.roots.includes(-it.p) && !it.roots.includes(-it.q));
    if (it.kind === 'SQUARE') { const at = -it.p; assert.equal(L(at), 0); assert.notEqual(R(at), 0, `the right side is a multiple of the bracket: ${it.eq}`); }
    assert.ok(check1(it, [String(it.A), String(it.B)]).ok.every(Boolean)); assert.ok(check2(it, [...it.roots].reverse().map(String)).ok.every(Boolean));
    for (const t of [`[[${it.eq}]]`, `[[${it.eq2}]]`, solved2(it), lesson(it), TEXT.line1]) okText(t); okText(lesson(it), true);
  }
  near(share(cs, (c) => c.kind === 'PROD'), 0.6); noRepeat(cs); keysUnique(cs); fixedDealt(makeDeck, (c) => c.eq === '(x - 3)(x + 2) = 6');
  const n = (k) => new Set(cs.filter((c) => c.kind === k).map((c) => c.sig)).size; console.log(`  qs-5-1-a: ${n('PROD')} products, ${n('SQUARE')} squares dealt; nothing blind`); assert.ok(n('PROD') > 200 && n('SQUARE') > 100);
});
test('messages are true for the typed numbers', () => {
  for (const it of cs.slice(0, 1200)) {
    const { A, B, p, q, N, k, m } = it, P = it.kind === 'PROD', [L, R] = sidesOf(it.eq);
    for (const va of P ? [A, -A, p * q, 0, 23] : [A, -k, 2 * p, 2 * p + k, p - k, 23]) for (const vb of P ? [B, p * q, p * q + N, -N, p + q, 77] : [B, p * p, p * p + m, -m, 77]) {
      const ok = [va === A, vb === B]; if (ok[0] && ok[1]) continue;
      const ms = msgs1(it, [va, vb], ok); assert.equal(ms.length, ok.filter((x) => !x).length); ms.forEach((t) => okText(t, true));
      if (!ok[0]) {
        const t = ms[0]; if (/הוא הסכום/.test(t)) assert.equal(fx(pieces(t)[1])(0), A); if (/בדקו את הסימן/.test(t)) assert.equal(va, -A);
        if (/פעמיים/.test(t)) assert.equal(va, p - k); if (/מתהפך/.test(t)) assert.equal(va, 2 * p + k); if (/^גם/.test(t)) assert.equal(va, 2 * p); if (/גם איבר/.test(t)) assert.equal(va, -k);
      }
      if (!ok[1]) {
        const t = ms[ms.length - 1], pr = pieces(t);
        assert.ok(!/המספר החופשי הוא המכפלה/.test(t)); // false on every product card (Fable)
        if (/^גם/.test(t)) assert.equal(vb, P ? p * q : p * p); if (/מתהפך/.test(t)) assert.equal(vb, P ? p * q + N : p * p + m); if (/יש גם מספר חופשי/.test(t)) assert.equal(vb, P ? -N : -m);
        if (P && /בפיתוח/.test(t)) assert.equal(fx(pr[0])(0), p * q);
      }
    }
    for (const v of [-p, P ? -q : 0, P ? N - p : 1, P ? N - q : 4, 11, 2.5, 5000, 0]) {
      if (it.roots.includes(v)) continue;
      const [t] = check2(it, [String(it.roots[0]), String(v)]).msgs; okText(t, true);
      if (/ולא \[\[0\]\]/.test(t)) assert.ok(P && (v === -p || v === -q)); if (/זה עובד רק/.test(t)) assert.ok(P && (v === N - p || v === N - q));
      if (/^בהצבה|^עם/.test(t)) { const n = nums(t); assert.deepEqual(n, [v, L(v), R(v)]); assert.notEqual(n[1], n[2]); }
    }
  }
});
