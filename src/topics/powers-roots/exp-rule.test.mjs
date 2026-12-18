/* node --test src/topics/powers-roots/exp-rule.test.mjs
   "כופלים, מחברים או מחסרים?" (qtypes pr-3-2-e): every shown expression is read by an independent exact reader
   (./pow-eval.mjs); exactly ONE of "multiply / add / subtract the exponents" gives it, and that is the card's answer. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, eqQ } from './pow-eval.mjs';
import { CHOICES, FORMS, TRAPS, HIDDEN_ONE, LETTERS, card, draw, deal, wrongText, reveal, TEXT } from './exp-rule.js';
import { longestRun } from './sprint-core.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const OPS = [(a, b) => a * b, (a, b) => a + b, (a, b) => a - b];
const at = (src, v, x) => evaluate(src, { [v]: BigInt(x) });

/** which rules give the shown expression: C · v^op(a, b) at v = 2, 3, 5 (C = its value at v = 1) */
function rulesThatWork(c) {
  const C = at(c.key, c.v, 1);
  return OPS.map((op, i) => [i, op(c.a, c.b)]).filter(([, e]) => [2, 3, 5].every((x) => {
    const lhs = at(c.key, c.v, x);
    const X = BigInt(x) ** BigInt(Math.abs(e));
    const rhs = e >= 0 ? { n: C.n * X, d: C.d } : { n: C.n, d: C.d * X };
    return lhs.n * rhs.d === rhs.n * lhs.d;
  })).map(([i]) => i);
}

test('every form, many numbers: exactly one rule works, it is the answer, and the shown result is right', () => {
  const r = seeded(7);
  let n = 0;
  for (const ans of [0, 1, 2]) for (const trap of [false, true]) for (let i = 0; i < 400; i++) {
    const c = draw(r, ans, trap);
    assert.equal(c.answer, ans);
    assert.ok((trap && TRAPS[ans] ? TRAPS[ans] : FORMS[ans]).includes(c.form));
    assert.deepEqual(rulesThatWork(c), [ans], `${c.key}`);
    for (const x of [2, 3, 7]) assert.ok(eqQ(at(c.key, c.v, x), at(c.res, c.v, x)), `${c.key} = ${c.res}`);
    assert.notEqual(c.a, c.b);
    if (HIDDEN_ONE.has(c.form)) assert.ok(Math.min(c.a, c.b) === 1 && !/\^1(?!\d)/.test(c.key), `hidden 1: ${c.key}`);
    else assert.ok(c.a >= 2 && c.b >= 2);
    if (ans === 2) assert.ok(c.a > c.b);
    assert.equal((c.key.match(/[a-z]/g) || []).every((l) => l === c.v), true, 'one letter per card');
    n++;
  }
  assert.equal(n, 2400);
});

test("the idea's example", () => {
  assert.equal(card('PP', 'x', 5, 2).key, '(x^5)^2');
  assert.equal(card('PP', 'x', 5, 2).answer, 0);
  assert.equal(card('MU', 'x', 5, 2).key, 'x^5 · x^2');
  assert.equal(card('MU', 'x', 5, 2).answer, 1);
  assert.equal(card('DV', 'x', 5, 2).key, 'x^5 ÷ x^2');
  assert.equal(card('DV', 'x', 5, 2).answer, 2);
  assert.equal(CHOICES.join('|'), 'כופלים|מחברים|מחסרים');
});

test('500 rounds: ten cards, no duplicate, each answer 3–4 times, never 4 in a row, every form and letter shows up', () => {
  const forms = new Set(); const letters = new Set();
  for (let seed = 1; seed <= 500; seed++) {
    const round = deal(seeded(seed));
    assert.equal(round.length, 10);
    assert.equal(new Set(round.map((c) => c.key)).size, 10, `seed ${seed}`);
    const cnt = [0, 1, 2].map((a) => round.filter((c) => c.answer === a).length);
    assert.ok(cnt.every((k) => k >= 3 && k <= 4), `seed ${seed} ${cnt}`);
    assert.ok(longestRun(round) <= 3);
    const traps = round.filter((c) => !FORMS[c.answer].includes(c.form)).length;
    assert.ok(traps >= 2 && traps <= 3, `seed ${seed}: ${traps} traps`);
    round.forEach((c) => { forms.add(c.form); letters.add(c.v); });
  }
  assert.equal(forms.size, 11);
  assert.deepEqual([...letters].sort(), [...LETTERS].sort());
});

test('look rules stay near chance: brackets, a coefficient, a fraction', () => {
  const r = seeded(99); const all = [];
  for (let i = 0; i < 300; i++) all.push(...deal(r));
  const share = (f, a) => { const hit = all.filter(f); return hit.filter((c) => c.answer === a).length / hit.length; };
  // a coefficient appears in all three answers
  const coef = all.filter((c) => /\d[a-z]/.test(c.key));
  for (const a of [0, 1, 2]) assert.ok(coef.some((c) => c.answer === a));
  assert.ok(share((c) => /\d[a-z]/.test(c.key), 1) < 0.5);
  // brackets no longer always mean כופלים
  assert.ok(share((c) => c.key.startsWith('('), 0) < 0.9, 'brackets');
  assert.ok(all.some((c) => c.key.startsWith('(') && c.answer === 1));
});

test('messages: one line, start with "לא:", rule + result, no full stop after math, no broken text', () => {
  const r = seeded(3);
  for (let i = 0; i < 1200; i++) {
    const c = draw(r, i % 3, i % 2 === 1);
    const t = wrongText(c);
    assert.ok(t.startsWith('לא, '));
    assert.ok((t.match(/:/g) || []).length <= 1, `one colon: ${t}`);
    assert.ok(!/undefined|NaN| {2}/.test(t), t);
    assert.ok(!/\]\]\./.test(t) && !/\.$/.test(t), t);
    assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length);
    assert.ok(t.includes(['כופלים', 'מחברים', 'מחסרים'][c.answer]));
    assert.ok(t.includes(c.res.replace(/ /g, ' ')));
    assert.ok(reveal(c).endsWith(c.res));
    assert.ok(t.length < 95, `${t.length}: ${t}`);
    if (HIDDEN_ONE.has(c.form)) assert.ok(t.includes(`[[${c.v}]] הוא [[${c.v}^1]]`), t);
    assert.ok(!/\^1(?!\d)/.test(c.res), `no ^1 in ${c.res}`);
  }
  for (const s of Object.values(TEXT)) assert.ok(!/\]\]\./.test(s));
});
