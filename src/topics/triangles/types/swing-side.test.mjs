// node --test --test-concurrency=2 src/topics/triangles/types/swing-side.test.mjs   (batch B7: tri-4-1-e)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { about, deckRules, lint, maths, places, sample, share } from './tri-testkit.mjs';
import { sceneErrors } from '../../../components/slide/live-pic.js';
import { SETS, TEXT, OFF, makeDeck } from './swing-side.js';

const cards = sample(makeDeck, seeded(41), 3000), RAD = Math.PI / 180;
/** the three numbers as the student reads them */
const given = (c) => { const m = maths(c.text).join(' '); return { A: +m.match(/∢A = (\d+)°/)[1], AB: +m.match(/AB = (\d+)/)[1], BC: +m.match(/BC = (\d+)/)[1] }; };
/** how many triangles the numbers allow (law of cosines: AC² − 2·AB·cos A·AC + AB² − BC² = 0, AC > 0) */
function sides({ A, AB, BC }) { const b = AB * Math.cos(A * RAD), D = b * b - AB * AB + BC * BC; return D < 0 ? [] : [b - Math.sqrt(D), b + Math.sqrt(D)].filter((x) => x > 0); }
/** what is drawn at place v: A, B, C and the height of the ray */
const seen = (c, v, o) => { const s = c.draw(v, o), [ray, , ab] = s.lines, arm = s.lines.find((l) => l.k === 'ask'); return { s, A: ab.a, B: ab.b, y: ray.a[1], C: arm && arm.b }; };
const deg = (V, P, Q) => { const a = [P[0] - V[0], P[1] - V[1]], b = [Q[0] - V[0], Q[1] - V[1]]; return Math.atan2(Math.abs(a[0] * b[1] - a[1] * b[0]), a[0] * b[0] + a[1] * b[1]) / RAD; };
const one = (kind) => { const m = {}; cards.filter((c) => c.kind === kind).forEach((c) => { m[`${c.c},${c.a},${c.A}`] ||= c; }); return Object.values(m); };
const each = [...one('two'), ...one('one'), ...one('none')];

