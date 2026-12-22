// qtypes cir-3-1-f "איפה הגלגל נוחת?": node --test src/topics/circle/types/wheel-lands.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, head, spec1, spec2, right, solved1, solved2, TEXT, MIN, MAX } from './wheel-lands.js';
import { points, blank, missing, cfgOf } from '../../../components/line/line-core.js';
import { cards, uniq, share, near, pct, fresh, said, lint, nums } from '../../../components/line/nl2-testkit.mjs';

const all = cards(makeDeck, 3, 4000), list = uniq(all), places = (g) => { const o = []; for (let v = MIN; v <= MAX; v += 0.5) if (right(g, v)) o.push(v); return o; };
/** the circumference from the sentence itself */
const around = (it) => { const t = head(it), n = Number(nums(t)[0]); return /קוטר/.test(t) ? 3.14 * n : 6.28 * n; };
test('the right places are those of the sentence', () => {
  for (const it of list) {
    lint(head(it)); lint(solved1(it)); lint(solved2(it)); const c = around(it), turn = { HALF: c / 2, TWO: 2 * c, TWICE: 2 * c }[it.kind];
    assert.ok(Math.abs(it.one.at - c) < 1e-9 && Math.abs(it.two.at - turn) < 1e-9);
    assert.equal(places(it.one).length, 2, `${it.sig} ${places(it.one)}`); assert.equal(places(it.two).length, it.kind === 'HALF' ? 2 : 4);
    if (it.kind !== 'HALF') for (const v of places(it.one)) assert.ok(right(it.two, 2 * v), `${it.sig}: twice ${v}`);
    for (const g of [it.one, it.two]) assert.ok(g.at + g.near <= MAX && right(g, Math.round(g.at * 2) / 2));
    for (const [s, at] of [[solved1(it), c], [solved2(it), turn]]) { const q = nums(s).find((t) => t.includes('=')), [l, r] = q.split(' = '); assert.ok(Math.abs(new Function(`return ${l.replace(':', '/')}`)() - Number(r)) < 1e-9 && Math.abs(Number(r) - at) < 1e-9, s); }
  }
});
test('every place of the flag: true messages', () => {
  const seen = new Set();
  for (const it of list) [spec1(it), spec2(it)].forEach((p, k) => {
    const g = k ? it.two : it.one, c = cfgOf(p); lint(p.ask); assert.equal(missing(blank(), c, p), TEXT.note); assert.equal(p.check(p.answer).ok, true);
    for (let v = MIN; v <= MAX; v += 0.5) {
      const r = p.check(points(v)); assert.equal(!!r.ok, right(g, v)); if (r.ok) continue; const m = said(r.msg); seen.add(m);
      if (/עוד לא|רק סיבוב אחד|רק בערך חצי/.test(m)) assert.ok(v < g.at, m); if (/כבר סיים/.test(m)) assert.ok(v > g.at, m);
      if (/רק בערך חצי/.test(m)) assert.notEqual(it.kind, 'HALF'); if (/הוא הקוטר/.test(m)) assert.equal(v, 2 * it.r); if (/הוא הרדיוס/.test(m)) assert.equal(v, it.r); if (/שלושה קטרים/.test(m)) assert.equal(v, 6 * it.r);
      if (/לשטח/.test(m)) assert.ok(Math.abs(v - 3.14 * it.r ** 2) < 0.5); if (/כבר עשה סיבוב שלם/.test(m)) assert.ok(Math.abs(v - it.one.at) < 0.5);
      if (/יותר מחצי/.test(m)) assert.ok(v > it.two.at);
    }
  });
  console.log(`  cir-3-1-f: ${list.length} cards, ${seen.size} messages`);
});
test('shares and shortcuts', () => {
  ['HALF', 'TWO', 'TWICE'].forEach((k, i) => near(share(all, (it) => it.kind === k), [0.5, 0.25, 0.25][i], 0.02, k)); fresh(all); assert.equal(all[0].sig, 'HALF|1|false');
  const same = Math.max(...Array.from({ length: 41 }, (_, i) => share(all, (it) => right(it.one, i / 2)))), three = share(all, (it) => right(it.one, 6 * it.r));
  console.log(`  cir-3-1-f: always the same place ${pct(same)}; exactly three diameters ${pct(three)} (that is the maths)`); assert.ok(same < 0.5); lint(TEXT.lesson);
});
