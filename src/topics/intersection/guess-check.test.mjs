// qtypes ix-1-1-d "קודם מנחשים, אחר כך בודקים": node --test src/topics/intersection/guess-check.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, FIXED, TEXT, OPTS, step1, proof, proofHead, eqs2, step2, why2 } from './guess-check.js';
import { checkGraph } from '../../components/graph/graph-testkit.mjs';
import { cards, deckRules, ok, pc, pieces, yOf, seeded, fx } from './more-testkit.mjs';

test('step 1: the drawn lines meet at the answer only; messages true', () => {
  const out = checkGraph({
    makeDeck: () => makeDeck(seeded(51)),
    spec: (it) => {
      const p = step1(it), on = (q) => p.given.filter((l) => l.m * q[0] + l.b === q[1]).length;
      return { p, right: ([q]) => on(q) === 2, truth: (m, q) => pieces(m)[0] === `(${q[0]}, ${q[1]})` && (/רק על אחד/.test(m) ? on(q) === 1 : on(q) === 0), says: [`(${it.at[0]}, ${it.at[1]})`] };
    },
  });
  console.log('  ix-1-1-d', JSON.stringify(out)); assert.ok(out.cards > 1500 && out.bestConstant < 8);
});
test('the equations are the drawn lines; step 2 is read from the text; 25% each; no shortcut', () => {
  const N = 6000, cs = cards(makeDeck, 52, N), kinds = {}, rule = { meetIsBoth: 0, signs: 0 };
  for (const it of cs) {
    const p = step1(it);
    for (const e of eqs2(it)) assert.ok(!proof(it).some((q) => q.eq === e.eq), 'a line of step 2 is already on the screen');
    proof(it).forEach((e, i) => {
      const f = yOf(e.eq); for (const x of [-2, 0, 3]) assert.equal(f(x), p.given[i].m * x + p.given[i].b);
      const [sub, y] = e.sub.split(' = '); assert.equal(fx(sub.replace(/·/g, '*'))(0), Number(y)); assert.equal(Number(y), it.at[1]); assert.equal(f(it.at[0]), it.at[1]); ok(`[[${e.eq}]]`); ok(`[[${e.sub}]]`);
    });
    const s = step2(it), [x, y] = /\((-?\d+), (-?\d+)\)/.exec(s.ask).slice(1).map(Number), [a, b] = eqs2(it).map((e) => yOf(e.eq)(x));
    const right = a === y ? (b === y ? 'both' : 'first') : b === y ? 'second' : 'none'; assert.equal(s.right, right); kinds[right] = (kinds[right] || 0) + 1;
    assert.deepEqual(pieces(why2(it)), [`x = ${x}`, `${y}`, 'y']); assert.match(why2(it), { both: /שתי המשוואות/, first: /רק המשוואה הראשונה/, second: /רק המשוואה השנייה/, none: /אף משוואה לא/ }[right]);
    eqs2(it).forEach((e, i) => { const [l, v] = e.sub.split(' = '); assert.equal(fx(l.replace(/·/g, '*'))(0), Number(v)); assert.equal(Number(v), [a, b][i]); assert.equal(e.on, Number(v) === y); ok(`[[${e.sub}]]`); });
    if ((a === b ? 'both' : null) === right) rule.meetIsBoth++; if (a === b) rule.signs++;
    for (const t of [TEXT.head, p.ask, p.solved, proofHead(it), TEXT.same, s.ask, s.why, TEXT.lesson, ...eqs2(it).map((e) => `[[${e.eq}]]`)]) ok(t);
  }
  console.log('  ix-1-1-d kinds %', JSON.stringify(Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, +pc(v, N).toFixed(1)]))), '"equal → both" right', pc(rule.meetIsBoth, rule.signs).toFixed(0), '%');
  for (const o of OPTS) { ok(o.text); assert.ok(Math.abs(pc(kinds[o.key], N) - 25) < 2); }
  deckRules(makeDeck, [FIXED[0]('k').sig]);
});
