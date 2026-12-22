// qtypes pp-10-1-f "כמה זמן?": node --test src/topics/parabola-practice/types/how-long.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec1, check1, check2, solved2, STORY, PAIRS, TEXT } from './how-long.js';
import { cfgOf, blank, missing, has } from '../../../components/line/line-core.js';
import { fn, cards, uniq, share, near, pct, fresh, said, lint, nums } from '../../../components/line/nl2-testkit.mjs';

const all = cards(makeDeck, 11, 4000), list = uniq(all);
const drawings = (T) => { const out = []; for (let a = 0; a <= T; a++) for (let b = a; b <= T; b++) { if (b !== a && b - a < 2) continue; const vs = a === b ? [a] : [a, b]; for (let m = 1; m < 2 ** (vs.length + 1); m++) out.push({ ends: vs.map((v) => ({ v, full: true })), on: Array.from({ length: vs.length + 1 }, (_, i) => !!(m & (1 << i))), btn: null }); } return out; };
const time = (msg) => { if (/^בהתחלה/.test(msg)) return 0; if (/^אחרי (שעה|שנייה) אחת/.test(msg)) return 1; return Number(nums(msg)[0]); };
const val = (msg) => { if (/הוא מטר אחד/.test(msg)) return 1; return Number(/(?:הגובה הוא|הטמפרטורה היא) \[\[(-?[\d.]+)°?\]\]/.exec(msg)[1]); };
test('the coloured time is where the formula is below 0', () => {
  for (const it of list) {
    const f = fn(it.text), T = STORY[it.story].T, p = spec1(it), c = cfgOf(p); lint(`[[${it.text.slice(4)}]]`); lint(p.ask); lint(p.solved); lint(STORY[it.story].head); lint(STORY[it.story].q);
    let below = 0; for (let i = 0; i < T * 50; i++) { const x = (i + 0.5) / 50; if (f(x) < 0) below += 1 / 50; assert.equal(has(it.truth, x), f(x) < 0, `${it.text} ${x}`); }
    assert.ok(Math.abs(below - it.long) < 0.03); assert.ok(p.shut && it.p >= 1 && it.q <= T - 1); assert.equal(missing(it.truth, c, p), null); assert.ok(missing(blank(), c, p));
    if (it.out) assert.notEqual(it.long, T - it.long); for (let x = 0; x <= T; x++) assert.ok(Math.abs(f(x)) <= 45);
  }
});
test('step 1: every drawing: one right, every message true', () => {
  const book = { 10: drawings(10), 12: drawings(12) };
  for (const it of list) {
    const f = fn(it.text), T = STORY[it.story].T; let right = 0;
    for (const d of book[T]) {
      const g = check1(it, d); if (g.ok) { right++; for (let x = 0; x <= T; x += 0.25) if (f(x)) assert.equal(has(d, x), f(x) < 0); continue; }
      said(g.msg); const x = time(g.msg); assert.equal(val(g.msg), f(x), g.msg); assert.equal(g.mark.x, x); assert.equal(/מטר/.test(g.msg), it.story === 'BIRD');
      if (/, לא \[\[0\]\]$/.test(g.msg)) assert.ok(f(x) !== 0 && d.ends.some((e) => e.v === x), g.msg);
      else { const col = !/לא צבוע/.test(g.msg); assert.equal(col, has(d, x)); assert.equal(col, f(x) >= 0, g.msg); }
    }
    assert.equal(right, 1, it.text);
  }
});
test('step 2: every number', () => {
  for (const it of list) {
    lint(solved2(it));
    for (let v = -2; v <= 14; v += 0.5) {
      const g = check2(it, [String(v)]), m = (g.msgs || []).join(' '); assert.equal(!!(g.ok && g.ok[0]), v === it.long, `${it.text} ${v}`); if (v === it.long) continue;
      said(m); const other = STORY[it.story].T - it.long;
      if (/מעל/.test(m) && /^זה הזמן/.test(m)) assert.equal(v, other);
      if (/חלק אחד/.test(m)) assert.ok(it.out && (v === it.p || v === 12 - it.q));
      if (/רגע/.test(m)) assert.ok(v === it.p || v === it.q);
    }
  }
});
test('shares and shortcuts', () => {
  near(share(all, (it) => it.out), 3 / 7, 0.02, 'OUT'); near(share(all, (it) => it.kind === 'BIRD'), 1 / 7, 0.02, 'BIRD'); fresh(all); assert.equal(all[0].text, 'y = x^2 - 6x + 5');
  const dist = share(all, (it) => it.long === it.q - it.p); console.log(`  pp-10-1-f: ${list.length} cards ${JSON.stringify(Object.fromEntries(Object.entries(PAIRS).map(([k, v]) => [k, v.length])))}; "always the distance between the zeros" ${pct(dist)}`); assert.ok(dist < 0.6);
  const story = share(all, (it) => it.out === (it.story === 'LAB')); console.log(`  pp-10-1-f: by the story alone ${pct(story)}`); assert.ok(story < 0.6); lint(TEXT.lesson.IN); lint(TEXT.lesson.OUT);
});
