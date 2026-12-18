// node --test src/topics/powers-roots/which-write.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, PAIRS, question, options, why, solvedText, lesson, makeDeck } from './which-write.js';
import { evaluate, eqQ, cleanText, seeded } from './pow-eval.mjs';

test('exactly one of the four writings equals the SHOWN expression (exact, two letter pairs); it has no negative exponent', () => {
  for (const it of ITEMS) for (const L of PAIRS) {
    const o = options(it, L); assert.equal(Object.keys(o).length, 4);
    assert.equal(new Set(Object.values(o)).size, 4);
    for (const [p, q] of [[2n, 3n], [5n, 7n]]) {
      const vars = { [L[0]]: p, [L[1]]: q };
      const want = evaluate(question(it, L), vars);
      for (const [k, s] of Object.entries(o)) assert.equal(eqQ(evaluate(s, vars), want), k === 'R', `${k} ${s} for ${question(it, L)}`);
    }
    assert.ok(!/\^\{?-/.test(o.R));
    for (const k of Object.keys(o)) if (k !== 'R') cleanText(assert, why(it, L, k));
    cleanText(assert, solvedText(it, L));
  }
  cleanText(assert, lesson());
});
test('look rules stay near chance: none of them right on more than half the cards', () => {
  const d = makeDeck(seeded(2)); const N = 6000;
  const rules = {
    oneOnTop: (c) => c.choices.find((x) => x.s.startsWith('{1|')),
    noFraction: (c) => c.choices.find((x) => !x.s.includes('{') && !x.s.startsWith('-')),
    firstLetterOnTop: (c) => c.choices.find((x) => x.s.startsWith(`{${c.L[0]}`)),
    secondLetterOnTop: (c) => c.choices.find((x) => x.s.startsWith(`{${c.L[1]}`)),
    noMinusFirst: (c) => c.choices.find((x) => !x.s.startsWith('-')),
  };
  const hit = Object.fromEntries(Object.keys(rules).map((k) => [k, 0]));
  let pos0 = 0;
  for (let i = 0; i < N; i++) {
    const c = d();
    for (const [k, f] of Object.entries(rules)) { const p = f(c) || c.choices[0]; if (p.key === 'R') hit[k]++; }
    if (c.choices[0].key === 'R') pos0++;
  }
  for (const [k, n] of Object.entries(hit)) assert.ok(n / N <= 0.5, `${k} ${n / N}`);
  assert.ok(Math.abs(pos0 / N - 0.25) < 0.03);
  console.log(`which-write: ${Object.entries(hit).map(([k, n]) => `${k} ${(n / N).toFixed(3)}`).join(', ')}`);
});

test('review fix: N3 "top" names the letter that stayed on top; N4 "drop" and N5 "flip" get the right diagnosis', () => {
  for (const it of ITEMS) for (const L of PAIRS) {
    const [v, w] = L; const o = options(it, L);
    if (it.form === 'N3') { const m = why(it, L, 'top'); assert.ok(m.includes(`ל-[[${v}]]`) && m.includes(`${v}^${it.a}`), m); }
    if (it.form === 'N4') { const m = why(it, L, 'drop'); assert.ok(/נשארת במכנה/.test(m) && !/למחוק את המינוס/.test(m), m); }
    if (it.form === 'N5') { const m = why(it, L, 'flip'); assert.ok(/למחוק את המינוס/.test(m) && m.includes(`${v}^${it.a}`), m); }
    for (const k of Object.keys(o)) if (k !== 'R') cleanText(assert, why(it, L, k));
  }
});
