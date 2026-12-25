// node --test src/topics/triangles/types/a6-chains.test.mjs   (tri-1-1-g, tri-2-1-g, tri-3-6-a)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { about, angle, deckRules, len, lint, maths, passes, places, refused, sample, share } from './tri-testkit.mjs';
import { ownCorner, squarePath } from './a6-kit.js';
import { honestyIssues, layout } from '../../../components/geo/geo-core.js';
import * as BP from './between-parallels.js';
import * as IC from './iso-chain.js';
import * as TO from './three-in-one.js';
import { LETTERS } from './cev.js';

const near = (a, b) => Math.abs(a - b) < 1e-6;
/** '∢BAC' or '∢C' measured in the drawing (one letter = the corner of the big triangle) */
const measure = (fig, name) => { const n = name.replace('∢', ''); if (n.length === 3) return angle(fig, n[1], n[0], n[2]); return angle(fig, n, ...fig.polys[0].pts.filter((x) => x !== n)); };
/** every number printed on the drawing is the measured angle */
const printedTrue = (fig) => fig.angles.filter((g) => g.value).forEach((g) => assert.ok(near(parseFloat(g.value), angle(fig, g.v, g.a, g.b)), `${g.id} ${g.value}`));
const good = (s, fig) => s.names.map((n) => String(Math.round(measure(fig, n))));
/** a number step: accepts the measured angles, "°" too; refuses wrong ones with a text of its own; the same wrong ones again = a note; an empty box = a note */
function stepOk(s, fig, seen) {
  const right = good(s, fig);
  lint(s.label); s.solved.forEach((t) => lint(t, 22));
  s.solved.join(' ').match(/∢[A-Z]+ = \d+/g).forEach((x) => { const [n, v] = x.split(' = '); assert.ok(near(measure(fig, n), Number(v)), x); });
  for (let v = -1; v <= 181; v += 1 + (seen.size % 7)) right.forEach((x, i) => {
    if (String(v) === x) return;
    const vals = right.map((y, j) => (j === i ? String(v) : y)), r = s.check(vals);
    if (r.missing) return;
    const [m] = refused(r); seen.add(m.replace(/[A-Z\d.]+/g, '#'));
    assert.ok(!maths(m).some((p) => p === `${s.names[i]} = ${x}°`), `gives the answer: ${m}`);
    const again = s.check(vals); assert.ok(again.missing && again.note.startsWith('כבר בדקתם'));
  });
  if (right.length > 1) { const r = s.check(['', right[1]]); assert.deepEqual(r.missing, [0]); lint(r.note); const both = s.check(['1', '2']); if (both.ok) assert.equal(both.msgs.length, 1); }
  assert.ok(s.check(right.map(() => '')).empty); assert.ok(passes(s.check(right))); assert.ok(passes(s.check(right.map((x) => `${x}°`))));
}
const drawn = (c, opt) => { assert.deepEqual(honestyIssues(c.fig, opt), []); const L = layout(c.fig, { H: c.h }); assert.deepEqual(L.errors, []); assert.ok(ownCorner(L, c.fig)); printedTrue(c.fig); };
/** a card whose angles are typed on the drawing: every answer is the measured angle, every asked part has its "?" and nothing else is hidden */
function fillOk(c, given) {
  lint(c.text); const names = c.fig.angles.filter((g) => !g.right).map((g) => g.id), asked = c.parts.map((p) => p.id);
  assert.equal(names.length - asked.length, given); assert.equal(new Set(asked).size, asked.length);
  for (const p of c.parts) { const g = c.fig.angles.find((x) => x.id === p.id); assert.ok(near(p.answer, angle(c.fig, g.v, g.a, g.b)), p.name); assert.equal(g.value, `${p.answer}°`); assert.ok(near(measure(c.fig, p.name), p.answer), p.name); }
  // every printed number of the text for a screen reader is a given one
  c.figLabel.match(/\d+(?= מעלות)/g).forEach((v) => assert.ok(c.fig.angles.some((g) => g.value === `${v}°` && !asked.includes(g.id)), v));
}
/** the asked parts and the given ones: never the same, together every angle of the drawing */
const askedIds = (c) => c.ids.flat();

test('between parallels', () => {
  const cards = sample(BP.makeDeck, seeded(1), 1600), seen = new Set();
  console.log('1-1-g different', deckRules(cards, 300));
  about(share(cards, (c) => c.kind === 'top-top'), 0.5); about(share(cards, (c) => c.order[0] === 'C'), 0.5);
  cards.forEach((c, k) => {
    if (k % 8 === 0) drawn(c);
    assert.ok(c.h, 'has a height');
    const P = c.fig.points, d = (a, b) => [P[b][0] - P[a][0], P[b][1] - P[a][1]], [u, v] = [d('A', 'B'), d('C', 'D')];
    assert.ok(near(u[0] * v[1], u[1] * v[0]), 'AB is parallel to CD'); assert.ok(near(angle(c.fig, 'P', 'A', 'B'), 180), 'P on AB');
    if (k < 160) c.steps.forEach((s) => stepOk(s, c.fig, seen));
    const names = c.fig.angles.map((g) => g.id), asked = askedIds(c); assert.ok(asked.every((x) => names.includes(x))); assert.equal(names.length - asked.length, 2);
  });
  // typing the two printed numbers in the order they are read: which goes where has to be thought about
  const copy = share(cards, (c) => { const g = [c.val.C, c.val.D]; return c.order.map((k) => c.val[k]).every((x, i) => x === g[i]); });
  about(copy, 0.5); console.log('  texts', [...seen]); Object.values(BP.TEXT).flat().forEach((t) => lint(t));
});

