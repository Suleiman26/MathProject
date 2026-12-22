// qtypes ineq-3-1-e "בונים מערכת": node --test src/topics/inequalities/build-system.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec1, spec2, lesson, TEXT } from './build-system.js';
import { gradeLanes, LANES_TEXT } from '../../components/line/lanes-core.js';
import { blank, ray, has } from '../../components/line/line-core.js';
import { cards, uniq, share, near, pct, fresh, said, lint, nums } from '../../components/line/nl2-testkit.mjs';
import { sat } from './iq-testkit.mjs';

const all = cards(makeDeck, 13, 3000), list = uniq(all), rows = [], MARKS = Array.from({ length: 49 }, (_, i) => -6 + i / 4);
for (let v = -5; v <= 5; v++) for (const left of [true, false]) for (const full of [true, false]) rows.push(ray(v, left, full));
const sets = rows.map((r) => MARKS.map((x) => has(r, x)));
test('every pair of rows: passes exactly when the common part is the goal, every message is true', () => {
  const none = {}; let cost = 0;
  list.forEach((it, n) => [spec1(it), spec2(it)].forEach((p, k) => {
    const goal = k === 0 ? sat(`[[${it.goal}]]`) : it.kind === 'ONE' ? (x) => x === Number(nums(p.ask)[0]) : () => false, want = MARKS.map(goal); let right = 0;
    lint(p.ask); lint(p.solved); assert.ok(gradeLanes(p, p.answer).ok, `${it.sig} ${k}`);
    for (let i = 0; i < rows.length; i++) for (let j = 0; j < rows.length; j++) {
      if (n > 40 && (i * 44 + j + n) % 29) continue; cost++;
      const g = gradeLanes(p, [rows[i], rows[j]]), ok = want.every((w, m) => w === (sets[i][m] && sets[j][m])); assert.equal(!!g.ok, ok, `${it.sig} ${k} ${i} ${j}`); if (ok) { right++; continue; }
      const m = said(g.msg), x = Number(nums(m)[0]); assert.equal(g.mark.x, x); const A = has(rows[i], x), B = has(rows[j], x);
      if (/צבוע בשתי השורות(,|$)/.test(m) && !/צריך/.test(m)) { assert.ok(A && B && !goal(x), m); continue; }
      assert.ok(goal(x) && !(A && B), m); const row = Number(/בשורה \[\[(\d)\]\]/.exec(m)[1]) - 1; assert.ok(![A, B][row], m); if (/ריק$/.test(m)) { const e = [rows[i], rows[j]][row].ends[0]; assert.ok(e.v === x && !e.full, m); }
    }
    if (n <= 40) { if (k === 1 && it.kind === 'NONE') none[right] = 1; else assert.equal(right, 2, 'either row may hold either range'); }
  }));
  console.log(`  ineq-3-1-e: ${list.length} cards, ${cost} drawings; "no solution" has ${Object.keys(none)} right drawings`);
});
test('not finished = a yellow note; step 1 never answers step 2', () => {
  for (const it of list) { const p = spec1(it), a = p.answer; for (const r of [[blank(), blank()], [a[0], blank()], [{ ...a[0], on: [false, false] }, a[1]], [{ ...a[0], ends: [{ v: 1, full: null }] }, a[1]]]) assert.equal(gradeLanes(p, r).note, LANES_TEXT.note); assert.ok(!gradeLanes(spec2(it), a).ok); lint(lesson(it)); }
});
test('shares and shortcuts', () => {
  near(share(all, (it) => it.kind === 'ONE'), 0.5, 0.02, 'ONE'); fresh(all); assert.equal(all[0].goal, '-1 < x <= 4'); assert.equal(all[0].one, 3);
  const f = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => share(all, (it) => it.cl === !!a && it.ch === !!b)); console.log(`  ineq-3-1-e: circles of the goal ${f.map(pct).join(' ')}`); f.forEach((v) => near(v, 0.25, 0.03, 'circles')); lint(TEXT.head);
});
