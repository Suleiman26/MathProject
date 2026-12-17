// node --test src/topics/equation-solver/road.test.mjs   (qtypes es-5-2-e "המפגש על הכביש")
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeR, seeded } from '../new/core.js';
import { make, deck, FIRST, at, checkT, readTime, readGuess, hm, STEP, SETTINGS, ASK, ASK1, ASK2, ASK3, LABELS } from './road.js';

const R = makeR(seeded(5252));
const close = (u, v) => Math.abs(u - v) < 1e-9;

test('the story numbers: v1·t0 + v2·t0 = D, t0 on quarters, about half off the slider grid', () => {
  let off = 0; const sets = {};
  for (let i = 0; i < 5000; i++) {
    const ex = make(R);
    sets[ex.setting] = (sets[ex.setting] || 0) + 1;
    assert.ok(close(ex.v1 * ex.t0 + ex.v2 * ex.t0, ex.D), ex.key);
    assert.ok(Number.isInteger(ex.D) && close(ex.t0 * 4, Math.round(ex.t0 * 4)) && ex.t0 >= 0.5 && ex.t0 <= 4, ex.key);
    if (!close(ex.t0 / STEP, Math.round(ex.t0 / STEP))) off++;
    assert.ok(ex.tMax > ex.t0 && ex.tMax <= 5);
    assert.ok(at(ex.t0, ex).met); assert.ok(!at(ex.t0 - 0.25, ex).met && at(ex.t0 - 0.25, ex).gap > 0); assert.ok(at(ex.t0 + 0.25, ex).past);
    assert.ok(checkT(String(ex.t0), ex).ok);
    // the slider (half hours) alone never shows the meeting for an off-grid time
    if (!close(ex.t0 / STEP, Math.round(ex.t0 / STEP))) for (let t = 0; t <= ex.tMax; t += STEP) assert.ok(!at(t, ex).met);
  }
  assert.ok(off > 2200 && off < 2800, `off grid ${off}`);
  for (const s of Object.keys(SETTINGS)) assert.ok(sets[s] > 600, JSON.stringify(sets));
});

test('checkT: forms of the right answer, traps, wrong never passes', () => {
  const f = FIRST();
  for (const s of ['2', ' 2 ', 't = 2', '4/2', '2 שעות']) assert.ok(checkT(s, f).ok, s);
  assert.equal(readTime('1 3/4'), 1.75); assert.equal(readTime('7/4'), 1.75); assert.equal(readTime('.5'), 0.5);
  assert.ok(/לבד/.test(checkT('3.75', f).msg)); // 300 / 80
  assert.ok(/לבד/.test(checkT(String(300 / 70), f).msg));
  assert.ok(/דקות/.test(checkT('120', f).msg));
  assert.ok(/לא מחסירים/.test(checkT('30', f).msg));
  assert.ok(/פחות/.test(checkT('1.5', f).msg)); assert.ok(/יותר/.test(checkT('2.5', f).msg));
  assert.ok(checkT('', f).format); assert.ok(checkT('abc', f).format);
  for (let i = 0; i < 3000; i++) {
    const ex = make(R);
    for (const v of [ex.t0 + 0.25, ex.t0 - 0.25, ex.t0 + 0.5, ex.D / ex.v1]) assert.ok(!checkT(String(v), ex).ok, `${ex.key} ${v}`);
  }
});

test('the guess and helpers', () => {
  const f = FIRST();
  assert.equal(readGuess('3', f).start, 3); assert.equal(readGuess('1.2', f).start, 1); assert.equal(readGuess('9', f).start, f.tMax);
  assert.ok(!readGuess('', f).ok); assert.ok(!readGuess('x', f).ok); assert.ok(!readGuess('30', f).ok);
  assert.equal(hm(1.75), 'שעה ו-[[45]] דקות'); assert.equal(hm(0.75), '[[45]] דקות'); assert.equal(hm(2.25), 'שעתיים ו-[[15]] דקות'); assert.equal(hm(3.5), '[[3]] שעות ו-[[30]] דקות');
  const d = deck(seeded(11)); const keys = [];
  for (let i = 0; i < 300; i++) keys.push(d().key);
  assert.equal(keys[0], f.key);
  for (let i = 1; i < keys.length; i++) assert.ok(!keys.slice(Math.max(0, i - 10), i).includes(keys[i]));
});

test('texts: no full stop right after math', () => {
  const all = [ASK, ASK1, ASK2, ASK3, ...Object.values(LABELS)];
  for (let i = 0; i < 400; i++) {
    const ex = make(R);
    all.push(...ex.story, ...ex.steps, ex.win, checkT(String(ex.t0 + 0.5), ex).msg, checkT(String(ex.D / ex.v1), ex).msg, checkT(String(ex.t0 * 60), ex).msg);
  }
  for (const s of all) assert.ok(!/\]\]\./.test(s), s);
});
