// qtypes pp-6-1-c "הגדר הכי גדולה": node --test src/topics/parabola-practice/types/big-fence.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  makeDeck, card, HS, STORIES, TEXT, story, labels, area, slips1, slips3, check1, once1, solved1, check2, once2, msg2, solved2, check3, once3, msg3, solved3, NO_X, EMPTY,
} from './big-fence.js';
import { rng } from './pp-kit.js';
import { lint } from './pp-5.testkit.mjs';
import { same } from '../../../components/expr-step/expr-read.js';

const ALL = Object.keys(STORIES).flatMap((s) => HS.map((h) => card(`${s}${h}`, s, h)));
const mathOf = (s) => [...String(s).matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
/** independent of the generator: the length is read from the STORY, the area is counted from the three pieces of fence */
const fromStory = (it) => { const L = Number(mathOf(story(it))[0]); let best = { S: -1 }; for (let i = 0; i <= 50 * L; i++) { const x = i / 100, S = x * (L - x - x); if (S > best.S + 1e-9) best = { x, S }; } return { L, ...best }; };

test('all 55 cards: the best x and the largest area by brute force over the fence of the story', () => {
  assert.equal(new Set(ALL.map((c) => c.sig)).size, 55); assert.equal(new Set(ALL.map(story)).size, 55);
  for (const it of ALL) {
    const t = fromStory(it);
    assert.equal(t.L, it.L); assert.ok(Math.abs(t.x - it.h) < 1e-9 && Math.abs(t.S - it.S) < 1e-6, it.sig);
    for (const v of [it.h, it.far, it.S]) assert.ok(Number.isInteger(v));
    assert.equal(2 * it.h + it.far, it.L); assert.equal(it.h * it.far, it.S);
    assert.deepEqual(check2(it, [String(t.x)]).ok, [true]); assert.deepEqual(check3(it, [String(t.S)]).ok, [true]);
  }
});
test('the deck: the approved example first, never the same length or story twice in a row, all keys different', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const d = makeDeck(rng(seed)), cs = Array.from({ length: 60 }, d);
    assert.equal(cs[0].sig, 'garden|5'); assert.equal(new Set(cs.map((c) => c.key)).size, 60);
    cs.forEach((c, i) => { if (i) assert.ok(c.h !== cs[i - 1].h && c.story !== cs[i - 1].story); });
    assert.equal(new Set(cs.map((c) => c.h)).size, HS.length);
  }
});
test('step 1: any right form counts; every slip has its own line; no line writes the function', () => {
  for (const it of ALL) {
    const { L, h } = it;
    for (const s of [`x(${L}-2x)`, `(${L}-2x)x`, `(${L} − 2x)·x`, `${L}x-2x²`, `${L}x - 2x^2`, `-2x²+${L}x`, `A = x(${L}-2x)`, `=x(${L}-2x)`, `2x(${L / 2}-x)`, `x*(${L}-x-x)`, `-2x(x-${2 * h})`]) assert.deepEqual(check1(it, s), { ok: true }, s);
    const lines = slips1(it).map(([e, line]) => { const r = check1(it, e); assert.deepEqual(r, { ok: false, msg: line }, e); return line; });
    assert.equal(new Set(lines).size, lines.length);
    slips1(it).forEach(([e], i) => { assert.ok(!same(e, area(it))); slips1(it).forEach(([f], j) => assert.ok(i === j || !same(e, f), `${e} ${f}`)); });
    assert.equal(check1(it, String(L)).msg, NO_X);
    for (const s of ['x + 7', `x(${L} - 3x)`, `x(${L} - 2x) + 1`, 'x/3', `${L} - x`, `x(${L + 1} - 2x)`]) {
      const r = check1(it, s); assert.equal(r.ok, false); lint(r.msg);
      const m = /כאשר \[\[x = (\d)\]\] השטח הוא \[\[(-?[\d.]+)\]\]/.exec(r.msg); assert.ok(m, r.msg);
      const x = Number(m[1]); assert.notEqual(Number(m[2]), x * (L - 2 * x));
    }
    for (const t of [...lines, NO_X]) { lint(t); assert.ok(!mathOf(t).some((p) => /x\(|- 2x/.test(p)), t); }
    for (const s of ['', '  ', '=', 'A =']) assert.deepEqual(check1(it, s), { note: EMPTY });
    for (const s of ['x(20', '20y', 'x=5']) assert.ok(check1(it, s).note, s);
  }
});
test('step 2: every line is true and none names the answer', () => {
  for (const it of ALL) for (const t of [-it.h, -3, 0, 1, it.h - 1, it.h + 1, it.h - 0.5, it.h + 0.001, it.far, it.L, it.S, it.L / 3]) {
    if (t === it.h) continue;
    const r = check2(it, [String(t)]); assert.deepEqual(r.ok, [false]); const m = r.msgs[0]; lint(m);
    assert.ok(!mathOf(m).some((p) => p === String(it.h) || p === `x = ${it.h}`), m);
    const v = /השטח הוא \[\[([\d.]+)\]\]/.exec(m);
    if (v) { assert.ok(Math.abs(Number(v[1]) - t * (it.L - 2 * t)) < 1e-2); assert.ok(Number(v[1]) < it.S); }
    if (/גומרות/.test(m)) assert.ok(2 * t >= it.L);
  }
  const it = ALL[0], said = [-5, -1, 10, 4].map((t) => msg2(it, t)); assert.equal(new Set(said).size, 4);
});
test('step 3: every slip has its own line, no two slips give one number, no line names the area', () => {
  for (const it of ALL) {
    const vals = slips3(it).map(([v]) => v); assert.equal(new Set([...vals, it.S]).size, vals.length + 1, it.sig);
    for (const [v, line] of slips3(it)) assert.deepEqual(check3(it, [String(v)]), { ok: [false], msgs: [line] });
    assert.equal(new Set(slips3(it).map(([, l]) => l)).size, vals.length - 1);      // 0 and 8h² are one slip (the power)
    for (const t of [...vals, -it.S, it.S + 1]) { const m = msg3(it, t); lint(m); assert.ok(!mathOf(m).includes(String(it.S)), m); }
    // the powers slip: (−2h)² + Lh and −(2h)² + Lh
    assert.equal((-2 * it.h) ** 2 + it.L * it.h, 8 * it.h ** 2); assert.equal(-((2 * it.h) ** 2) + it.L * it.h, 0);
  }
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
    for (const s of [story(it), ...solved1(it), solved2(it), solved3(it), TEXT.mark, TEXT.ask1, TEXT.ask2, TEXT.ask3, TEXT.lesson]) lint(s);
    const [, f] = /A = (.*)$/.exec(mathOf(solved1(it)[1])[0]); assert.deepEqual(check1(it, f), { ok: true });
    assert.deepEqual([0, 1, 2, 3].map((n) => labels(it, n)), [['x', '?', 'A'], ['x', `${it.L} − 2x`, 'A'], [`${it.h}`, `${it.L} − 2x`, 'A'], [`${it.h}`, `${2 * it.h}`, `A = ${it.S}`]]);
  }
});
