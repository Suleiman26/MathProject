// qtypes qs-2-1-b "פתרון שאבד": node --test src/topics/quadratic-solver/types/lost-root.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, OPTS1, why1, wrong1, ask2, check2, msg2, solved2, lesson } from './lost-root.js';
import { deal, okText, fx, pieces, nums, scan, share, near, noRepeat, keysUnique, fixedDealt, srt, sidesOf, pct } from './qs-testkit.mjs';

const cs = deal(makeDeck, 51, 4000);
const SUB = /^עם \[\[x = /;
test('the verdict from the SHOWN lines; every line but the slip follows; bag; fixed card; texts', () => {
  for (const it of cs) {
    const L = it.lines, eq = L[0].m, rs = scan(eq), lastLine = L[L.length - 1];
    const wrote = pieces(lastLine.t || `[[${lastLine.m}]]`).map((p) => Number(p.slice(4)));
    assert.equal(eq, it.eq); assert.deepEqual(rs, srt(it.roots), eq); assert.deepEqual(wrote, it.wrote);
    const verdict = wrote.some((x) => !rs.includes(x)) ? 'WRONG' : wrote.length < rs.length ? 'LOST' : 'FULL';
    assert.equal(verdict, it.right, eq); assert.equal(OPTS1.filter((o) => o.key === verdict).length, 1);
    if (it.right !== 'LOST') for (const l of L.slice(1, -1)) if (l.m) assert.deepEqual(scan(l.m), rs, `${eq} → ${l.m}`);
    const div = L.find((l) => l.t && /חילק/.test(l.t)); assert.equal(it.right === 'LOST', !!div && /x/.test(pieces(div.t)[0]));
    for (const l of L) okText(l.t || `[[${l.m}]]`);
    for (const t of [why1(it), lesson(it), ...OPTS1.filter((o) => o.key !== it.right).map((o) => wrong1(it, o.key))]) {
      okText(t, true); if (SUB.test(t)) { const [a, b] = sidesOf(eq), n = nums(t); assert.deepEqual(n, [n[0], a(n[0]) + 0, b(n[0]) + 0], t); }
    }
    if (it.right !== 'FULL') {
      assert.ok(rs.includes(it.miss) && !wrote.includes(it.miss)); okText(ask2(it)); okText(solved2(it)); assert.ok(check2(it, [String(it.miss)]).ok[0]);
      const said = [why1(it), ...OPTS1.map((o) => (o.key === it.right ? '' : wrong1(it, o.key)))].join(' ');
      assert.ok(!pieces(said).includes(`x = ${it.miss}`), `step 2 printed in step 1: ${said}`);
      for (const v of [-9, -5, -1, 0, 1, 4, 7, 9, 12, 2.5, 5000, ...wrote]) {
        if (v === it.miss) continue; const t = msg2(it, v); okText(t, true);
        if (SUB.test(t)) { const [a, b] = sidesOf(eq), n = nums(t); assert.equal(n[0], v); assert.equal(n[1], a(v) + 0); assert.equal(n[2], b(v) + 0); assert.notEqual(n[1], n[2]); }
        if (/כבר כתב/.test(t)) assert.ok(wrote.includes(v) && rs.includes(v)); if (/השגוי/.test(t)) assert.ok(wrote.includes(v) && !rs.includes(v));
      }
    }
    if (it.right === 'LOST') { const [e] = pieces(lesson(it)); assert.equal(fx(e)(it.miss), 0); }
  }
  near(share(cs, (c) => c.right === 'FULL'), 4 / 12); near(share(cs, (c) => c.right === 'LOST'), 4 / 12); near(share(cs, (c) => c.right === 'WRONG'), 4 / 12);
  noRepeat(cs); keysUnique(cs); fixedDealt(makeDeck, (c) => c.eq === 'x^2 = 5x');
});
test('shortcut rates', () => {
  const best = (f) => { const g = {}; for (const c of cs) { const k = f(c); (g[k] ||= {})[c.right] = (g[k][c.right] || 0) + 1; } return Object.values(g).reduce((s, o) => s + Math.max(...Object.values(o)), 0) / cs.length; };
  const one = best((c) => c.wrote.length), neg = best((c) => c.wrote.some((x) => x < 0)), two = cs.filter((c) => c.right !== 'FULL');
  const nodiv = share(cs.filter((c) => c.right !== 'LOST'), (c) => c.right === 'FULL');
  const lazy = share(cs, (c) => c.right === (c.right === 'LOST' ? 'LOST' : 'FULL')), sign = share(cs.filter((c) => c.right === 'WRONG'), (c) => c.miss === -c.bad);
  console.log(`  qs-2-1-b: blind ${pct(share(cs, (c) => c.right === 'FULL'))}, by the number of his solutions ${pct(one)}, by a negative number ${pct(neg)}, "not divided by x → right" ${pct(nodiv)} of those cards; step 2 typing 0 ${pct(share(two, (c) => c.miss === 0))}, "the other sign" ${pct(sign)} of the WRONG cards; "divided by x → missing, else right" ${pct(lazy)}`);
  assert.ok(one < 0.54 && neg < 0.55); near(nodiv, 1 / 2); near(lazy, 2 / 3); near(sign, 3 / 4);
});
