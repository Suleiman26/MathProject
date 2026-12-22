/* qtypes lf-6-3-d: node --test src/topics/linear-function/two-conditions.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, FIXED, TEXT, conds, step1, check2, msg2, solved2, intro3, check3, msg3, solved3 } from './two-conditions.js';
import { checkLine } from '../../components/graph/graph-testkit.mjs';
import { lineAt } from '../../components/graph/graph-core.js';
import { seeded, good, deckOk, pct, lineFromText, eq } from './lf3-testkit.mjs';

const val = (s) => { const k = /^(-?)\{(\d+)\|(\d+)\}$/.exec(s); return k ? ((k[1] ? -1 : 1) * k[2]) / k[3] : Number(s); };
/** the two conditions as the student reads them → [a test of a line, …] */
const read = (it) => conds(it).map((c) => {
  const p = /\((-?\d+), (-?\d+)\)/.exec(c); if (p) return (l) => l.dx !== 0 && eqAt(l, Number(p[1]), Number(p[2]));
  const k = /\[\[([xy]) = (-?\d+)\]\]/.exec(c); return k[1] === 'y' ? (l) => l.dx !== 0 && eqAt(l, 0, Number(k[2])) : (l) => l.dy !== 0 && (l.dx ? eqAt(l, Number(k[2]), 0) : l.x === Number(k[2]));
});
const eqAt = (l, x, y) => { const [n, d] = lineAt(l, x); return n === y * d; };
const h = (l, x) => { const [n, d] = lineAt(l, x); return n / d; };
const cutX = (l) => (l.dx ? -l.b / l.m : l.x);

test('step 1: any two points of the line; the first broken condition, true for the student\'s line', () => {
  const kinds = {};
  const out = checkLine({
    makeDeck: () => deck(seeded(31)),
    spec: (it) => {
      const [c1, c2] = read(it); kinds[it.kind] = (kinds[it.kind] || 0) + 1;
      return {
        p: step1(it), right: (l) => c1(l) && c2(l),
        truth: (m, l) => {
          if (/אנכי/.test(m)) return !l.dx && l.x !== 0; if (/אופקי/.test(m)) return !l.dy && l.b !== 0;
          if (/ציר ה-\[\[y\]\] עצמו/.test(m)) return !l.dx && l.x === 0; if (/ציר ה-\[\[x\]\] עצמו/.test(m)) return !l.dy && l.b === 0;
          const first = /עובר דרך|אבל/.test(m); if (first !== c1(l)) return false;       // says "the first is fine" only when it is
          const at = /בגובה \[\[(.+?)\]\], ולא/.exec(m); if (at) return Math.abs(val(at[1]) - h(l, it.A[0])) < 1e-9;
          const y = /ציר ה-\[\[y\]\] ב-\[\[y = (.+?)\]\], ולא/.exec(m); if (y) return Math.abs(val(y[1]) - l.b) < 1e-9;
          const x = /ציר ה-\[\[x\]\] ב-\[\[x = (.+?)\]\], ולא/.exec(m); if (x && !first) return Math.abs(val(x[1]) - cutX(l)) < 1e-9;
          return / לא (בגובה|חותך)/.test(m);
        },
      };
    },
  });
  console.log('lf-6-3-d step 1', JSON.stringify(out), JSON.stringify(kinds)); assert.ok(out.cards > 120); assert.ok(out.bestLine < 6);
});
test('steps 2 and 3: from the text; traps said true; no shortcut', () => {
  const N = 5000, d = deck(seeded(32)), ms = {}, ys = {}, hit = { one: 0, bAsM: 0, X: 0 };
  for (let t = 0; t < N; t++) {
    const it = d(), eqn = lineFromText(it.line.replace(/(-?)\{(\d+)\|(\d+)\}x/, (_, s, a, b) => `${s}${a / b}x`)), X = Number(/x = (-?\d+)/.exec(intro3(it))[1]);
    eq(eqn.m, it.m); eq(eqn.b, it.b); eq(it.Y, eqn.m * X + eqn.b); assert.ok(Number.isInteger(it.Y));
    assert.ok(check2(it, [String(it.dy / it.dx)]).ok[0]); assert.ok(check2(it, [`${it.dy}/${it.dx}`]).ok[0]); assert.ok(check3(it, [String(it.Y)]).ok[0]);
    ms[it.ms] = (ms[it.ms] || 0) + 1; ys[it.Y] = (ys[it.Y] || 0) + 1;
    if (it.m === 1) hit.one++; if (it.b === it.m) hit.bAsM++; if (it.Y === X) hit.X++;
    for (const v of [it.dx / it.dy, -it.m, it.dy, 0, 7, it.b]) if (Math.abs(v - it.m) > 1e-9) good(msg2(it, v));
    for (const v of [it.Y - it.b, it.Y - 2 * it.b, X]) if (v !== it.Y) good(msg3(it, v));
    good(conds(it), intro3(it), solved2(it), step1(it).solved);
const [, mid, end] = /^\[\[y = (.*) = (-?\d+)\]\]$/.exec(solved3(it)); assert.ok(!/(^|[^\d.])1 ·/.test(mid), mid); assert.equal(Number(end), it.Y);
    eq(Function(`return ${mid.replace(/\{(\d+)\|(\d+)\}/, '($1/$2)').replace('·', '*').replace(/^-\(-/, '-1*(-')}`)(), it.Y); good(`[[y = ${mid}]]`);
  }
  console.log('lf-6-3-d slopes %', JSON.stringify(Object.fromEntries(Object.entries(ms).map(([k, v]) => [k, +pct(v, N).toFixed(1)]))), 'best y %', pct(Math.max(...Object.values(ys)), N).toFixed(1), JSON.stringify(hit));
  assert.ok(Math.max(...Object.values(ms)) / N < 0.25); assert.ok(Math.max(...Object.values(ys)) / N < 0.08);
  good(Object.values(TEXT)); deckOk(deck, FIXED, seeded);
});
