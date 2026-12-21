// qtypes qs-4-1-a "פתרון בנוסחה": node --test src/topics/quadratic-solver/types/full-formula.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, rows3, check1, msgs1, solved1, why2, check3, solved3, lesson } from './full-formula.js';
import { deal, okText, fx, pieces, nums, share, near, noRepeat, keysUnique, fixedDealt, sidesOf, pct } from './qs-testkit.mjs';

const cs = deal(makeDeck, 121, 4000);
const ev = (s) => fx(s.replace(/√\((-?\d+)\)/g, (_, n) => String(Math.sqrt(Number(n)))))(0);
test('coefficients, Δ and roots from the SHOWN equation and formula; kinds; fixed cards; texts', () => {
  for (const it of cs) {
    const [L] = sidesOf(it.eq), c = L(0), a = (L(1) + L(-1)) / 2 - c, b = (L(1) - L(-1)) / 2, D = b * b - 4 * a * c;
    assert.deepEqual([it.a, it.b, it.c, it.D], [a, b, c, D]); assert.equal(it.count, D < 0 ? 0 : D === 0 ? 1 : 2); assert.equal(it.roots.length, it.count);
    for (const x of it.roots) { assert.ok(Math.abs(L(x)) < 1e-9); assert.ok(Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 && !Object.is(x, -0)); }
    const f = /^x = \{(-?\d+) ± √\((-?\d+)\)\|(\d+)\}$/.exec(solved1(it)); assert.deepEqual(f.slice(1).map(Number), [-b, D, 2 * a]);
    assert.ok(check1(it, [-b, D, 2 * a].map(String)).ok.every(Boolean));
    if (it.count) { assert.equal(rows3(it).length, it.count); assert.ok(check3(it, it.roots.map(String)).ok.every(Boolean)); assert.deepEqual(pieces(solved3(it)).map((p) => Number(p.slice(4))), it.roots); okText(solved3(it)); }
    if (it.count === 2) { assert.ok([2, 4, 5].includes(a) && it.roots.some((x) => !Number.isInteger(x))); const ps = pieces(lesson(it)); ps.forEach((p, i) => { const [l, r] = p.split(' = '); assert.ok(Math.abs(ev(l) - Number(r)) < 1e-9, p); assert.equal(Number(r), it.roots[i]); }); }
    for (const t of [`[[${it.eq}]]`, why2(it), lesson(it), TEXT.ask2]) okText(t); okText(why2(it), true); if (it.count < 2) okText(lesson(it), true);
  }
  near(share(cs, (c) => c.count === 2), 3 / 7); near(share(cs, (c) => c.count === 1), 2 / 7); noRepeat(cs); keysUnique(cs);
  for (const e of ['x^2 - 6x + 9 = 0', 'x^2 + 2x + 5 = 0', '2x^2 - 5x - 3 = 0']) fixedDealt(makeDeck, (c) => c.eq === e);
  for (const a of new Set(cs.map((c) => c.a))) assert.ok(a === 1 || cs.some((c) => c.a === a && c.count === 2), `a = ${a} gives the count away`);
  const n = (k) => new Set(cs.filter((c) => c.count === k).map((c) => c.sig)).size, sg = share(cs, (it) => it.count === (it.c < 0 ? 2 : 0)), as = [...new Set(cs.map((it) => it.a))],
    a1 = as.reduce((s, a) => s + Math.max(...[0, 1, 2].map((k) => share(cs, (it) => it.a === a && it.count === k))), 0);
  console.log(`  qs-4-1-a: cards none ${n(0)}, one ${n(1)}, two ${n(2)}; step 2 blind ${pct(3 / 7)}, "c < 0 → two, else none" ${pct(sg)}, the best guess from a alone ${pct(a1)}`); assert.ok(sg < 0.55);
});
test('messages of step 1: true, and only for the typed value', () => {
  for (const it of cs.slice(0, 1200)) {
    const { a, b, c, D } = it, bb = b * b;
    for (const [vp, vq, vr] of [[b, bb + 4 * a * c, 2], [0, Math.sqrt(Math.abs(D)), a], [-b, bb - a * c, 2 * a + 1], [2 * b, bb - 4 * c, -2 * a], [b, D, 2 * a], [-b, 999, 2 * a]]) {
      const ok = [vp === -b, vq === D, vr === 2 * a]; if (ok.every(Boolean)) continue;
      const ms = msgs1(it, [vp, vq, vr], ok); assert.equal(ms.length, ok.filter((x) => !x).length); ms.forEach((t) => okText(t, true));
      const all = ms.join('|'); if (/עצמו/.test(all) && /מתחת לשורש/.test(all)) assert.equal(vq * vq, D); if (/יש מינוס/.test(all)) assert.equal(vp, b);
      if (/לא ב-\[\[2\]\]/.test(all)) assert.ok(vr === 2 && a !== 1); if (/לא ב-\[\[a\]\]/.test(all)) assert.equal(vr, a);
    }
  }
  assert.match(check1(cs[0], ['1', '', '']).note, /השלימו גם את ה/); okText(check1(cs[0], ['', '1', '1']).note);
});
test('messages of step 3: "divided by 2" only for a × a solution that is not itself a solution', () => {
  let hits = 0;
  for (const it of cs.filter((c) => c.count).slice(0, 1200)) {
    const [L] = sidesOf(it.eq), is = (v) => it.roots.some((x) => Math.abs(x - v) < 1e-9);
    for (const v of [...it.roots.flatMap((x) => [it.a * x, 2 * x, -x, x + 1]).map((x) => Number(x.toFixed(6))), 0, 7, 1.23, 1.234, 4000]) {
      if (is(v)) continue;
      const vals = it.count === 2 ? [String(it.roots[0]), String(v)] : [String(v)], [t] = check3(it, vals).msgs; okText(t, true);
      const from = (f) => it.roots.some((x) => Math.abs(f(x) - v) < 1e-9);
      if (/במקום/.test(t) && /^חילקתם ב-\[\[2\]\]/.test(t)) { hits += 1; assert.ok(it.a !== 1 && from((x) => it.a * x)); }
      if (it.a === 2 && from((x) => 2 * x) && !from((x) => -x)) assert.match(t, /^חילקתם ב-\[\[2\]\]/);
      if (/^חילקתם ב-\[\[a\]\]/.test(t)) assert.ok(it.a > 2 && from((x) => 2 * x)); if (/של \[\[-b\]\]/.test(t)) assert.ok(from((x) => -x));
      if (/^בהצבה/.test(t) && !/לא שווים/.test(t)) { const n = nums(t); assert.equal(n[0], v); assert.ok(Math.abs(n[1] - L(v)) < 1e-9 && n[2] === 0 && n[1] !== 0); }
    }
  }
  assert.ok(hits > 100);
});
