// node --test src/topics/equation-solver/dataPlan.test.mjs   (qtypes es-5-2-c "חבילת הגלישה")
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeR, seeded } from '../new/core.js';
import { make, deck, checkEq, checkX, KINDS, ASK, ASK2, LABELS } from './dataPlan.js';
import { pickEquation } from '../../components/eqbox/solve-steps.js';

const R = makeR(seeded(5252));
const close = (u, v) => Math.abs(u - v) < 1e-9;
const T10 = (v) => Math.round(v * 10);
const numsOf = (s) => [...s.matchAll(/\[\[(-?\d+(?:\.\d+)?)\]\]/g)].map((m) => Number(m[1]));

/* the answer from the STORY's own words, day by day in tenths of a GB, without the module's formulas */
function solveStory(ex) {
  const [first, ask] = ex.story, [P, start, daily] = numsOf(first).map(T10), [goal] = numsOf(ask).map(T10);
  let used = /כבר ניצל/.test(first) ? start : P - start, day = 0;
  assert.ok(/כבר ניצל/.test(first) || /נשארו ל/.test(first), first);
  const over = () => (/תיגמר/.test(ask) ? used === P : /יישארו/.test(ask) ? P - used === goal : used === goal);
  while (!over()) { used += daily; day++; assert.ok(used <= P && day < 100, `${ex.key} never gets there`); }
  return day;
}

test('stories: solved day by day from the text; the model equation and its forms are accepted', () => {
  const kinds = {};
  for (let i = 0; i < 6000; i++) {
    const ex = make(R);
    kinds[ex.kind] = (kinds[ex.kind] || 0) + 1;
    const { P, U, r, x0, L, T, S, W } = ex;
    assert.equal(solveStory(ex), x0, ex.key);
    assert.ok(Number.isInteger(x0) && x0 >= 3 && x0 <= 30);
    assert.ok(U >= 2 && close(S, P - U) && close(W, U + r * x0) && W <= P + 1e-9);
    for (const v of [U, S, W, L ?? 1, T ?? 1]) assert.ok(v >= 1 && Number.isInteger(Math.round(v * 20) / 10), `${v} is whole or a half: ${ex.key}`);
    const ok = (s) => assert.ok(checkEq(s, ex).ok, `${s} for ${ex.key}: ${checkEq(s, ex).msg}`);
    ok(ex.eq);
    const c = 10 * r, goalUsed = ex.kind === 'left' || ex.kind === 'now' ? P - L : ex.target;
    ok(`${U} + ${r}x = ${goalUsed}`); ok(`${r}*x + ${U} = ${goalUsed}`); ok(`${goalUsed} = ${U} + x*${r}`);
    ok(`${r}x = ${goalUsed} - ${U}`); ok(`${goalUsed} - ${r}x = ${U}`); ok(`${Math.round(c)}x + ${10 * U} = ${10 * goalUsed}`);
    ok(`2(${U} + ${r}x) = ${2 * goalUsed}`); ok(`${P} - ${U} - ${r}x = ${P - goalUsed}`); ok(`${S} - ${r}x = ${P - goalUsed}`); ok(`${S} = ${r}x + ${P - goalUsed}`);
    assert.ok(checkX(String(x0), ex).ok); assert.ok(checkX(`x = ${x0}`, ex).ok);
  }
  for (const k of Object.keys(KINDS)) assert.ok(kinds[k] > 700, JSON.stringify(kinds));
});

test('an equation that only happens to have the right root does not pass, and is not counted as a mistake', () => {
  let n = 0, all = 0;
  for (let i = 0; i < 3000; i++) {
    const ex = make(R), { x0, r } = ex;
    for (const [s, a] of [[`x + 1 = ${x0 + 1}`, 1], [`3x = ${3 * x0}`, 3], [`7x - 2 = ${7 * x0 - 2}`, 7], [`2x + 3 = ${2 * x0 + 3}`, 2], [`x + x0 = ${2 * x0}`.replace('x0', x0), 1]]) {
      if (close(a, r)) continue;
      const c = checkEq(s, ex); all++;
      if (!c.ok) { assert.ok(c.format, c.msg); continue; }
      // passed: divided by a/r it is one of the story's own equations, number by number
      const k = a / r, two = [...s.matchAll(/(?<![\dx.])\d+(?![\dx])/g)].map((m) => m[0] / k), L0 = ex.P - ex.W;
      const own = [[ex.U, ex.W], [ex.S, L0], [ex.P, ex.U]].some(([p, q]) => (close(two[0], p) && close(two[1], q)) || (close(two[0], q) && close(two[1], p)));
      assert.ok(own, `${s} passed for ${ex.key}`); n++;
    }
  }
  assert.ok(n / all < 0.01, `${n} of ${all}`);
});

