/* node --test src/components/eqbox/pyth-core.test.mjs
   The equation checker of "מוסיפים משוואה" (fixes board #208, #209): thousands of right and wrong forms, judged a second time by plain
   numbers, and every pythagoras type that mounts the tool: the lines of each card end in the card's own answer. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from './pyth-core.js';
import * as E from './eq-core.js';
import { seeded } from '../../topics/equations-advanced/more-kit.js';
import { lint, nums, sample, passes } from '../../topics/pythagoras/types/y1-testkit.mjs';
import * as ladder from '../../topics/pythagoras/types/ladder-window.js';
import * as park from '../../topics/pythagoras/types/park-path.js';
import * as grid from '../../topics/pythagoras/types/grid-distance.js';
import * as height from '../../topics/pythagoras/types/height-area.js';
import * as two from '../../topics/pythagoras/types/two-triangles.js';
import * as screen from '../../topics/pythagoras/types/screen-size.js';

/* every card of every type that has the tool: { spec, answer, pass(text) = the exercise's own check } */
const N = 400;
const CARDS = [
  ...sample(ladder.makeDeck, seeded(1), N).map((it) => ({ n: 'ladder', spec: ladder.eqSpec(it), answer: it.answer, pass: (v) => passes(ladder.check({ ...it }, [v])) })),
  ...sample(park.makeDeck, seeded(2), N).map((it) => ({ n: 'park', spec: park.eqSpec(it), answer: it.answers[1], pass: (v) => passes(park.check({ ...it }, 1, [v])) })),
  ...sample(grid.makeDeck, seeded(3), N).map((it) => ({ n: 'grid', spec: grid.eqSpec(it), answer: it.d, pass: (v) => passes(grid.check2({ ...it }, [v])) })),
  ...sample(height.makeDeck, seeded(4), N).map((it) => ({ n: 'height', spec: height.eqSpec(it), answer: it.answers[0], pass: (v) => passes(height.check({ ...it }, 0, [v])) })),
  ...sample(two.makeDeck, seeded(5), N).flatMap((it) => [0, 1].map((k) => ({ n: `two${k}`, spec: two.eqSpec(it, k), answer: it.answers[k], pass: (v) => passes(two.check({ ...it }, k, [v])) }))),
  ...sample(screen.makeDeck, seeded(6), N).map((it) => ({ n: 'screen', spec: screen.eqSpec(it), answer: it.d2, pass: (v) => passes(it.check2([v])) })),
];
const uniq = [...new Map(CARDS.map((c) => [`${c.n}|${c.spec.kind}|${c.spec.known}`, c])).values()];

