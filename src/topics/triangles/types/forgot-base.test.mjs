// node --test src/topics/triangles/types/forgot-base.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { lintW, chainOk, lineLen } from '../../equations-advanced/more-testkit.mjs';
import { layout, honestyIssues, angleDeg, snugH } from '../../../components/geo/geo-core.js';
import { makeDeck, TEXT } from './forgot-base.js';

const cards = []; { const d = makeDeck(seeded(3)); for (let i = 0; i < 3000; i++) cards.push(d()); }
/* a line "∢A + 50° = 180°" (or a chain with two "=") → rows [a, b, c, k] : a∢A + b∢B + c∢C = k */
function rows(line) {
  const side = (t) => { const o = [0, 0, 0, 0]; for (const m of t.replace(/\s/g, '').matchAll(/([+-]?)(∢[ABC]|\d+°)/g)) { const s = m[1] === '-' ? -1 : 1; if (m[2][0] === '∢') o['ABC'.indexOf(m[2][1])] += s; else o[3] -= s * parseInt(m[2], 10); } return o; };
  const p = line.split('=').map(side);
  return p.slice(1).map((q, i) => p[i].map((v, k) => v - q[k])).map((v) => [v[0], v[1], v[2], v[3]]);
}
const rank = (M) => { const A = M.map((x) => [...x]); let k = 0; for (let c = 0; c < 4 && k < A.length; c++) { const p = A.findIndex((x, i) => i >= k && Math.abs(x[c]) > 1e-9); if (p < 0) continue; [A[k], A[p]] = [A[p], A[k]]; for (let i = 0; i < A.length; i++) if (i !== k) { const f = A[i][c] / A[k][c]; A[i] = A[i].map((v, j) => v - f * A[k][j]); } k++; } return k; };
const implied = (from, line) => rank([...from, ...rows(line)]) === rank(from);

test('exactly one wrong line; the later ones follow from the one before; the answer is what is drawn', () => {
  for (const c of cards) {
    const [, k, g] = c.text.match(/(∢[AB]) = (\d+)°/);
    const given = [...rows(`${k} = ${g}°`), ...rows('∢B = ∢C')], truth = [...given, ...rows('∢A + ∢B + ∢C = 180°')];
    assert.equal(chainOk(c.lines, (i) => implied(i < c.bad ? truth : [...given, ...rows(c.lines[i - 1])], c.lines[i]), c.bad), true, c.lines.join(' / '));
    const P = c.fig.points, A = angleDeg(P.B, P.A, P.C), B = angleDeg(P.A, P.B, P.C);
    assert.ok(Math.abs((k === '∢A' ? A : B) - g) < 1e-6);
    assert.ok(Math.abs((k === '∢A' ? B : A) - c.answer) < 1e-6);
    assert.equal(Number(c.lines.at(-1).match(/= (\d+)°$/)[1]), c.said); assert.notEqual(c.said, c.answer);
    assert.equal(c.lines.length, 4);
    for (const l of c.lines) assert.ok(lineLen(l) <= 24, l);
  }
});
test('messages and texts: clean, true, never the right number', () => {
  for (const c of cards) {
    for (const t of [c.text, c.why, c.solved, TEXT.lesson]) assert.deepEqual(lintW(t), [], t);
    for (const v of [c.said, c.base, c.apex, 2 * c.base, 90, 0, 180, 200, 41.5, c.answer + 1, c.answer - 1]) {
      const res = c.check([String(v)]);
      if (v === c.answer) { assert.deepEqual(res.ok, [true]); continue; }
      const t = res.msgs[0];
      assert.deepEqual(lintW(t), [], t);
      if (v !== c.answer) assert.ok(!new RegExp(`(^|\\D)${c.answer}°`).test(t), `${t} gives ${c.answer}`);
      const m = t.match(/עם \[\[([\d.]+)°\]\] .*יוצא \[\[([\d.]+)°\]\]/);
      if (m) { assert.ok(Math.abs((c.dir === 'apex' ? +m[1] + 2 * c.base : 2 * m[1] + c.apex) - m[2]) < 0.01); assert.notEqual(Number(m[2]), 180); }
    }
    assert.equal(c.check(['']).empty, true);
  }
});
test('the drawing and the deck', () => {
  for (const c of new Map(cards.map((x) => [x.base, x])).values()) { assert.deepEqual(honestyIssues(c.fig), []); assert.deepEqual(layout(c.fig, { H: snugH(c.fig) }).errors, []); }
  const share = [0, 0, 0]; cards.forEach((c, i) => { share[c.bad - 1] += 1 / 3000; if (i) assert.notEqual(c.sig, cards[i - 1].sig); });
  for (const s of share) assert.ok(Math.abs(s - 1 / 3) < 0.01);
});