test('traps get their own message, and the message is true; wrong never passes', () => {
  for (let i = 0; i < 4000; i++) {
    const ex = make(R);
    const { U, r, target, L, x0, P, S } = ex;
    const no = (s, re) => { const c = checkEq(s, ex); assert.ok(!c.ok && !c.format && re.test(c.msg), `${ex.key} ${s}: ${c.msg}`); };
    if (ex.kind === 'now') {
      no(`${S} + ${r}x = ${L}`, /מחסירים/); no(`${P} - ${r}x = ${L}`, /בהתחלה/); no(`${r}x = ${L}`, /מה שיישאר/); no(`${S} - ${r}x = 0`, /לא יישאר כלום/);
    } else no(`${r}x = ${target}`, /כבר/);
    if (ex.kind === 'left') no(`${U} + ${r}x = ${L}`, /מה שנשאר/);
    assert.ok(checkEq(`x = ${x0}`, ex).format);
    assert.ok(checkEq('5 = 5', ex).format);
    const all = checkEq(`${r}x + ${U} = ${U} + ${r}x`, ex);
    assert.ok(!all.ok && /לכל/.test(all.msg));
    for (const v of [x0 + 1, x0 - 1, x0 + 0.5, -x0, 0]) {
      const c = checkX(String(v), ex); assert.ok(!c.ok);
      const m = /\[\[(\S+) ([+-]) (\S+) \* (\S+) = (-?[\d.]+)\]\]/.exec(c.msg);     // "50 - 1.5 * 6 = 41" in a message is right
      if (m) assert.ok(Math.abs((m[2] === '+' ? +m[1] + m[3] * m[4] : m[1] - m[3] * m[4]) - m[5]) < 0.001, c.msg);
    }
    assert.ok(checkX('abc', ex).format); assert.ok(checkX('', ex).format);
  }
});

test('the numbers are varied (board #221)', () => {
  const d = deck(seeded(7)), cards = Array.from({ length: 300 }, () => d());
  for (let i = 1; i < cards.length; i++) for (const o of cards.slice(Math.max(0, i - 5), i)) {
    for (const k of ['P', 'r', 'x0', 'name']) assert.notEqual(o[k], cards[i][k], `${k} again within 5 cards`);
  }
  for (let i = 2; i < cards.length; i++) assert.ok(new Set(cards.slice(i - 2, i + 1).map((c) => c.kind)).size === 3);
  const kinds = (k, n) => new Set(cards.slice(0, n).map((c) => c[k])).size;
  assert.ok(kinds('P', 30) >= 15 && kinds('r', 30) >= 12 && kinds('x0', 30) >= 14, `${kinds('P', 30)} ${kinds('r', 30)} ${kinds('x0', 30)}`);
  assert.equal(new Set(cards.map((c) => c.key)).size > 290, true);
  // another first card on another visit
  assert.ok(new Set(Array.from({ length: 40 }, (_, s) => deck(seeded(s + 1))().key)).size > 30);
});

test('the step-by-step tool takes the equation of every card', () => {
  for (let i = 0; i < 1500; i++) { const ex = make(R), p = pickEquation(ex.eq, ex.eq); assert.ok(p && p.own, ex.eq); }
});

test('texts: no full stop right after math, solution lines add up', () => {
  const all = [ASK, ASK2, ...Object.values(LABELS)];
  for (let i = 0; i < 600; i++) {
    const ex = make(R);
    all.push(...ex.story, ex.ask1, ...ex.steps, ex.win, checkX(String(ex.x0 + 1), ex).msg, checkX('-2', ex).msg, checkEq(`${ex.r}x = ${ex.target}`, ex).msg, checkEq('2x = 1', ex).msg, checkEq(`x + 1 = ${ex.x0 + 1}`, ex).msg);
    for (const s of [...ex.steps, ex.win]) for (const m of s.matchAll(/\[\[([\d.]+) ([+-]) ([\d.]+)(?: \* ([\d.]+))? = ([\d.]+)\]\]/g)) {
      const b = m[3] * (m[4] || 1); assert.ok(close(m[2] === '+' ? +m[1] + b : m[1] - b, +m[5]), s);
    }
  }
  for (const s of all) if (s) { assert.ok(!/\]\]\./.test(s), s); assert.ok(!/undefined|NaN|null/.test(s), s); }
});
