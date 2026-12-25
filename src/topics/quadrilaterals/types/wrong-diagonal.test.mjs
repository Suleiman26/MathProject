// node --test src/topics/quadrilaterals/types/wrong-diagonal.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { chainOk, lineLen, lineShares, lineDeckRules, toJs } from '../../equations-advanced/more-testkit.mjs';
import { layout, honestyIssues } from '../../../components/geo/geo-core.js';
import { diagIssues, diagId } from '../../../components/geo/ctx.js';
import { makeDeck, TEXT, PART, PAIRS, drawing } from './wrong-diagonal.js';
import { textOk, wrongTexts, different, long } from './qd-testkit.mjs';

/* what stands by the two diagonals of the drawing */
const onDiag = (c, veil) => Object.fromEntries(c.fig.sides.filter((s) => /^_/.test(s.a)).map((s) => { const id = diagId(s.a[1], s.a[2]); return [id, veil[id] === 'ask' ? '?' : s.value]; }));
const cards = []; { const d = makeDeck(seeded(43)); for (let i = 0; i < 2400; i++) cards.push(d()); }
const uniq = [...new Map(cards.map((c) => [c.sig + c.lines, c])).values()];
const js = (t) => toJs(t.replace(/d_1/g, 'D').replace(/d_2/g, 'E'));
const both = (line) => line.split(' = ').map((t) => new Function('S', 'D', 'E', `return ${js(t)}`));
/** the diagonal that makes a line true (one letter d_2, first degree) */
const solve = (line) => { const [l, r] = both(line), g = (e) => l(0, 0, e) - r(0, 0, e), k = g(1) - g(0); return -g(0) / k; };

test('exactly one wrong line; the later ones have the same solution as the line before', () => {
  for (const c of uniq) {
    const [S, d] = [...c.text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1])), e = (2 * S) / d;
    assert.equal(c.lines.length, 4);
    const [, F] = both(c.lines[0]), formula = [[3, 4], [10, 6], [7, 8]].every(([x, y]) => F(0, x, y) === (x * y) / 2);
    const put = c.lines[0].replace('S', String(S)).replace('d_1', String(d));
    const next = (i) => (i === 1 ? c.lines[1] === put : Math.abs(solve(c.lines[i]) - solve(c.lines[i - 1])) < 1e-9);
    assert.equal(chainOk(c.lines, (i) => (i ? next(i) : formula), c.bad), true, c.lines.join(' / '));
    const said = solve(c.lines[3]); assert.equal(said, c.said); assert.ok(Number.isInteger(said) && said > 0 && said !== e);
    assert.deepEqual(c.check([String(e)]).ok, [true]); assert.ok(Number.isInteger(e) && Number.isInteger(S));
    for (const l of c.lines) assert.ok(lineLen(l) <= 16, l);
    textOk(c.text, c.why, c.done, TEXT.lesson);
  }
});
test('every pair: an exact kite, both numbers beside their own diagonal, the asked one is a "?"', () => {
  let n = 0;
  for (const [d, e] of PAIRS) {
    const [p, q] = [Math.max(d, e), Math.min(d, e)], x = drawing(p, q); if (!x) continue; n++;
    const L = layout(x.fig, { H: x.h, under: () => [] });
    assert.deepEqual([...honestyIssues(x.fig, { allow: x.fig.allow }), ...L.errors, ...diagIssues(L)], []);
    assert.ok(Math.abs(long(x.fig, 'TB') / long(x.fig, 'RL') - p / q) < 1e-9); assert.ok(Math.abs(long(x.fig, 'TR') - long(x.fig, 'TL')) < 1e-9);
  }
  console.log(`kites drawn ${n} of ${PAIRS.length}; heights ${[...new Set(uniq.map((c) => c.h0))]}`);
  for (const c of uniq) {
    const now = onDiag(c, c.veil(false)), of = c.d > c.e ? ['p', 'q'] : ['q', 'p'];
    assert.equal(now[PART[of[0]]], String(c.d)); assert.equal(now[PART[of[1]]], '?'); assert.equal(onDiag(c, c.veil(true))[PART[of[1]]], String(c.e));
  }
});
test('messages: clean, true, never the answer', () => {
  for (const c of uniq) for (const [, v, t] of wrongTexts((x) => c.check(x), [c.e], [c.said, c.S, 2 * c.S, c.d, c.e / 2, c.e + 1, 0, 2.5], [c.d, c.S, ...[c.said, c.S, 2 * c.S, c.d, c.e / 2, c.e + 1, 2.5].map((v) => (v * c.d) / 2)])) {
    const m = t.match(/d_2 = ([\d.]+)\]\] השטח יוצא \[\[([\d.]+)\]\] ולא \[\[(\d+)\]\]/);
    if (m) { assert.equal(Number(m[1]), v); assert.ok(Math.abs((v * c.d) / 2 - m[2]) < 0.01); assert.equal(Number(m[3]), c.S); assert.notEqual(m[2], m[3]); }
    if (/התוצאה של הפתרון/.test(t)) assert.equal(v, c.said);
    if (/האלכסון הנתון/.test(t)) assert.equal(v, c.d);
  }
});
test('the wrong line stands in every place equally often; blind rates', () => {
  const s = lineShares(cards); for (const x of s) assert.ok(Math.abs(x - 1 / 4) < 0.02, s.join());
  const rate = (f) => (cards.filter((c) => f(c) === c.bad).length / cards.length).toFixed(2);
  const gone = (c) => { const i = c.lines.findIndex((l) => !/\|2\}/.test(l)); return i < 0 ? 4 : i + 1; }, big = (c) => { const m = c.lines.map((l) => Math.max(0, ...(l.replace(/d_\d/g, '').match(/\d+/g) || []).map(Number))); return m.indexOf(Math.max(...m)) + 1; };
  console.log(`cards ${different(cards)} pairs, ${uniq.length} solutions; shares ${s.map((x) => x.toFixed(2))}; longest ${rate((c) => { const l = c.lines.map(lineLen); return l.indexOf(Math.max(...l)) + 1; })}; the line where ":2" disappears ${rate(gone)}; the first line with the biggest number ${rate(big)}`);
  assert.ok(different(cards) >= 50);
  lineDeckRules(makeDeck, seeded, (c) => c.kind === '3same' && c.d === 12 && c.e === 8, 600);
});
