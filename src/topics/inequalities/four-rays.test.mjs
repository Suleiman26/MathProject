/* qtypes ineq-2-1-d + ineq-2-2-f: node --test src/topics/inequalities/four-rays.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDeck, spec, why, forms, FIRST, TEXT, ORDER } from './four-rays.js';
import { seeded } from './iq-kit.js';
import { checkDeck, lint } from '../../components/sort/sort-testkit.mjs';
import { splitsOf, pieces } from '../equations-advanced/match-testkit.mjs';

/* does v fit the shown card? (read from its text) */
function fits(t, v) {
  const s = t.replace(/\[\[|\]\]/g, ''), n = Number(/\d+/.exec(s)[0]);
  if (/x/.test(s)) { const [l, op, r] = s.split(' ').map((k) => (k === 'x' ? v : /\d/.test(k) ? Number(k) : k)); return { '<': l < r, '<=': l <= r, '>': l > r, '>=': l >= r }[op]; }
  if (/לא פחות|לפחות|או יותר/.test(s)) return v >= n;
  if (/לא יותר|לכל היותר|או פחות/.test(s)) return v <= n;
  if (/^גדול מ-/.test(s)) return v > n;
  if (/^קטן מ-/.test(s)) return v < n;
  throw new Error(s);
}
const drawn = { lt: (n, v) => v < n, le: (n, v) => v <= n, gt: (n, v) => v > n, ge: (n, v) => v >= n };
const boxOf = (t, it) => ORDER.find((b) => [0, it.n - 0.5, it.n, it.n + 0.5, 99].every((v) => drawn[b](it.n, v) === fits(t, v)));
const deal = (seed) => makeDeck(seeded(seed));
const isM = (t) => /x/.test(t);

test('4000 rounds: the drawing by trying numbers, reasons, shortcuts', () => {
  const eq = (t) => /=/.test(t), side = (left, c) => (left ? (c ? 'le' : 'lt') : (c ? 'ge' : 'gt'));
  const out = checkDeck({
    makeDeck: () => deal(6), spec, boxOf, n: 4000, grid: true,
    rules: {
      'the sign is an arrow': (t) => (isM(t) ? side(/</.test(t), eq(t)) : null), 'the arrow the other way': (t) => (isM(t) ? side(/>/.test(t), eq(t)) : null),
      'יותר → right, פחות → left': (t) => (isM(t) || !/יותר|פחות/.test(t) ? null : side(/פחות/.test(t), true)),
      'words → a full circle on the right': (t) => (isM(t) ? null : 'ge'), 'the sign as it stands, words by יותר / פחות': (t) => side(isM(t) ? /</.test(t) : /פחות|קטן/.test(t), isM(t) ? eq(t) : !/גדול|קטן/.test(t)),
    },
  });
  assert.ok(out.empty > 0.1);
  const sp = splitsOf(deal(4), spec, 4000); console.log(JSON.stringify(sp)); assert.ok(sp.three > 0.15 && sp.three < 0.35);
  const d = deal(2); let w = 0, st = 0;
  for (let i = 0; i < 4000; i++) {
    const it = d(), m = it.cards.filter((c) => c.math), t = it.cards.filter((c) => c.text);
    assert.ok([2, 4].includes(m.length)); if (i) assert.equal(m.filter((c) => /^\d/.test(c.math)).length, m.length / 2);
    w += t.length; st += t.filter((c) => /^(גדול|קטן)/.test(c.text)).length;
  }
  console.log(`  words ${w}, strict ${(st / w).toFixed(2)}`); assert.ok(st / w > 0.18 && st / w < 0.32);
});
test('every card × every wrong drawing, n = 1..20: the witness is true for the card and for the drawing', () => {
  for (let n = 1; n <= 20; n++) for (const b of ORDER) for (const c of forms(b, n)) for (const said of ORDER) {
    if (said === b) continue;
    const t = c.math || c.text, w = why(c, said), v = Number(pieces(w)[0]); lint(w);
    const yes = !/^המספר \[\[\d+\]\] לא /.test(w); assert.equal(fits(t, v), yes, `${t}: ${w}`);
    if (/לא צבוע/.test(w)) assert.ok(yes && !drawn[said](n, v), w);
    else { assert.equal(v, n); assert.equal(/העיגול מלא/.test(w), drawn[said](n, n), w); assert.notEqual(drawn[said](n, n), yes, w); }
    if (c.note) { lint(c.note); assert.equal(boxOf(pieces(c.note)[0], { n }), b); }
  }
});
test('his number 2 first, texts', () => {
  const t = FIRST[0].cards.map((c) => c.math || c.text);
  for (const s of ['x < 2', 'x <= 2', '2 < x', '2 <= x']) assert.ok(t.includes(s));
  Object.values(TEXT).forEach((s) => lint(s));
});
