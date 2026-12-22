/* qtypes ea-7-3-e: node --test src/topics/equations-advanced/how-factors.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, why, FIRST, TEXT, BOXES } from './how-factors.js';
import { seeded } from './more-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';
import { calc, sidesAt, sameExpr, pieces, splitsOf, listed } from './match-testkit.mjs';

const coef = (t) => { const f = (x) => { const [l, r] = sidesAt(t, x); return l - r; }; const c = f(0); return [(f(1) + f(-1)) / 2 - c, (f(1) - f(-1)) / 2, c]; };
/** every box a card fits, each by its own test (it must be exactly one) */
function fits(t) {
  const [a, b, c] = coef(t); assert.equal(a, 1, t);
  const roots = []; for (let m = -20; m <= 20; m++) for (let n = m; n <= 20; n++) if (m + n === b && m * n === c) roots.push([m, n]);
  assert.equal(roots.length, 1, t); const [m, n] = roots[0], three = b !== 0 && c !== 0;
  return [c === 0 && b !== 0 && 'CF', b === 0 && c < 0 && Number.isInteger(Math.sqrt(-c)) && 'DS', three && m === n && 'SQ', three && m !== n && 'TR'].filter(Boolean);
}
const boxOf = (t) => { const f = fits(t); assert.equal(f.length, 1, `${t} fits ${f}`); return f[0]; };
const free = (t) => /(^|[-+=] )-?\d+(?![\dx^])/.test(t), x1 = (t) => /x(?!\^)/.test(t), sq = (t) => [...t.matchAll(/(?<![\d^])(\d+)(?![\dx])/g)].some((m) => Number.isInteger(Math.sqrt(+m[1])));

test('4000 rounds: every card fits exactly one box, reasons, shortcuts', () => {
  const out = checkDeck({
    makeDeck: () => makeDeck(seeded(11)), spec, boxOf, n: 4000,
    rules: {
      'what is seen: no number → common, no x → squares, both → trinomial': (t) => (!free(t) ? 'CF' : !x1(t) ? 'DS' : 'TR'),
      'the same, a square number → brackets squared': (t) => (!free(t) ? 'CF' : !x1(t) ? 'DS' : sq(t) ? 'SQ' : 'TR'),
      'no x → squares, else trinomial': (t) => (!x1(t) ? 'DS' : 'TR'),
      'an even number next to x and a square number → brackets squared': (t) => (sq(t) && /[02468]x(?!\^)/.test(t) ? 'SQ' : null),
      'a minus before the number → squares': (t) => (/- \d+(?!\d*x)/.test(t) ? 'DS' : null),
    },
  });
  assert.ok(out.empty > 0.2);
});
test('the reason is true for the card and the chosen box', () => {
  const deal = makeDeck(seeded(9)), seen = new Set();
  for (let i = 0; i < 2500; i++) for (const c of deal().cards) {
    const [, b, k] = coef(c.math);
    assert.ok(sameExpr(c.note.slice(2, -2).replace(' = 0', ''), `x^2 + ${b < 0 ? `(-${-b})` : b}x + ${k < 0 ? `(-${-k})` : k}`), c.note);
    for (const { id } of BOXES) {
      if (id === c.box) continue;
      const w = why(c, id), p = pieces(w); lint(w);
      assert.deepEqual(coef(p[0]), [1, b, k], w);
      const say = w.split('\n')[1]; seen.add(`${c.box}-${id}`);
      if (/^יש מספר חופשי/.test(say)) assert.notEqual(k, 0);
      else if (/^אחרי/.test(say)) assert.ok(k === 0 && b !== 0);
      else if (/^יש גם איבר/.test(say)) assert.ok(k !== 0 && b !== 0 && calc(p[1].replace(/^-x/, '-1x').replace(/^-/, '0 - '), 1) === b, w);
      else if (/^אין מספר חופשי/.test(say)) assert.equal(k, 0); else if (/^אין איבר אמצעי/.test(say)) assert.equal(b, 0);
      else if (/^יש רק שני/.test(say)) assert.ok(b === 0 || k === 0);
      else { assert.match(say, /^שני המספרים שהמכפלה/); assert.ok(+p[1] === k && +p[2] === b); assert.equal(!/לא שווים/.test(say), b * b === 4 * k, w); }
    }
  }
  assert.equal(seen.size, 12);
});
test('the rounds: a square and a near square, nothing in order already; his numbers first', () => {
  const deal = makeDeck(seeded(5)); console.log(JSON.stringify(splitsOf(deal, spec, 3000)));
  for (let i = 0; i < 3000; i++) {
    const it = deal(); assert.ok(it.cards.some((c) => c.box === 'SQ') && it.cards.some((c) => c.near));
    it.cards.forEach((c) => { assert.doesNotMatch(c.math, /= 0$/); assert.ok(c.math.replace(/\^/g, '').length <= 16); });
  }
  assert.deepEqual(FIRST[0].cards.map((c) => c.math), ['x^2 = 5x', 'x^2 + 25 = 10x', 'x^2 - 5x = -6', 'x^2 = 25', 'x^2 + 16 = 10x']);
  [TEXT.ask, TEXT.lesson].forEach((t) => lint(t));
  assert.ok(listed('ea-7-3-e', 'HowFactors'));
});
