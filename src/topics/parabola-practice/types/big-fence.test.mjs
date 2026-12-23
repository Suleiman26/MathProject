// qtypes pp-6-1-c "הגדר הכי גדולה": node --test src/topics/parabola-practice/types/big-fence.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  makeDeck, card, HS, hsOf, STORIES, TEXT, mark, ask1, story, labels, area, slips1, slips3, check1, once1, solved1, check2, once2, msg2, solved2, check3, once3, msg3, solved3, NO_X, EMPTY,
} from './big-fence.js';
import { rng } from './pp-kit.js';
import { lint } from './pp-5.testkit.mjs';
import { same } from '../../../components/expr-step/expr-read.js';

const ALL = [2, 3].flatMap((k) => Object.keys(STORIES).flatMap((s) => hsOf(k, s).map((h) => card(`${k}${s}${h}`, s, h, k))));
const mathOf = (s) => [...String(s).matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
/** independent of the generator: the length and the number of pieces are read from the STORY, the area is counted piece by piece */
const fromStory = (it) => {
  const t = story(it), L = Number(mathOf(t)[0]), split = /לשני חלקים/.test(t);
  let best = { S: -1 };
  for (let i = 0; i <= 50 * L; i++) { const x = i / 100, S = x * (L - x - x - (split ? x : 0)); if (S > best.S + 1e-9) best = { x, S }; }
  return { L, ...best };
};

test('all 74 cards: the best x and the largest area by brute force over the fence of the story', () => {
  assert.deepEqual([2, 3].map((k) => ALL.filter((c) => c.k === k).length), [46, 28]);
  assert.equal(new Set(ALL.map((c) => c.sig)).size, 74); assert.equal(new Set(ALL.map(story)).size, 74);
  for (const it of ALL) {
    const t = fromStory(it);
    assert.equal(t.L, it.L); assert.ok(Math.abs(t.x - it.h) < 1e-9 && Math.abs(t.S - it.S) < 1e-6, it.sig);
    for (const v of [it.h, it.far, it.S]) assert.ok(Number.isInteger(v));
    assert.equal(it.k * it.h + it.far, it.L); assert.equal(it.h * it.far, it.S);
    assert.ok(it.L <= 54 || ['dogs', 'sheep'].includes(it.story), it.sig);
    assert.deepEqual(check2(it, [String(t.x)]).ok, [true]); assert.deepEqual(check3(it, [String(t.S)]).ok, [true]);
  }
});
test('the deck: the approved example first, both shapes in the first 3 cards, the shape cannot be guessed, no story / length / x twice in a row', () => {
  let turns = 0, all = 0, k3 = 0; const seen = new Set();
  for (let seed = 1; seed <= 300; seed++) {
    const d = makeDeck(rng(seed)), cs = Array.from({ length: 60 }, d);
    assert.equal(cs[0].sig, 'garden|5'); assert.equal(new Set(cs.map((c) => c.key)).size, 60);
    assert.ok(cs.slice(0, 3).some((c) => c.k === 3));
    cs.forEach((c, i) => {
      seen.add(c.sig); k3 += c.k === 3; if (!i) return;
      const p = cs[i - 1]; all += 1; turns += c.k !== p.k;
      assert.ok(c.h !== p.h && c.L !== p.L && c.story !== p.story);
      if (i > 2) assert.ok(new Set(cs.slice(i - 3, i + 1).map((q) => q.k)).size === 2);
    });
  }
  console.log(`  pp-6-1-c: split fence on ${(100 * k3 / 18000).toFixed(1)}% of the cards, shape changes ${(100 * turns / all).toFixed(1)}%`);
  assert.ok(turns / all > 0.45 && turns / all < 0.62); assert.ok(k3 / 18000 > 0.45 && k3 / 18000 < 0.55);
  assert.equal(seen.size, 74);
});
test('step 1: any right form counts; every slip has its own line; no line writes the function', () => {
  for (const it of ALL) {
    const { L, h, k } = it;
    for (const s of [`x(${L}-${k}x)`, `(${L}-${k}x)x`, `(${L} − ${k}x)·x`, `${L}x-${k}x²`, `${L}x - ${k}x^2`, `-${k}x²+${L}x`, `A = x(${L}-${k}x)`, `=x(${L}-${k}x)`, `${k}x(${2 * h}-x)`, `x*(${L}${'-x'.repeat(k)})`, `-${k}x(x-${2 * h})`]) assert.deepEqual(check1(it, s), { ok: true }, s);
    const lines = slips1(it).map(([e, line]) => { const r = check1(it, e); assert.deepEqual(r, { ok: false, msg: line }, e); return line; });
    assert.equal(new Set(lines).size, lines.length);
    slips1(it).forEach(([e], i) => { assert.ok(!same(e, area(it))); slips1(it).forEach(([f], j) => assert.ok(i === j || !same(e, f), `${e} ${f}`)); });
    assert.equal(check1(it, String(L)).msg, NO_X);
    for (const s of ['x + 7', `x(${L} - ${k + 1 + (k === 2 ? 0 : 1)}x)`, `x(${L} - ${k}x) + 1`, 'x/3', `${L} - x`, `x(${L + 1} - ${k}x)`]) {
      const r = check1(it, s); assert.equal(r.ok, false); lint(r.msg);
      const m = /כאשר \[\[x = (\d)\]\] השטח הוא \[\[(-?[\d.]+)\]\]/.exec(r.msg); assert.ok(m, r.msg);
      const x = Number(m[1]); assert.notEqual(Number(m[2]), x * (L - k * x));
    }
    for (const t of [...lines, NO_X]) { lint(t); assert.ok(!mathOf(t).some((p) => /x\(|- [23]x/.test(p)), t); }
    for (const s of ['', '  ', '=', 'A =']) assert.deepEqual(check1(it, s), { note: EMPTY });
    for (const s of ['x(20', '20y', 'x=5']) assert.ok(check1(it, s).note, s);
  }
});
test('step 1, the fence in the middle: its line sends back to the picture and never says how many; "two sides" appears only where it is true', () => {
  for (const it of ALL) {
    const forgot = check1(it, `x(${it.L} - 2x)`);
    if (it.k === 2) { assert.deepEqual(forgot, { ok: true }); continue; }
    assert.match(forgot.msg, /בדקו בציור/); assert.ok(!/שלוש|[^\d]3[^\d]/.test(forgot.msg), forgot.msg);
    assert.equal(msg3(it, 4 * it.h * it.h), forgot.msg);                    // the same slip, seen again in step 3: h(L − 2h) = 4h²
    assert.equal(it.h * (it.L - 2 * it.h), 4 * it.h * it.h);
    for (const t of [mark(it), solved2(it), msg2(it, it.L / 3), msg2(it, it.L)]) assert.match(t, /שלוש(ה|ת)/);
    assert.ok(!slips1(it).some(([, l]) => /-2x|2x/.test(l)));
  }
});
test('step 2: every line is true and none names the answer', () => {
  for (const it of ALL) for (const t of [-it.h, -3, 0, 1, it.h - 1, it.h + 1, it.h - 0.5, it.h + 0.001, 2 * it.h, 2 * it.h + 1, it.far, it.L, it.S, it.L / 3, it.L / 4, it.L / 6]) {
    if (t === it.h) continue;
    const r = check2(it, [String(t)]); assert.deepEqual(r.ok, [false]); const m = r.msgs[0]; lint(m);
    assert.ok(!mathOf(m).some((p) => p === String(it.h) || p === `x = ${it.h}`), m);
    const v = /השטח הוא \[\[([\d.]+)\]\]/.exec(m), need = it.k * t;
    if (v) { assert.ok(need < it.L); assert.ok(Math.abs(Number(v[1]) - t * (it.L - need)) < 1e-2); assert.ok(Number(v[1]) < it.S); }
    assert.equal(/גומר(ות|ים) את כל הגדר/.test(m), need === it.L, `${it.sig} ${t} ${m}`);
    assert.equal(/מטרים של גדר, ויש רק/.test(m), need > it.L, `${it.sig} ${t} ${m}`);
    if (need > it.L) { const [a, b, L] = mathOf(m).map(Number); assert.ok(Math.abs(it.k * a - b) < 0.02 && b > L && L === it.L, m); }
  }
  for (const it of [ALL[0], ALL.find((c) => c.k === 3)]) assert.equal(new Set([-it.h, -1, 2 * it.h, it.L, it.h - 1].map((t) => msg2(it, t))).size, 5);
  assert.equal(msg2(ALL[0], 20), 'שתי צלעות של [[20]] מטרים צריכות [[40]] מטרים של גדר, ויש רק [[20]]');
});
test('step 3: every slip has its own line, no two slips give one number, no line names the area', () => {
  for (const it of ALL) {
    const { h, L, k, S } = it, vals = slips3(it).map(([v]) => v); assert.equal(new Set([...vals, S]).size, vals.length + 1, it.sig);
    for (const [v, line] of slips3(it)) assert.deepEqual(check3(it, [String(v)]), { ok: [false], msgs: [line] });
    assert.equal(new Set(slips3(it).map(([, l]) => l)).size, vals.length - (k === 2 ? 1 : 0));      // k = 2: 0 and 8h² are one slip (the power)
    for (const t of [...vals, -S, 0, S + 1]) { const m = msg3(it, t); lint(m); assert.ok(!mathOf(m).includes(String(S)), m); }
    // where the numbers come from: x, far, x + far, L, x·x, one piece only, x·L, the power slip (−kh)² + Lh
    for (const v of [h, L - k * h, h + (L - k * h), L, h * h, h * (L - h), h * L, (-k * h) ** 2 + L * h]) assert.ok(vals.includes(v), `${it.sig} ${v}`);
  }
  assert.equal(new Set([6, 18, 24, 36, 36]).size, 4);      // why h = 6 is left out for k = 3: L = 36 = h²
  assert.ok(!HS[3].includes(6));
});
test('the same wrong answer again is a note, not a new try; an empty box is not a try', () => {
  const it = card('q', 'coop', 6), other = card('q', 'coop', 6);
  assert.equal(once1(it, 'x(24-x)').ok, false); assert.match(once1(it, 'x(24 - x)').note, /כבר בדקתם/); assert.equal(once1(other, 'x(24-x)').ok, false);
  assert.deepEqual(once1(it, ''), { note: EMPTY }); assert.deepEqual(once1(it, 'x(24-2x)'), { ok: true });
  assert.deepEqual(once2(it, ['4']).ok, [false]); assert.ok(once2(it, ['4']).note); for (const f of [once2, once3]) assert.deepEqual(f(it, ['']), { missing: [0], note: EMPTY });
  assert.deepEqual(once3(it, ['4']).ok, [false]); assert.ok(once3(it, ['4']).note); assert.ok(check3(it, ['א']).note);
});
test('texts and the words on the picture', () => {
  for (const it of ALL) {
    const { k, L, h, S } = it;
    for (const s of [story(it), ...solved1(it), solved2(it), solved3(it), mark(it), ask1(it), TEXT.ask2, TEXT.ask3, TEXT.lesson]) lint(s);
    assert.equal(/מחלקת/.test(story(it)), k === 3); assert.ok(!/לפינה/.test(story(it)));
    const [, f] = /A = (.*)$/.exec(mathOf(solved1(it)[1])[0]); assert.deepEqual(check1(it, f), { ok: true });
    const A = k === 2 ? ['A', `A = ${S}`] : ['', ''];
    assert.deepEqual([0, 1, 2, 3].map((n) => labels(it, n)), [['x', '?', A[0]], ['x', `${L} − ${k}x`, A[0]], [`${h}`, `${L} − ${k}x`, A[0]], [`${h}`, `${k * h}`, A[1]]]);
  }
});
