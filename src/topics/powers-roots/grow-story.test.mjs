/* node --test src/topics/powers-roots/grow-story.test.mjs
   "חיידקים שמכפילים את עצמם" (qtypes pr-1-2-c): every item's math, every message read back by an independent
   evaluator (must be true, never on a right answer), the deck's rules, and how much a guess can win. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  STORIES, IDEA, makeDeck, valueOf, storyOf, checkPower, checkValue, solvedLine, ladder, lesson, TEXT,
} from './grow-story.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* an independent evaluator: numbers, "·", "^" (BigInt) */
function ev(s) {
  return s.split('·').map((f) => {
    const [a, e] = f.trim().split('^');
    if (!/^\d+$/.test(a) || (e !== undefined && !/^\d+$/.test(e))) throw new Error(`bad math ${s}`);
    return e === undefined ? BigInt(a) : BigInt(a) ** BigInt(e);
  }).reduce((x, y) => x * y, 1n);
}
const chain = (m) => { const p = m.split(' = ').map(ev); return p.every((x) => x === p[0]) ? p[0] : null; };
const maths = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
function claims(t) {
  const errs = [];
  for (const m of maths(t)) if (chain(m) === null) errs.push(`false chain ${m}`);
  for (const m of t.matchAll(/\[\[([^\]]*)\]\], ולא \[\[([^\]]*)\]\]/g)) if (chain(m[1]) === chain(m[2])) errs.push(`ולא equal ${m[0]}`);
  for (const m of t.matchAll(/\[\[([^\]]*)\]\] קטן מ-\[\[([^\]]*)\]\]/g)) if (!(chain(m[1]) < chain(m[2]))) errs.push(`not < ${m[0]}`);
  for (const m of t.matchAll(/\[\[([^\]]*)\]\] גדול מ-\[\[([^\]]*)\]\]/g)) if (!(chain(m[1]) > chain(m[2]))) errs.push(`not > ${m[0]}`);
  for (const m of t.matchAll(/\[\[([^\]]*)\]\] אכן שווה ל-\[\[([^\]]*)\]\]/g)) if (chain(m[1]) !== chain(m[2])) errs.push(`not = ${m[0]}`);
  for (const m of t.matchAll(/\[\[([^\]]*)\]\] פירושו \[\[([^\]]*)\]\]/g)) if (chain(m[1]) !== chain(m[2])) errs.push(`פירושו ${m[0]}`);
  if (/\]\]\.\s*\[\[/.test(t)) errs.push(`full stop between two math pieces: ${t}`);
  if (/ {2}|\s[,.:?]/.test(t)) errs.push(`spacing: ${t}`);
  return errs;
}
const ITEMS = STORIES.flatMap((s) => s.ks.map((k) => ({ key: s.key, b: s.b, k })));

test('items: start from one, k ≠ b, value ≤ 1024, no 2⁴, the story names b and asks about k', () => {
  assert.equal(ITEMS.length, 21);
  for (const it of ITEMS) {
    const S = storyOf(it);
    assert.notEqual(it.k, it.b);
    assert.ok(!(it.b === 2 && it.k === 4));
    assert.ok(it.k >= 2 && it.k <= 10 && valueOf(it) <= 1024, `${it.key} ${it.k}`);
    assert.equal(valueOf(it), Number(chain(solvedLine(it))));
    assert.ok(S.q(it.k).includes(String(it.k)));
    if (it.b > 2) assert.ok(S.text.includes(String(it.b)), S.key);
    const L = ladder(it);
    assert.equal(L.length, it.k);
    L.forEach((r, i) => { assert.equal(r.v, it.b ** (i + 1)); if (i) assert.equal(r.v, L[i - 1].v * it.b); });
    assert.deepEqual(claims(lesson(it)), []);
  }
});