test('iso chain', () => {
  for (const kind of ['near', 'far']) for (const a of IC.APEX[kind]) {
    assert.ok(IC.honest(kind, a), `${kind} ${a} looks like something else`);
    for (const [turn, flip] of IC.turnsOf(a)) for (const n of IC.SETS) {
      const fig = IC.figOf(kind, a, n, turn, flip), [A, B, C, D] = n;
      drawn({ fig, h: IC.H }, { allow: [`${A}${B}=${A}${C}`] });
      assert.ok(near(len(fig, A + B), len(fig, A + C)) && near(len(fig, B + D), len(fig, kind === 'near' ? B + C : A + D)) && near(len(fig, A + D) + len(fig, D + C), len(fig, A + C)));
    }
  }
  const cards = sample(IC.makeDeck, seeded(2), 2400); console.log('3-6-a different', deckRules(cards, 8, (c) => `${c.kind}${c.given}`), 'with letters', new Set(cards.map((c) => c.sig + c.t3 + c.given)).size);
  cards.slice(0, 260).forEach((c) => {
    fillOk(c, 1); assert.equal(c.parts.length, c.kind === 'near' ? 4 : 3);
    for (const e of maths(c.text).filter((p) => p.includes('='))) { const [x, y] = e.split(' = '); assert.ok(near(len(c.fig, x), len(c.fig, y)), e); }
    assert.ok(c.figLabel.includes(`היא ${c.g[c.given]} מעלות`));
  });
  for (const f of ['near', 'far']) assert.ok(IC.APEX[f].every((a) => f === 'near' || IC.anglesOf(f, a).dbc !== a && IC.anglesOf(f, a).dbc !== IC.anglesOf(f, a).c));
  Object.values(IC.TEXT).flat().forEach((t) => lint(t));
});

test('three in one', () => {
  for (const big of Object.keys(TO.LIST)) for (const [b, c, d, turns] of TO.LIST[big]) {
    assert.ok(TO.good(big, b, c, d), `${b} ${c} ${d}`);
    for (const turn of turns) for (const n of LETTERS) for (const swap of [false, true]) {
      const fig = TO.figOf(b, c, d, n, turn, swap); drawn({ fig, h: TO.H }, { shown: big === 'right' ? [n[0]] : [] }); if (big !== 'right') continue;
      // the larger square of the right angle after step 2: its side, and no number under it
      const L = layout(fig, { H: TO.H }), q = squarePath(L, ...n.slice(0, 3), TO.SQ).match(/-?[\d.]+/g).map(Number), V = L.pts[n[0]], pts = [[q[0], q[1]], [q[2], q[3]], [q[4], q[5]], V];
      assert.ok(Math.abs(Math.hypot(q[0] - V[0], q[1] - V[1]) - TO.SQ) < 0.2);
      for (const t of L.texts) assert.ok(pts.every(([x, y]) => Math.abs(x - t.x) > t.w / 2 + 1 || Math.abs(y - t.y) > t.h / 2 + 1), `${t.text} on the square`);
    }
  }
  const cards = sample(TO.makeDeck, seeded(3), 3000); console.log('2-1-g different', deckRules(cards, 50), Object.entries(TO.LIST).map(([k, l]) => `${k} ${l.length}`).join(' '));
  const kind = (fig, t) => { const m = Math.max(...[0, 1, 2].map((i) => angle(fig, t[i], ...[...t].filter((_, j) => j !== i)))); return near(m, 90) ? 'right' : m > 90 ? 'obtuse' : 'acute'; };
  cards.forEach((c, k) => {
    assert.equal(kind(c.fig, c.whole), c.two.right);
    assert.deepEqual(c.three.opts.map((o) => o.key).filter((t) => kind(c.fig, t) === c.want), [c.three.right], 'exactly one right triangle');
    if (k > 240) return;
    fillOk(c, 3); [c.text, c.two.ask, c.two.why, c.three.ask, c.three.why, c.two.label, c.three.label].forEach((t) => lint(t, 22));
    for (const e of maths(`${c.two.why}${c.three.why}`).filter((p) => p.includes('='))) { const [n, v] = e.split(' = '); assert.ok(near(measure(c.fig, n), parseFloat(v)), e); }
    const sum = c.two.why.match(/הסכום של \[\[(\d+)°\]\] ו-\[\[(\d+)°/); if (sum) assert.equal(Number(sum[1]) + Number(sum[2]), c.bac);
  });
  places(cards, (c) => c.two.opts.findIndex((o) => o.key === c.two.right), 3); places(cards, (c) => c.three.opts.findIndex((o) => o.key === c.three.right), 3);
  for (const k of ['right', 'acute', 'obtuse']) about(share(cards, (c) => c.big === k), 1 / 3, 0.02);
  const rate = { whole: share(cards, (c) => c.three.right === c.whole), 'the first small name': share(cards, (c) => c.three.right === [c.acute, c.obtuse].sort()[0]), 'the small one with the given angle at D': share(cards, (c) => (c.low ? c.acute : c.obtuse) === c.three.right), 'the larger small one': share(cards, (c) => (c.d < 90 && len(c.fig, c.fig.segs[0].b + c.names[c.swap ? 2 : 1]) > len(c.fig, c.fig.segs[0].b + c.names[c.swap ? 1 : 2]) ? c.obtuse : c.acute) === c.three.right) };
  console.log('  blind step 3', Object.entries(rate).map(([k, v]) => `${k} ${Math.round(100 * v)}%`).join(', '));
  Object.values(rate).forEach((v) => assert.ok(v < 0.6));
  Object.values(TO.TEXT).flat().forEach((t) => lint(t));
});
