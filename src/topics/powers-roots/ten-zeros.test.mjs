/* node --test src/topics/powers-roots/ten-zeros.test.mjs
   "כמה אפסים בסוף?" (qtypes pr-2-4-f): the numbers exact (BigInt, read back by ./pow-eval.mjs), every condition read
   back from the digits themselves, every card's solutions by brute force, messages true, guessing near chance. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';
import { CARDS, EMIN, EMAX, check, lesson, conds, solutionsOf, makeDeck, cardId, expr, num } from './ten-zeros.js';

const chainOk = (m) => { const p = m.split('=').map((s) => evaluate(s, {})); return p.every((v) => eqQ(v, p[0])); };
const maths = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
const Z = { 'אפס אחד': 1, 'שני אפסים': 2, 'שלושה אפסים': 3, 'ארבעה אפסים': 4, 'חמישה אפסים': 5, 'שישה אפסים': 6, 'שבעה אפסים': 7, 'שמונה אפסים': 8, 'תשעה אפסים': 9 };
// an independent reading of a number's digits
const digitsOf = (a, b) => { let s = ''; let v = 1n; for (let i = 0; i < a; i++) v *= 2n; for (let i = 0; i < b; i++) v *= 5n; s = v.toString(); let z = 0; while (s[s.length - 1 - z] === '0') z++; return { s, z, lead: +s[0], len: s.length }; };
const truth = (it, a, b) => { const f = digitsOf(a, b); return f.z === it.k && (it.kind === 'lead' ? f.lead === it.d : f.len === it.D); };

test('cards: the idea is a card; 1–3 solutions each; no "a = b = k" shortcut; condition words match the card', () => {
  assert.ok(CARDS.some((c) => cardId(c) === 'lead:3:8'));
  assert.deepEqual(solutionsOf({ kind: 'lead', k: 3, d: 8 }), [[6, 3]]);
  assert.ok(CARDS.length >= 20, `${CARDS.length}`);
  for (const it of CARDS) {
    const sol = solutionsOf(it);
    assert.ok(sol.length >= 1 && sol.length <= 3);
    for (const [a, b] of sol) assert.ok(truth(it, a, b));
    if (it.k <= 9) assert.ok(!truth(it, it.k, it.k), cardId(it));
    const [c1, c2] = conds(it);
    cleanText(assert, c1); cleanText(assert, c2);
    const zw = Object.keys(Z).find((w) => c1.endsWith(w));
    assert.equal(Z[zw], it.k);
    if (it.kind === 'lead') { assert.ok(c2.endsWith(`בספרה ${it.d}`)); assert.notEqual(it.d, 1); }
    else assert.ok(c2.includes(it.D === 1 ? 'ספרה אחת' : `${it.D} ספרות`));
  }
});

test('every slider position on every card: right exactly when the digits meet both conditions; messages true', () => {
  const traps = new Set();
  for (const it of CARDS) for (let a = EMIN; a <= EMAX; a++) for (let b = EMIN; b <= EMAX; b++) {
    for (const w of [0, 1]) {
      const r = check(it, a, b, w);
      assert.equal(!!r.ok, truth(it, a, b));
      if (r.ok) continue;
      traps.add(r.trap);
      cleanText(assert, r.msg);
      for (const m of maths(r.msg)) assert.ok(chainOk(m), m);
      const f = digitsOf(a, b);
      assert.ok(r.msg.startsWith(`[[${expr(a, b)} = ${f.s}]]`));
      const zw = /מסתיים ב(.+?), וצריך (.+?)\./.exec(r.msg);
      if (zw) { assert.equal(Z[zw[1]], f.z); assert.notEqual(f.z, it.k); } else assert.equal(f.z, it.k);
      const ld = /מתחיל בספרה (\d), וצריך (\d)/.exec(r.msg);
      if (ld) assert.ok(+ld[1] === f.lead && +ld[2] === it.d && f.lead !== it.d);
      const ln = /יש בו (\d+ ספרות|ספרה אחת), וצריך (\d+)/.exec(r.msg);
      if (ln) assert.ok(parseInt(ln[1], 10) === f.len || (ln[1] === 'ספרה אחת' && f.len === 1));
    }
  }
  assert.deepEqual([...traps].sort(), ['both', 'lead', 'len', 'zeros']);
});

test('lessons: every equality chain exact, the zero count right', () => {
  for (let a = EMIN; a <= EMAX; a++) for (let b = EMIN; b <= EMAX; b++) {
    const t = lesson({ kind: 'lead', k: 1, d: 2 }, a, b);
    cleanText(assert, t);
    for (const m of maths(t)) assert.ok(chainOk(m), m);
    assert.ok(eqQ(evaluate(expr(a, b), {}), evaluate(String(num(a, b)), {})));
  }
});

test('guessing: a random pair wins ≤ 6%; equal exponents (only zeros) never win', () => {
  let hit = 0, all = 0;
  for (const it of CARDS) for (let a = EMIN; a <= EMAX; a++) for (let b = EMIN; b <= EMAX; b++) { all++; if (check(it, a, b).ok) hit++; if (a === b) assert.ok(!check(it, a, b).ok); }
  assert.ok(hit / all <= 0.06, `${hit}/${all}`);
});

test('deck: the idea first, every card in a round, never again within 8', () => {
  const d = makeDeck(seeded(9), { idea: true });
  assert.equal(cardId(d()), 'lead:3:8');
  const ids = [];
  for (let i = 0; i < 300; i++) ids.push(cardId(d()));
  for (let i = 0; i < ids.length; i++) for (let j = Math.max(0, i - 8); j < i; j++) assert.notEqual(ids[i], ids[j]);
  assert.equal(new Set(ids).size, CARDS.length);
});

test('review fix: never "הוא יש בו"; no written ^1 in the formula or the lesson', () => {
  for (const it of CARDS) for (let a = EMIN; a <= EMAX; a++) for (let b = EMIN; b <= EMAX; b++) {
    const r = check(it, a, b, 0); if (r.msg) { assert.ok(!/הוא יש בו/.test(r.msg), r.msg); assert.ok(!/\^1(?!\d)/.test(r.msg), r.msg); }
    const l = lesson(it, a, b); assert.ok(!/\^1(?!\d)/.test(l), l); cleanText(assert, l);
  }
});