test('the closings of every card, recomputed from its numbers; the picture has the same lengths and angle', () => {
  assert.equal(each.length, Object.values(SETS).flat().length);
  const kinds = { 0: 'none', 1: 'one', 2: 'two' };
  for (const c of cards) {
    const g = given(c), want = sides(g); assert.equal(c.kind, kinds[want.length]); assert.equal(c.closed.length, want.length);
    assert.equal(c.kind === 'one', g.BC > g.AB);
  }
  for (const c of each) {
    const g = given(c), want = sides(g), at0 = seen(c, 0), u = Math.hypot(at0.A[0] - at0.B[0], at0.A[1] - at0.B[1]) / g.AB;
    assert.ok(Math.abs(deg(at0.A, at0.B, [at0.A[0] + 50, at0.y]) - g.A) < 1e-6);
    for (let v = 0; v < c.n; v++) {
      const { A, B, C, y } = seen(c, v), x = (C[0] - A[0]) / u; assert.ok(Math.abs(Math.hypot(C[0] - B[0], C[1] - B[1]) / u - g.BC) < 1e-6);
      const close = c.closed.includes(v), r = c.check({ v, moved: true }, []);
      assert.equal(!!r.ok, close);
      if (close) { assert.ok(Math.abs(C[1] - y) < 1e-6 && want.some((w) => Math.abs(w - x) < 1e-6)); continue; }
      // refused: the eye sees that C is not on the ray, and the message says where it is
      lint(r.msg);
      if (Math.abs(C[1] - y) < 1e-6) { assert.ok(x < 0 && (A[0] - C[0]) > 28); assert.ok(r.msg.includes('מאחורי [[A]]') && r.msg.includes(`[[${180 - g.A}°]]`)); continue; }
      assert.ok(Math.abs(C[1] - y) >= OFF, `${c.sig} place ${v}`); assert.ok(maths(r.msg).includes(String(v + 1)));
      assert.ok(r.msg.includes(x < 0 ? 'מאחורי [[A]]' : C[1] < y ? 'מעל הקרן' : 'מתחת לקרן'), r.msg);
    }
  }
});
test('the arm that sees a wrong way out: "none" and places that were found', () => {
  for (const c of each) {
    const none = { v: c.start, none: true, moved: true }, r = c.check(none, []);
    assert.equal(!!r.ok, c.kind === 'none'); if (!r.ok) lint(r.msg);
    assert.ok(c.check({ v: c.start, moved: false }, []).empty);
    assert.ok(c.check(c.answer1, []).ok);
    for (const f of c.closed) {
      assert.ok(c.check({ v: f, moved: true }, [f]).empty); assert.equal(!!c.check(none, [f]).ok, c.kind === 'one'); assert.ok(c.check(c.answer2(f), [f]).ok);
      if (c.kind === 'two') lint(c.check(none, [f]).msg);
    }
  }
});
test('the picture at every place, with nothing, one and two triangles found, and at the end', () => {
  for (const c of each) {
    const hs = new Set(), look = (v, o) => { const s = c.draw(v, o); hs.add(s.h); assert.deepEqual(sceneErrors(s), [], `${c.sig} place ${v} ${JSON.stringify(o || '')}`); return s; };
    for (const found of [[], ...c.closed.map((f) => [f])]) {
      for (let v = 0; v < c.n; v++) { look(v, { found }); if (v) c.draw(v - 0.5, { found }); }
    }
    const s = look(c.closed[0] ?? c.start, { found: [...c.closed].reverse(), over: true });
    assert.equal(s.lines.filter((l) => l.k === 'ask').length, 0); assert.equal(s.fills.length, c.closed.length);
    assert.deepEqual(s.texts.filter((t) => t.ok).map((t) => t.t), [[], ['C'], ['C₁', 'C₂']][c.closed.length]);
    assert.equal(hs.size, 1); assert.ok(s.h <= 202 && c.n >= 18 && c.n <= 34);
    if (c.kind === 'two') { const [p, q] = s.texts.filter((t) => t.ok); assert.ok(q.x - p.x >= 80); }
  }
});
test('every slider place looks different from its neighbours', () => {
  for (const c of each) for (let v = 1; v < c.n; v++) { const p = seen(c, v - 1).C, q = seen(c, v).C; assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) >= 5, `${c.sig} ${v}`); }
});
test('texts', () => {
  for (const c of cards) {
    [c.text, c.solved1, c.solved2, c.lesson].forEach((x) => lint(x));
    if (!c.last) continue;
    [c.last.ask, c.last.why, ...c.last.opts.map((o) => o.text)].forEach((x) => lint(x));
    const bad = c.last.opts.filter((o) => o.key !== c.last.right); assert.equal(bad.length, 2);
    const say = bad.map((o) => c.last.wrong(o.key)); say.forEach((x) => lint(x)); assert.notEqual(say[0], say[1]);
  }
  assert.ok(!/ה(ארוכה|קצרה)/.test(JSON.stringify(cards.map((c) => [c.lesson, c.last && c.last.why, c.last && c.last.opts]))), 'the rule in the words of the lesson: the greater / the smaller side');
  Object.entries(TEXT).filter(([k, x]) => k !== 'slider' && typeof x === 'string').map(([, x]) => x).forEach((x) => lint(x));
});
test('the last step: only when no triangle closed; what closes the exercise is true for its numbers', () => {
  for (const c of cards) {
    const g = given(c);
    if (c.kind === 'none') {
      const want = c.last.ask.includes('בדיוק משולש אחד') ? 1 : 2, all = c.last.opts.map((o) => +o.key);
      const n = all.map((BC) => sides({ ...g, BC }).length); assert.deepEqual(n, [0, 2, 1]);
      assert.equal(+c.last.right, all[n.indexOf(want)]);
      assert.ok(all[0] < g.BC && all[1] < g.AB && all[2] > g.AB, 'decided by what is on the screen');
      // not a near miss: clearly longer than the height
      assert.ok(all[1] >= 1.08 * g.AB * Math.sin(g.A * RAD));
      assert.equal(c.lesson, TEXT.lesson.none);
    } else {
      // board #246: no question about the congruence; the closing line says it, and it is true
      assert.equal(c.last, null); const n = sides(g).length, big = g.BC > g.AB;
      assert.equal(c.lesson.includes('שני משולשים שונים') && c.lesson.endsWith('ולכן הנתונים לא מספיקים לחפיפה'), n === 2); assert.equal(c.lesson.includes('רק משולש אחד') && c.lesson.endsWith('ולכן הנתונים מספיקים לחפיפה לפי צ.צ.ז'), n === 1);
      assert.ok(c.lesson.includes(`[[∢A]] נמצאת מול [[BC]], הצלע ${big ? 'הגדולה' : 'הקטנה'} מבין השתיים`));
    }
  }
});
test('the deck: variety, the start, and what a blind tap gets', () => {
  console.log('4-1-e different cards', deckRules(cards, 250));
  about(share(cards, (c) => c.kind === 'two'), 0.4); about(share(cards, (c) => c.kind === 'one'), 0.4); about(share(cards, (c) => c.kind === 'none'), 0.2);
  const three = cards.filter((c) => c.kind !== 'none'), none = cards.filter((c) => c.kind === 'none');
  about(share(three, (c) => c.kind === 'one'), 0.5); about(share(none, (c) => c.last.asked === 'one'), 0.5, 0.05);
  for (const c of cards) { assert.ok(c.online.every((x) => Math.abs(x - c.start) >= 3)); assert.ok(c.start > 0 && c.start < c.n - 1); assert.ok(c.check({ v: c.start, moved: true }, []).msg); }
  about(share(three, (c) => c.start < c.closed[0]), 0.5, 0.05);
  // no triangle closes at an end of the slider; the same two sides close or not, by the angle
  for (const c of three) assert.ok(c.online.every((i) => i >= 1 && i <= c.n - 2), c.sig);
  assert.ok(SETS.none.filter(([c, a]) => SETS.two.some((x) => x[0] === c && x[1] === a)).length >= 2);
  const place = three.reduce((s, c) => s + c.closed.length / c.n, 0) / three.length; console.log('a blind place closes a triangle', place.toFixed(3)); assert.ok(place < 0.07);
  // no fixed place of the slider is right often
  const hits = {}; three.forEach((c) => c.closed.forEach((i) => { hits[i] = (hits[i] || 0) + 1; })); const top = Math.max(...Object.values(hits)) / three.length; console.log('the best fixed place', top.toFixed(3)); assert.ok(top < 0.2);
});
test('a card is quick to make', () => { const d = makeDeck(seeded(7)); d(); const t = performance.now(); for (let i = 0; i < 40; i++) d(); assert.ok((performance.now() - t) / 40 < 30); });
