// node --test src/topics/triangles/types/one-point.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { layout, honestyIssues, textErrors, angleDeg } from '../../../components/geo/geo-core.js';
import { dragOk, blindDrag, places } from '../../../components/geo/geodrag-testkit.mjs';
import { dragCheck } from '../../../components/geo/geodrag-core.js';
import { lint, deckRules, about, share } from './tri-testkit.mjs';
import { makeDeck, TRIS, ISO, LETTERS, ROLES, NAMES, TEXT, scalene, isosceles, rows, overlay, PAD } from './one-point.js';

const N = 4000, cards = []; { const d = makeDeck(seeded(11)); for (let i = 0; i < N; i++) cards.push(d()); }
/** the roles AD has when D stands at x, measured from the points alone */
const holds = (p, x) => {
  const D = [x, 0], B = [0, 0], C = [p.a, 0], is = [];
  if (Math.abs(angleDeg(p.A, D, B) - 90) < 1e-9) is.push('alt');
  if (x === p.a - x) is.push('med');
  if (Math.abs(angleDeg(B, p.A, D) - angleDeg(D, p.A, C)) < 1e-9) is.push('bis');
  return is;
};
const all = [...TRIS.flatMap((t) => [false, true].map((m) => scalene(t, m, LETTERS[0]))), ...ISO.map((i) => isosceles(i, LETTERS[1]))];
const xs = (p) => { const out = []; for (let x = 1; x < p.a; x += p.step) out.push(x); return out; };

test('triangles: the printed sides are true, the feet are where the point can stand, honest, no text touches', () => {
  const top = [];
  for (const p of all) {
    const [v, b, c] = p.l, P = p.fig.points, d = (q, w) => Math.hypot(q[0] - w[0], q[1] - w[1]);
    for (const s of p.fig.sides) assert.ok(Math.abs(d(P[s.a], P[s.b]) - Number(s.value)) < 1e-9);
    for (const k of ROLES) { assert.ok(xs(p).includes(p.at[k])); assert.ok(holds(p, p.at[k]).includes(k)); }
    const same = p.at.alt === p.at.med;
    assert.deepEqual(honestyIssues(p.fig, { shown: [v + b, v + c] , allow: same ? [`${v}${b}=${v}${c}`] : [] }), [], JSON.stringify(p.at));
    const L = layout(p.fig, { H: p.H, pad: PAD }); assert.deepEqual([...L.errors, ...textErrors(L)], []);
    assert.ok(p.H - L.pts[b][1] >= 30 + 22 - 0.01, 'room for the whole handle'); top.push(L.pts[v][1]);
  }
  console.log(`the apex stands ${Math.min(...top).toFixed(0)}-${Math.max(...top).toFixed(0)} px under the top; stages ${[...new Set(all.map((p) => p.H))]}`); assert.ok(Math.max(...top) <= PAD + 20);
  console.log(`${TRIS.length} scalene × 2, ${ISO.length} isosceles: ${ISO.map((i) => `${i.a}/${i.leg}`).join(' ')}`);
});
test('the live numbers say a role only where it is true', () => {
  for (const p of all) for (const x of xs(p)) {
    const [[bd, dc], [l, r], [n]] = rows(p, x), is = holds(p, x);
    assert.equal(bd.value === dc.value, is.includes('med')); assert.equal(l.value === r.value, is.includes('bis'), `${JSON.stringify(p.at)} ${x}`); assert.equal(n.value === '90°', is.includes('alt'));
    assert.equal(Number(bd.value) + Number(dc.value), p.a);
  }
});
test('cards: every place is judged by the points, the texts are true and clean', () => {
  const seen = new Set();
  for (const c of cards) {
    if (seen.has(c.sig)) continue; seen.add(c.sig);
    assert.deepEqual([...c.order].sort(), [...ROLES].sort());
    const steps = [...c.rounds.rounds.map((r) => [r, c.one]), [c.third, c.two]], d = c.one.l[3];
    steps.forEach(([s, p], i) => {
      const k = c.order[i]; assert.ok(s.ask.includes(NAMES[k])); [s.ask, s.solved, c.rounds.over, c.third.over].forEach((x) => lint(x, 20));
      for (const x of xs(p)) {
        const r = dragCheck({ at: { [d]: [x, 0] } }, { ...s, start: { [d]: [-1, 0] }, still: '-' });
        assert.equal(!!r.ok, holds(p, x).includes(k));
        if (r.ok) continue;
        lint(r.msg, 20); const now = rows(p, x).flat().map((n) => `${n.name} = ${n.value}`), said = [...r.msg.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
        assert.ok(said.length && said.every((t) => now.includes(t)), r.msg);
      }
    });
    for (const o of c.order.slice(0, 2)) assert.ok(c.third.solved.includes(NAMES[o]));
  }
  for (const c of cards.slice(0, 400)) { assert.deepEqual(dragOk(c.rounds), []); assert.deepEqual(dragOk(c.third), []); }
  assert.ok(dragOk({ ...cards[0].rounds, lines: (L, at) => [[L.pts.A, [L.pts.A[0], 0]]] }).some((x) => /drawn line/.test(x)));
  lint(TEXT.lesson);
});
test('marks of a finished step stay off the texts', () => {
  for (const p of all) {
    const L = layout(p.fig, { H: p.H, pad: PAD }), same = p.at.alt === p.at.med;
    for (const k of ROLES) {
      const o = overlay(L, p, p.at[k], same ? ROLES : [k]), pts = [...(o.ticks || []).flat(), ...(o.arcs || []).flatMap((a) => a.tick)];
      for (const q of pts) for (const t of L.texts) assert.ok(Math.abs(q[0] - t.x) > t.w / 2 + 2 || Math.abs(q[1] - t.y) > t.h / 2 + 2, `${t.text}`);
    }
  }
});
test('the deck and the blind rates', () => {
  const n = deckRules(cards.slice(1), 200, (c) => c.order.join());
  assert.deepEqual(cards[0].order, ['alt', 'med', 'bis']);
  for (const k of ROLES) about(share(cards, (c) => c.order[2] === k), 1 / 3);
  const some = cards.slice(0, 1500), r = seeded(3), rates = some.length && [0, 1].map((i) => blindDrag(some, (c) => ({ ...c.rounds, ...c.rounds.rounds[i] }), r)).concat(blindDrag(some, (c) => c.third, r));
  console.log(`different cards ${n}; blind ${JSON.stringify(rates)}`);
  assert.ok(rates.every((x) => x.still === 0 && x.first === 0 && x.last === 0 && x.any < 0.15)); assert.ok(rates[0].middle < 0.5 && rates[1].middle < 0.5);
  assert.ok(cards.slice(0, 200).every((c) => places({ ...c.third }).right.length === 1));
});
