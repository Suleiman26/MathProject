/* node --test src/topics/proofs-v3/content/g9-area-ratio.test.mjs
   Grade 9 ch.11 "דמיון: יחס שטחים": the engine has no claim for an area, so content.test.mjs cannot check an answer
   that is an area. Every calculation in content/g9/area-ratio.js carries `areas` instead, and this test measures it on
   the drawing (true lengths): the areas written in the question, "S△X is n times S△Y", and the answer (a sum of
   triangle areas, '-' subtracts). It also checks that every calculation in the chapter has `areas` or `of`. */
import test from 'node:test';
import assert from 'node:assert/strict';
import ch from './g9/area-ratio.js';
import { isCalc } from '../model/calc.js';
import { tryOf } from '../model/problem.js';

const area = (fig, t) => {
  const [a, b, c] = [...t].map((q) => { const p = fig.points[q]; if (!p) throw new Error(`no point ${q}`); return p; });
  const s = fig.scale || 1;
  return (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2) * s * s;
};
const near = (x, y) => Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y));

/** Every calculation of the chapter with its drawing: lesson questions and the exam / master parts. */
function calcs() {
  const out = [];
  for (const l of ch.lessons) for (const q of [...(l.pick || []), ...(l.calc || []), ...(l.alone || [])]) if (isCalc(q)) out.push({ where: `${l.id} › ${q.id}`, q, fig: q.fig });
  // the exam / master and every later try (a new drawing with other letters and other numbers: fix round 2)
  for (const [name, p0] of [['exam', ch.exam], ['master', ch.master]]) for (let k = 0; k <= 3; k++) {
    const p = tryOf(p0, k);
    for (const pt of (p && p.parts) || []) if (isCalc(pt)) out.push({ where: `${name} try ${k} › ${pt.label}`, q: pt, fig: pt.fig || p.fig });
  }
  return out;
}

test('ch.11: every area in a question and every area answer is true on the drawing', () => {
  const bad = [];
  const list = calcs();
  assert.ok(list.length >= 10, `expected the chapter's calculations, found ${list.length}`);
  for (const { where, q, fig } of list) {
    if (!q.areas) { if (!q.of) bad.push(`${where}: no \`areas\` and no \`of\` — the answer is checked nowhere`); continue; }
    for (const [t, v] of Object.entries(q.areas.given || {})) if (!near(area(fig, t), v)) bad.push(`${where}: S△${t} = ${v} is not true (it measures ${area(fig, t).toFixed(4)})`);
    for (const [x, y, n] of q.areas.ratio || []) if (!near(area(fig, x), n * area(fig, y))) bad.push(`${where}: S△${x} is not ${n} · S△${y}`);
    if (q.areas.answer) {
      const sum = q.areas.answer.reduce((s, t) => (t.startsWith('-') ? s - area(fig, t.slice(1)) : s + area(fig, t)), 0);
      if (!near(sum, q.answer)) bad.push(`${where}: the answer ${q.answer} is not ${q.areas.answer.join(' ')} (it measures ${sum.toFixed(4)})`);
    } else if (!q.of) bad.push(`${where}: \`areas\` has no answer and there is no \`of\``);
  }
  assert.deepEqual(bad, [], `\n${bad.join('\n')}\n`);
});

test('ch.11: the area card is the Ministry wording N3, word for word', () => {
  const c = ch.theorems.find((x) => x.id === 'sim-area');
  assert.equal(c.full, 'היחס בין שטחם של שני משולשים דומים הוא ריבועו של יחס הדמיון ביניהם.');
  assert.ok(!c.unofficial);
});
