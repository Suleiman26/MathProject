// node --test src/topics/inequalities/build-parabola.test.mjs   (qtypes ineq-4-1-d)
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, makeDeck, TEXT, goal, step1, intro2, ask2, wrong2, why2 } from './build-parabola.js';
import { seeded } from './iq-kit.js';
import { frame, inside, missing, ownOf, pieces, texts } from '../../components/graph/graph-core.js';
import { lint, picture } from '../../components/graph/graph-testkit.mjs';

const HOLDS = { '<': (v) => v < 0, '<=': (v) => v <= 0, '>': (v) => v > 0, '>=': (v) => v >= 0 };
/** the last range in a text → x => is it in */
function inRange(t) {
  const two = /\[\[(-?\d) (<=?) x <=? (-?\d)\]\]/.exec(t); if (two) return (x) => (two[2] === '<=' ? x >= +two[1] && x <= +two[3] : x > +two[1] && x < +two[3]);
  const m = /\[\[x (<=?) (-?\d)\]\] או \[\[x (>=?) (-?\d)\]\]/.exec(t); return (x) => (m[1] === '<=' ? x <= +m[2] || x >= +m[4] : x < +m[2] || x > +m[4]);
}
const opOf = (t) => /\[\[f\(x\) ([<>]=?) 0\]\]/.exec(t)[1];
const XS = Array.from({ length: 65 }, (_, i) => -8 + i / 4), agrees = (f, op, want) => XS.every((x) => HOLDS[op](f(x)) === want(x));

test('step 1: exactly one drawing gives the solution in the text; every message names the range of the drawing that was checked', () => {
  const deal = makeDeck(seeded(4)), seen = new Set(); let msgs = 0, up = 0, ins = 0, eq = 0, half = 0; const n = 900;
  for (let t = 0; t < n; t++) {
    const it = deal(), p = step1(it), text = goal(it), op = opOf(text), want = inRange(text), [X] = it.win; up += it.up; ins += it.inside; eq += op.length === 2; half += !it.inside && op.length === 2;
    if (seen.has(it.sig)) continue; seen.add(it.sig);
    [text, intro2(it), ask2, why2(it), p.ask, p.solved].forEach((s) => lint(s)); assert.ok(missing([], 2) && missing([[1, 0]], 2));
    assert.ok(p.answer.every((a) => inside(it.win, a, 1)) && it.win[0][1] - it.win[0][0] === 11);
    const f = frame(it.win), T = texts(f, { still: p.still, rail: true, dots: p.answer }); assert.equal(T.hidden.length, 0); assert.ok(T.nums.every((q) => q.axis === 'x'));
    let good = 0;
    for (let a = X[0]; a <= X[1]; a++) for (let b = a + 1; b <= X[1]; b++) for (const dir of [true, false]) {
      const g = (x) => (dir ? 1 : -1) * (x - a) * (x - b), pts = [[b, 0], [a, 0]], r = p.check(pts, dir), ok = agrees(g, op, want);
      assert.equal(!!r.ok, ok, `${it.sig}: ${a} ${b} ${dir}`); good += ok;
      const own = ownOf(p, pts, dir); assert.equal(own.length, 1); assert.deepEqual(ownOf(p, pts, null), []); assert.deepEqual(ownOf(p, [pts[0]], dir), []);
      if (ok) { picture(it.win, p.after(pts, dir), pts, it.sig, false, p.still, true); continue; }
      msgs++; assert.ok(r.bad.line); lint(r.msg, { fb: true }); assert.ok(r.msg.includes('שבדקתם') && opOf(r.msg) === op && agrees(g, op, inRange(r.msg)), r.msg);
      const part = p.missed(pts, dir); if ((a + b) % 3 === 0) picture(it.win, [{ ...own[0], tone: 'bad' }, ...part], pts, `${it.sig} ${pts}`, true, p.still, true);
      part.filter((s) => s.kind === 'para').forEach((s) => pieces(s, it.win).flat().forEach(([x, y]) => assert.ok(HOLDS[op.slice(0, 1) + '='](g(x) > 1e-9 ? 1 : g(x) < -1e-9 ? -1 : 0) && (Math.abs(y) < 1e-6 || Math.sign(y) === Math.sign(g(x))))));
    }
    assert.equal(good, 1);
  }
  console.log('ineq-4-1-d', JSON.stringify({ cards: seen.size, messages: msgs, up: up / n, inside: ins / n, withEqual: eq / n, outsideWithEqual: half / n }));
  for (const v of [up, ins, eq]) assert.ok(Math.abs(v / n - 0.5) < 0.07);
});
test('step 2: one formula fits the new solution; the shape of step 1 says nothing about it', () => {
  const r = seeded(9), at = [0, 0, 0, 0]; let same = 0, minus = 0; const n = 4000;
  for (let t = 0; t < n; t++) {
    const it = make(r, t % 2 ? 'in' : 'out'), text = intro2(it), op = opOf(text), want = inRange(text), fn = (o) => { const m = /^\[\[(-?)\(x ([+-]) (\d)\)\(x ([+-]) (\d)\)\]\]$/.exec(o.text); return (x) => (m[1] ? -1 : 1) * (x + (m[2] + m[3]) * 1) * (x + (m[4] + m[5]) * 1); };
    assert.deepEqual(it.opts.filter((o) => agrees(fn(o), op, want)).map((o) => o.key), ['right']); assert.equal(new Set(it.opts.map((o) => o.text)).size, 4); assert.notEqual(text.slice(6), goal(it).slice(6));
    at[it.opts.findIndex((o) => o.key === 'right')]++; same += it.up === it.up2; minus += !it.up2;
    for (const o of it.opts) if (o.key !== 'right') { const m = wrong2(it, o.key); lint(m, { fb: true }); if (/מתאפס/.test(m)) { const z = [...m.matchAll(/x = (-?\d)\]/g)].map((q) => +q[1]); assert.ok(z.length === 2 && z.every((x) => fn(o)(x) === 0)); } else assert.ok(fn(o)(100) > 0 === /ישרה/.test(m) && agrees(fn(o), op, inRange(/משני/.test(m) ? `[[x ${op.length > 1 ? '<=' : '<'} ${it.roots[0]}]] או [[x ${op.length > 1 ? '>=' : '>'} ${it.roots[1]}]]` : `[[${it.roots[0]} ${op.length > 1 ? '<=' : '<'} x < ${it.roots[1]}]]`))); }
  }
  console.log('ineq-4-1-d step 2', JSON.stringify({ at, sameShape: same / n, minus: minus / n })); at.forEach((v) => assert.ok(v / n < 0.29)); assert.ok(same / n < 0.55 && same / n > 0.4);
});
test('the texts', () => Object.values(TEXT).forEach((t) => lint(t)));