test('step 1: right answer in every form; every trap true and never on a right answer', () => {
  const seen = new Set();
  for (const it of ITEMS) {
    for (const [b, e] of [[`${it.b}`, `${it.k}`], [` ${it.b} `, `+${it.k}`], [`‏${it.b}`, `0${it.k}`]]) assert.ok(checkPower(it, b, e).ok);
    for (let x = 1; x <= 1100; x++) for (const e of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      for (const w of [0, 1, 2]) {
        const r = checkPower(it, String(x), String(e), w);
        if (x === it.b && e === it.k) { assert.ok(r.ok); continue; }
        if (x > 12 && x !== valueOf(it)) continue; // the same generic text for every bigger base
        assert.ok(r.msg && !r.ok, `${x}^${e}`);
        seen.add(r.trap);
        assert.deepEqual(claims(r.msg), [], r.msg);
        if (r.trap === 'swap') assert.ok(x === it.k && e === it.b);
        if (r.trap === 'exp') assert.equal(x, it.b);
        if (r.trap === 'base' && w === 0) assert.ok(!maths(r.msg).length); // the 1st try does not give the base
      }
    }
  }
  assert.deepEqual([...seen].sort(), ['base', 'exp', 'swap', 'whole']);
});

test('step 1: notes and empties are not tries', () => {
  const it = { ...IDEA };
  assert.deepEqual(checkPower(it, '', ''), { empty: 'both' });
  assert.equal(checkPower(it, '', '8').empty, 'base');
  assert.equal(checkPower(it, '2', ' ').empty, 'exp');
  assert.equal(checkPower(it, '2.5', '8').note, TEXT.noteInt);
  assert.equal(checkPower(it, '2', 'א').note, TEXT.noteInt);
  assert.equal(checkPower(it, '0', '8').note, TEXT.notePos);
  assert.equal(checkPower(it, '2', '-3').note, TEXT.notePos);
});

test('step 2: right answer in every form; every trap true', () => {
  const seen = new Set();
  for (const it of ITEMS) {
    const a = valueOf(it);
    for (const s of [`${a}`, ` ${a}`, `+${a}`, a >= 1000 ? `${String(a)[0]},${String(a).slice(1)}` : `0${a}`]) assert.ok(checkValue(it, s).ok, s);
    for (let v = 1; v <= 5000; v++) {
      if (v === a) continue;
      for (const w of [0, 1]) {
        const r = checkValue(it, String(v), w);
        assert.ok(r.msg && !r.ok);
        seen.add(r.trap);
        assert.deepEqual(claims(r.msg), [], r.msg);
      }
    }
    assert.equal(checkValue(it, '').empty, true);
    assert.equal(checkValue(it, '1.5').note, TEXT.noteVal);
    assert.equal(checkValue(it, '0').note, TEXT.noteValPos);
  }
  assert.deepEqual([...seen].sort(), ['eval', 'off', 'prod', 'swap']);
});

test('deck: the idea first, never the same story twice in a row, every item in each round', () => {
  for (let s = 1; s <= 40; s++) {
    const d = makeDeck(seeded(s), { idea: s % 2 === 0 });
    let prev = null;
    const got = [];
    for (let i = 0; i < 84; i++) {
      const it = d();
      if (i === 0 && s % 2 === 0) assert.deepEqual(it, { ...IDEA });
      if (prev) assert.ok(!(prev.key === it.key && prev.k === it.k), 'same card twice in a row');
      got.push(`${it.key}${it.k}`);
      prev = it;
    }
    assert.equal(new Set(got).size, ITEMS.length);
  }
  // story repeats in a row: rare (only when the bag's tail holds one story)
  const d = makeDeck(seeded(7));
  let same = 0; let p = d();
  for (let i = 0; i < 2100; i++) { const it = d(); if (it.key === p.key) same++; p = it; }
  assert.ok(same / 2100 < 0.06, `same story in a row ${same}`);
});

test('anti-guessing: a guess almost never wins', () => {
  // step 1: two boxes; a guess of base among 2–5 and exponent among 2–10 = 1/36 at best, and the story names b
  // step 2: a whole number; the best fixed guess (64) wins on 3 of 21 items, one try
  const counts = {};
  for (const it of ITEMS) counts[valueOf(it)] = (counts[valueOf(it)] || 0) + 1;
  const best = Math.max(...Object.values(counts));
  assert.ok(best / ITEMS.length <= 3 / 21, `value guess ${best}/${ITEMS.length}`);
});
