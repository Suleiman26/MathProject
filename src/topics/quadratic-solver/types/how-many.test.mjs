// qtypes qs-4-1-b "כמה פתרונות?": node --test src/topics/quadratic-solver/types/how-many.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, TEXT, OPTS2, check1, msg1, solved1, why2, lesson } from './how-many.js';
import { deal, okText, fx, pieces, share, near, noRepeat, keysUnique, fixedDealt, pct } from './qs-testkit.mjs';

const cs = deal(makeDeck, 11, 4000);
test('Δ and the count from the SHOWN equation; bag; fixed card; texts', () => {
  for (const it of cs) {
    const f = fx(it.eq.split(' = ')[0]), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2, D = b * b - 4 * a * c;
    assert.equal(D, it.D); assert.equal(OPTS2.filter((o) => o.key === it.count).length, 1);
    assert.equal(it.count, D < 0 ? 0 : D === 0 ? 1 : 2);
    let sign = 0, zero = 0; for (let x = -60; x < 60; x += 0.01) { if (f(x) * f(x + 0.01) < 0) sign += 1; if (Math.abs(f(x)) < 1e-9) zero += 1; }
    if (it.count === 0) assert.equal(sign + zero, 0, it.eq); if (it.count === 2) assert.ok(sign + zero >= 1);
    assert.deepEqual(check1(it, [String(D)]).ok, [true]);
    for (const t of [`[[${it.eq}]]`, solved1(it), why2(it), lesson(it), TEXT.rule, TEXT.ask2]) okText(t);
    okText(why2(it), true); okText(lesson(it), true);
    const [x, y, z] = /Δ = (\S+) - (\S+) = (\S+)$/.exec(pieces(solved1(it))[0]).slice(1).map((s) => Number(s.replace(/[()]/g, ''))); assert.equal(x - y, z); assert.equal(z, D);
  }
  near(share(cs, (c) => c.count === 0), 3 / 8); near(share(cs, (c) => c.count === 1), 2 / 8); noRepeat(cs); keysUnique(cs);
  fixedDealt(makeDeck, (c) => c.eq === '3x^2 - 4x + 2 = 0');
});
test('messages: every slip is named only when it gives the typed value', () => {
  for (const it of cs.slice(0, 1200)) {
    const { a, b, c, D } = it, bb = b * b;
    for (const v of [bb + 4 * a * c, -bb - 4 * a * c, bb - a * c, bb - 4 * c, 2 * b - 4 * a * c, 0, 1, -7, 50]) {
      if (v === D) continue; const t = msg1(it, v); okText(t, true);
      if (/לסימן של/.test(t)) { assert.ok(a * c > 0); assert.equal(v, bb + 4 * a * c); }
      if (/שלילי, ולכן מחסרים/.test(t)) assert.ok(a * c < 0);
      if (/חיובי גם/.test(t)) assert.ok(b < 0);
      if (/חסר הכפל/.test(t)) assert.equal(v, bb - a * c);
      if (/המקדם של/.test(t)) assert.ok(a !== 1 && v === bb - 4 * c);
      if (/^כאן \[\[a/.test(t)) assert.deepEqual(pieces(t).map((p) => Number(p.slice(4))), [a, b, c]);
    }
  }
  const opp = share(cs, (it) => it.count === (it.a * it.c < 0 ? 2 : 0)), cneg = share(cs, (it) => it.count === (it.c < 0 ? 2 : 0));
  console.log(`  qs-4-1-b step 2: blind 37.5%, "a, c opposite signs → two, else none" ${pct(opp)}, "c < 0 → two, else none" ${pct(cneg)}`);
  assert.ok(opp < 0.55 && cneg < 0.55);
});