/* the second judge: plain numbers. An equation is right when x0 solves it and other lengths do not */
const js = (s) => s.replace(/√\(/g, 'Math.sqrt(').replace(/√([\d.]+)/g, 'Math.sqrt($1)').replace(/²/g, '**2').replace(/·/g, '*').replace(/(\d)x/g, '$1*x').replace(/(^|[+(=])-/g, '$10-');
const gap = (s, x) => { const [l, r] = js(s).split('='); return Function('x', `return (${l})-(${r})`)(x); };
const holds = (s, x) => Math.abs(gap(s, x)) < 1e-6 * Math.max(1, x * x);
const truth = (s, x0) => holds(s, x0) && [0.37, 0.8, 1.3, 2.1].every((k) => !holds(s, x0 * k));

test('right forms: any order, moved sides, worked out squares, products, roots, halves, other signs and letters', () => {
  let n = 0;
  for (const { spec } of uniq) {
    const [a, b] = spec.known.map(P.D), sq = (k) => P.D(k * k), A = sq(spec.known[0]), B = sq(spec.known[1]);
    const forms = spec.kind === 'hyp'
      ? [`${a}²+${b}²=x²`, `${b}²+${a}²=x²`, `x²=${a}²+${b}²`, `x²-${a}²=${b}²`, `${b}²=x²-${a}²`, `${A}+${B}=x²`, `${a}*${a}+${b}*${b}=x²`, `${A}+${b}²=x*x`, `x=√(${a}²+${b}²)`, `√(${A}+${B})=x`, `${P.D(2 * a)}/2*${a}+${b}²=x²`, `(${P.D(2 * a)}/2)²+${b}²=x²`, `x²-${a}²-${b}²=0`, `0=${a}²+${b}²-x²`]
      : [`x²+${a}²=${b}²`, `${a}²+x²=${b}²`, `${b}²=x²+${a}²`, `${b}²-${a}²=x²`, `x²=${b}²-${a}²`, `x²=${B}-${A}`, `x²+${A}=${B}`, `${a}*${a}+x*x=${b}*${b}`, `√(x²+${a}²)=${b}`, `x=√(${b}²-${a}²)`, `(${P.D(2 * a)}/2)²+x²=${b}²`, `${b}²-x²=${a}²`, `x²+${a}²-${b}²=0`];
    for (const f of forms) {
      assert.ok(truth(f, P.valueOfX(spec)), `the judge says no: ${f}`);
      for (const t of [f, f.replace(/²/g, '^2').replace(/-/g, '−').replace(/\*/g, '·'), f.replace(/([+=-])/g, ' $1 '), f.replace(/x/g, 'h'), f.replace(/x/g, 'X')]) { const r = P.checkEq(spec, t); assert.ok(r.ok, `${t}: ${r.note || r.msg}`); n += 1; }
    }
    if (spec.name) for (const nm of [spec.name, spec.name[1] + spec.name[0]]) assert.ok(P.checkEq(spec, forms[0].replace('x', nm)).ok, nm);
  }
  console.log('triangles', uniq.length, 'right forms', n);
});

test('random equations: the checker and the plain numbers always agree; every hint is clean, and gives nothing away', () => {
  const r = seeded(77), pick = (l) => l[Math.floor(r() * l.length)];
  let ok = 0, wrong = 0; const seen = new Map();
  for (let i = 0; i < 60000; i++) {
    const { spec, answer, n } = pick(uniq), x0 = P.valueOfX(spec), [a, b] = spec.known, D = P.D;
    const other = [a + b, Math.abs(a - b), 2 * a, 2 * b, a + 1, b * b + 10, 7].filter((v) => v > 0);
    const atom = () => pick([`${D(a)}²`, `${D(b)}²`, `${D(a)}²`, `${D(b)}²`, D(a), D(b), D(a * a), D(b * b), `${D(a)}*2`, `2*${D(b)}`, D(pick(other)), `${D(pick(other))}²`, `(${D(a)}+${D(b)})²`, `${D(a)}*${D(a)}`]);
    const parts = Array.from({ length: pick([1, 2, 2, 2, 3]) }, atom), at = Math.floor(r() * (parts.length + 1));
    parts.splice(at, 0, pick(['x²', 'x²', 'x²', 'x²', 'x', 'x*x'])); const cut = 1 + Math.floor(r() * (parts.length - 1));
    const side = (l) => l.map((t, k) => (k ? pick(['+', '+', '-']) + t : t)).join(''), s = `${side(parts.slice(0, cut))}=${side(parts.slice(cut))}`;
    const got = P.checkEq(spec, s), linear = /(^|[^*])x(?![²*])/.test(s);
    if (got.note) { assert.equal(got.note, P.NOTE.answer, s); assert.ok(linear); continue; }
    if (linear) assert.ok(!got.ok, `a bare x is no Pythagoras: ${s}`); else assert.equal(!!got.ok, truth(s, x0), `${n} ${s} x0=${x0}`);
    if (got.ok) { ok += 1; continue; }
    wrong += 1; seen.set(got.msg.replace(/\[\[.*?\]\]/g, '#'), s); lint(got.msg);
    const typed = nums(`[[${s}]]`), told = nums(got.msg).filter((v) => !typed.some((t) => Math.abs(t - v) < 1e-9));
    assert.ok(!told.includes(answer) || spec.known.includes(answer), `${s}: ${got.msg} tells ${answer}`);
    // a number the student has to find alone (half the base, the other side of the screen) is named only when typed, also as 2k → k
    for (const h of spec.hidden || []) assert.ok(!told.includes(h) || spec.known.filter((k) => k === h).length > 1, `${n} ${s}: ${got.msg} tells ${h}`);
  }
  console.log('random equations: right', ok, 'wrong', wrong, 'different hints', seen.size);
  assert.ok(ok > 500 && wrong > 20000);
});

test('the typical mistakes each have their own hint', () => {
  const H = { kind: 'hyp', known: [175, 60] }, L = { kind: 'leg', known: [9, 15] }, m = (s, t) => { const r = P.checkEq(s, t); assert.ok(r.msg, t); return r.msg; };
  assert.match(m(H, '175+60=x'), /האורכים עצמם/); assert.match(m(H, '175²+60=x²'), /גם את \[\[60\]\]/); assert.match(m(H, '175²+60²=x'), /גם את \[\[x\]\]/);
  assert.match(m(H, '175²-60²=x²'), /\[\[x\]\] הוא היתר/); assert.match(m(L, '9²+15²=x²'), /\[\[15\]\] הוא היתר/); assert.match(m(H, '(175+60)²=x²'), /כל צלע לבד/);
  assert.match(m(H, '175*2+60*2=x²'), /ולא/); assert.match(m(H, '350+60²=x²'), /175 \* 175/); assert.match(m(H, '175²=x²'), /חסרה במשוואה הצלע \[\[60\]\]/); assert.match(m(H, '175²+175²=x²'), /פעמיים/);
  for (const [t, n] of [['', 'empty'], ['175²+60²', 'noEq'], ['175²+60²=', 'side'], ['x2=175²', 'power'], ['a²+b²=c²', 'letters'], ['175²+60²=185²', 'noX'], ['x=185', 'answer'], ['175²+=x²', 'broken'], ['(175²+60²=x²', 'broken'], ['x³=5', 'broken'], ['=', 'side'], ['x²=1=2', 'noEq']]) assert.equal(P.checkEq(H, t).note, P.NOTE[n], t);
  Object.values(P.NOTE).forEach((t) => lint(t));
});

test('each card: the lines from any right equation end in the answer of the exercise', () => {
  let n = 0;
  for (const c of CARDS) {
    const { spec } = c, [a, b] = spec.known.map(P.D);
    for (const f of spec.kind === 'hyp' ? [`${a}²+${b}²=x²`, `x²-${b}²=${a}²`, `x=√(${a}²+${b}²)`] : [`x²+${a}²=${b}²`, `${b}²-${a}²=x²`, `${b}²=${a}²+x²`]) {
      const { eq } = P.checkEq(spec, f), sq = P.squaresOf(eq);
      assert.equal(sq.boxes.length, 2); for (const x of sq.boxes) { assert.ok(Math.abs(x.v - x.base ** 2) < 1e-9); for (const v of [x.base, 2 * x.base, x.v + 1]) if (Math.abs(v - x.v) > 1e-9) lint(P.squareMsg(x, v)); }
      let q = E.parseEquation(P.plainText(sq)); assert.ok(q.ok, P.plainText(sq)); q = q.eq;
      // the student's way in the EqBox: move the number that stands beside x², then join the two numbers
      const side = q.left.some((t) => t.p === 2) ? 'left' : 'right', mate = q[side].find((t) => !t.p);
      if (mate) { const minus = mate.c.n < 0, k = E.readOperand(minus ? '+' : '−', P.D(Math.abs(E.toNum(mate.c)))); assert.ok(!k.err); const o = E.applyOp(q, minus ? '+' : '−', k); assert.ok(!o.err, o.msg); q = o.eq; }
      for (const s of ['left', 'right']) { const ids = q[s].filter((t) => !t.p).map((t) => t.id); if (ids.length > 1) { const o = E.simplifyPicked(q, ids); assert.ok(!o.err, o.msg); q = o.eq; } }
      const g = E.checkGoal(q, 'square'); assert.ok(g, E.eqText(q)); const { value } = E.resultOf(g);
      assert.ok(Math.abs(value - P.squareOfX(spec)) < 1e-6);
      const typed = spec.near ? (Math.round(Math.sqrt(value) * 100) / 100) : Math.sqrt(value);
      assert.equal(P.checkRoot(spec, value, typed), true); assert.ok(c.pass(P.D(typed)), `${c.n} ${f} → ${typed}`); assert.ok(Math.abs(typed - c.answer) < 0.0101);
      for (const v of [value, value / 2, -typed, typed + 1, typed * 2, 0]) { const m = P.checkRoot(spec, value, v); if (Math.abs(v - typed) > 1e-9) { assert.notEqual(m, true, `${v}`); lint(m); } }
      n += 1;
    }
  }
  console.log('cards', CARDS.length, 'ways to the end', n);
});
test('the line under the lines: two numbers to join', () => {
  for (const t of ['x² = 625 − 144', '30625 + 3600 = x²', 'h² = 6.25 + 36']) assert.ok(P.joinsNow(t), t);
  for (const t of ['x² + 81 = 225', 'x² = 144', '1521 − 1296 = x² + 1', '']) assert.ok(!P.joinsNow(t), t);
  assert.equal(P.decimals('x² = 625/4 − 225/4'), 'x² = 156.25 − 56.25');
});
