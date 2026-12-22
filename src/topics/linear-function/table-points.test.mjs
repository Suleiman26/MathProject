/* qtypes lf-2-1-a: node --test src/topics/linear-function/table-points.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, FIXED, TEXT, step1, step2, step3 } from './table-points.js';
import { checkGraph } from '../../components/graph/graph-testkit.mjs';
import { tidy, xy } from '../../components/graph/graph-core.js';
import { seeded, good, deckOk, pct } from './lf3-testkit.mjs';

/* the table the student sees */
const table = (it) => [it.pts.map((p) => p[0]), it.pts.map((p) => p[1])];
const straight = (l) => { const [a, b, c] = [...l].sort((p, q) => p[0] - q[0]); return (b[1] - a[1]) * (c[0] - b[0]) === (c[1] - b[1]) * (b[0] - a[0]); };
const nums = (m) => [...m.matchAll(/\[\[(-?\d+)\]\]/g)].map((k) => Number(k[1]));
/** "עולה ב-[[2]]" / "ירד ב-[[1]]" / "לא השתנה" → 2 / -1 / 0, in the order they are said */
const moves = (m) => [...m.matchAll(/(עולה|עלה|יורד|ירד) ב-\[\[(\d+)\]\]|לא (?:השתנה|משתנה)/g)].map((k) => (k[1] ? (/^ע/.test(k[1]) ? 1 : -1) * Number(k[2]) : 0));

test('step 1: exactly the three columns; messages true', () => {
  const out = checkGraph({
    makeDeck: () => deck(seeded(21)),
    spec: (it) => {
      const [xs, ys] = table(it), col = (p) => xs.some((x, i) => x === p[0] && ys[i] === p[1]);
      return {
        p: step1(it), right: (l) => l.length === 3 && l.every(col) && new Set(l.map(String)).size === 3,
        truth: (m, p) => (/החליפו/.test(m) ? xs.some((x, i) => x === p[1] && ys[i] === p[0]) && m.includes(xy(p)) : /הוא לא/.test(m) ? ys[xs.indexOf(p[0])] !== p[1] && xs.includes(p[0]) && m.includes(`[[x = ${p[0]}]]`) && nums(m)[0] === p[1] : !xs.includes(p[0]) && m.includes(`[[x = ${p[0]}]]`)),
        says: [],
      };
    },
  });
  console.log('lf-2-1-a step 1', JSON.stringify(out)); assert.ok(out.cards > 900);
});
test('step 3: the point that completes a straight line; messages true and never the answer', () => {
  const out = checkGraph({
    makeDeck: () => deck(seeded(22)),
    spec: (it) => {
      const p = step3(it), x = Number(/x = (-?\d+)/.exec(p.ask)[1]), rest = it.kind === 'line' ? it.pts : it.pts.filter((q) => q[0] !== x);
      const right = ([q]) => q[0] === x && straight([...rest.slice(0, 2), q]);
      return {
        p, right, says: [xy(it.goal)],
        truth: (m, q) => {
          if (!/נקודה שבדקתם/.test(m) || /סימנתם|שלכם/.test(m) || !p.clearNote) return false;   // still true after the point has moved
          if (q[0] !== x) return m.includes(`[[x = ${q[0]}]]`) && m.includes(`[[x = ${x}]]`);
          const all = [...rest, q].sort((a, b) => a[0] - b[0]), d = all.slice(1).map((v, i) => v[1] - all[i][1]), got = moves(m);
          return got.length === 2 && (it.kind === 'line' ? got[0] === d[0] && got[0] === d[1] && got[1] === d[2] : got[0] === d[0] && got[1] === d[1]);
        },
      };
    },
  });
  console.log('lf-2-1-a step 3', JSON.stringify(out)); assert.ok(out.bestConstant < 12);
});
test('step 2: right from the table; no shortcut; the odd point is anywhere', () => {
  const N = 6000, d = deck(seeded(23)), off = {}, rule = { grows: 0, sameAbs: 0, both: 0 }; let yes = 0;
  for (let t = 0; t < N; t++) {
    const it = d(), s = step2(it), line = straight(it.pts); if (line) yes++;
    assert.equal(s.right, line ? 'line' : 'off'); assert.equal(new Set(it.pts.map(String)).size, 3);
    const m = moves(s.why), ys = it.pts.map((p) => p[1]); assert.equal(m[0], ys[1] - ys[0]); assert.equal(m[m.length - 1], ys[2] - ys[1]);
    if (!line) off[it.off] = (off[it.off] || 0) + 1;
    const mono = (ys[1] - ys[0]) * (ys[2] - ys[1]) > 0; if (mono === line) rule.grows++; if ((Math.abs(ys[1] - ys[0]) === Math.abs(ys[2] - ys[1])) === line) rule.sameAbs++;
    if (tidy(it.win, step3(it).given) === line) rule.both++;
    good(s.ask, s.why, s.wrong, step1(it).ask, step3(it).ask, step3(it).solved);
  }
  console.log('lf-2-1-a yes %', pct(yes, N).toFixed(1), 'odd point', JSON.stringify(off), '"goes one way = line" right %', pct(rule.grows, N).toFixed(1), '"same size of step"', pct(rule.sameAbs, N).toFixed(1));
  assert.ok(Math.abs(yes / N - 0.5) < 0.02); assert.ok(Object.values(off).every((v) => v / (N - yes) > 0.2));
  good(Object.values(TEXT).flatMap((v) => (typeof v === 'string' ? v : Object.values(v)))); deckOk(deck, FIXED, seeded);
});
