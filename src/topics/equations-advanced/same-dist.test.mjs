// qtypes ea-6-4-f "אותו מרחק": node --test src/topics/equations-advanced/same-dist.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec1, check1, check2, solved2, step3, wrong3, rows2, TEXT, PAIRS } from './same-dist.js';
import { points, blank, missing, cfgOf } from '../../components/line/line-core.js';
import { fn, cards, uniq, share, near, pct, fresh, said, lint, nums } from '../../components/line/nl2-testkit.mjs';

const all = cards(makeDeck, 5, 4000), list = uniq(all), side = (t) => { const [l, r] = t.split(' = '); return { f: fn(l), r: Number(r) }; };
const roots = (t) => { const { f, r } = side(t), out = []; for (let x = -20; x <= 20; x += 0.5) if (f(x) === r) out.push(x); return out; };
/** "במקום x …": the numbers of a substitution message, checked against the equation */
test('step 1: the solutions are those of the equation the student reads; every pair of points', () => {
  for (const it of list) {
    assert.deepEqual(roots(it.text), it.roots); lint(`[[${it.text}]]`); const p = spec1(it), c = cfgOf(p), { f, r } = side(it.text); assert.ok(missing(points(1), c, p) && missing(blank(), c, p)); lint(p.solved);
    for (let a = -8; a <= 8; a++) for (let b = a + 2; b <= 8; b++) {
      const g = check1(it, points(a, b)); assert.equal(!!g.ok, a === it.roots[0] && b === it.roots[1]); if (g.ok) continue;
      said(g.msg); const x = g.mark.x; assert.ok((x === a || x === b) && f(x) !== r); assert.ok(g.msg.includes(String(f(x))) && g.msg.includes(String(x)), `${it.text}: ${g.msg}`);
    }
  }
});
test('step 2: the middle and the distance', () => {
  assert.equal(rows2.length, 2);
  for (const it of list) {
    lint(solved2(it));
    for (let m = -9; m <= 9; m++) for (let k = -3; k <= 40; k++) {
      const g = check2(it, [String(m), String(k)]), ok = 2 * m === it.roots[0] + it.roots[1] && 2 * k === it.roots[1] - it.roots[0]; assert.equal(g.ok.every(Boolean), ok); if (ok) continue;
      const t = g.msgs.join(' '); said(t); if (/בין שני הפתרונות, לא/.test(t)) assert.equal(k, it.roots[1] - it.roots[0]); if (/בריבוע/.test(t)) assert.equal(k, ((it.roots[1] - it.roots[0]) / 2) ** 2);
      if (/קרוב יותר/.test(t)) assert.notEqual(Math.abs(m - it.roots[0]), Math.abs(m - it.roots[1]));
    }
  }
});
test('step 3: one equation has the two drawn points as its solutions', () => {
  for (const it of all) {
    const s = step3(it), ts = s.opts.map((o) => nums(o.text)[0]); assert.equal(new Set(ts).size, 4); lint(s.why); assert.notDeepEqual(it.roots, it.roots2);
    s.opts.forEach((o, i) => { lint(o.text); const same = JSON.stringify(roots(ts[i])) === JSON.stringify(it.roots2); assert.equal(same, o.key === s.right); if (o.key !== s.right) { const m = said(wrong3(it, o.key)), { f, r } = side(ts[i]); assert.ok(it.roots2.some((x) => f(x) !== r && m.includes(String(f(x))) && m.includes(String(x))), m); } });
    assert.ok(it.roots2[0] >= -8 && it.roots2[1] <= 8);
  }
});
test('shares and shortcuts', () => {
  near(share(all, (it) => it.minus), 0.6, 0.02, '= 0'); fresh(all); assert.equal(all[0].text, '(x + 1)^2 - 9 = 0'); assert.equal(PAIRS.length, 38);
  const at = [0, 1, 2, 3].map((i) => share(all, (it) => it.opts[i].key === 'o0')); at.forEach((v) => near(v, 0.25, 0.03, 'place'));
  console.log(`  ea-6-4-f: ${list.length} cards; places of the right equation ${at.map(pct).join(' ')}`); lint(TEXT.ask2); lint(TEXT.lesson);
});
