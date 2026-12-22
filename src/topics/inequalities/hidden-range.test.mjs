// qtypes ineq-2-1-e "התחום הנסתר": node --test src/topics/inequalities/hidden-range.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, inside, check1, step2, solved1, TEXT, LINE, START } from './hidden-range.js';
import { cfgOf, has, tapAt, moveEnd } from '../../components/line/line-core.js';
import { cards, uniq, share, near, pct, fresh, said, lint, nums } from '../../components/line/nl2-testkit.mjs';
import { sat } from './iq-testkit.mjs';

const all = cards(makeDeck, 9, 4000), list = uniq(all), halves = Array.from({ length: 25 }, (_, i) => -6 + i / 2);
test('inside / outside is the hidden range; the line gives every half', () => {
  const c = cfgOf(LINE); for (const x of halves) assert.equal(tapAt(START, x, c).val.ends[0].v, x); assert.equal(moveEnd(START, 0, 0.5, c).ends[0].v, 0.5);
  for (const it of list) for (const x of halves) { assert.equal(inside(it, x), sat(`[[${it.text}]]`)(x)); assert.equal(has(it.truth, x), inside(it, x)); }
});
test('step 1: every number', () => {
  for (const it of list) {
    lint(solved1(it));
    for (let v = -8; v <= 8; v += 0.5) {
      const g = check1(it, [String(v)]); assert.equal(g.ok[0], v === it.n); if (v === it.n) continue; const m = said(g.msgs.join(' '));
      const q = nums(m).map(Number); if (q.length === 3) { assert.deepEqual(q, [v - 0.5, v + 0.5, v]); assert.ok(q.slice(0, 2).every((x) => Math.abs(x) <= 6 && inside(it, x) === m.includes(TEXT.inn))); } else assert.ok(!Number.isInteger(v) || Math.abs(v) >= 6, m);
    }
  }
});
test('step 2: one range of four, one number refutes each other one', () => {
  for (const it of list) {
    const s = step2(it); lint(s.why); assert.equal(s.opts.length, 4);
    for (const o of s.opts) {
      const t = nums(o.text)[0], same = halves.every((x) => sat(`[[${t}]]`)(x) === inside(it, x)); assert.equal(same, o.key === s.right); if (same) continue;
      const m = said(s.wrong(o.key)), [x, ex] = nums(m); assert.equal(ex, t); assert.equal(inside(it, Number(x)), m.includes(TEXT.inn)); assert.equal(sat(`[[${t}]]`)(Number(x)), !/לא מקיים/.test(m)); assert.notEqual(sat(`[[${t}]]`)(Number(x)), inside(it, Number(x)));
      assert.ok(!m.includes(`[[${it.text}]]`));
    }
  }
});
test('shares and shortcuts', () => {
  const rel = {}; all.forEach((it) => { rel[it.rel] = (rel[it.rel] || 0) + 1; }); Object.values(rel).forEach((v) => near(v / all.length, 0.25, 0.02, 'sign')); fresh(all); assert.equal(all[0].text, '3 <= x');
  const top = Math.max(...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => share(all, (it) => it.n === n))); console.log(`  ineq-2-1-e: ${list.length} cards; one end always ${pct(top)}; the sign blind 25%`); assert.ok(list.length === 36 && top < 0.2);
  assert.equal(TEXT.count(1), 'בדקתם מספר אחד'); assert.equal(TEXT.count(5), 'בדקתם 5 מספרים');
});
