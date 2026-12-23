// node --test src/topics/quadrilaterals/types/which-trapezoid.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkDeck } from '../../../components/sort/sort-testkit.mjs';
import { makeDeck, spec, TEXT, BOXES } from './which-trapezoid.js';
import { shown } from './four-angles.js';
import { textOk, different } from './qd-testkit.mjs';

const nums = (t) => t.match(/\d+/g).map(Number);
/* the box from the four angles: turn along the sides and look which directions are parallel */
function boxOf(t) {
  const [A, B, C, D] = nums(t); assert.equal(A + B + C + D, 360); assert.ok([A, B, C, D].every((x) => x > 0 && x < 180));
  const dir = { AB: 0, BC: 180 - B, CD: 360 - B - C, DA: 540 - B - C - D }, par = (p, q) => (dir[p] - dir[q]) % 180 === 0;
  const base = par('BC', 'DA'), legs = par('AB', 'CD');
  assert.ok(!legs, `${t}: AB and CD are parallel`);
  if (!base) return 'none';
  const is = [A === D && B === C && 'iso', [A, B, C, D].includes(90) && 'right'].filter(Boolean); assert.ok(is.length < 2, t);
  return is[0] || 'gen';
}
/* (a rule that speaks on two boxes only is right on up to 84% of the cards where it speaks, and never on a whole round)
   the same shortcuts from every side: one base only, the right angle at one leg only, the wrong pair of neighbours, no look at the legs at all */
const kind = (iso, right) => (right ? 'right' : iso ? 'iso' : 'gen'), rule = (f) => (t) => f(...nums(t));
const EVERY_SIDE = {
  'never checks, base AD only': rule((a, b, c, d) => kind(a === d, [a, b, c, d].includes(90))), 'never checks, base BC only': rule((a, b, c, d) => kind(b === c, [a, b, c, d].includes(90))),
  'only ∢A = ∢D': rule((a, b, c, d) => (a === d && a !== 90 ? 'iso' : null)), 'only ∢B = ∢C': rule((a, b, c) => (b === c && b !== 90 ? 'iso' : null)),
  '90° at AB': rule((a, b) => (a === 90 || b === 90 ? 'right' : null)), '90° at CD': rule((a, b, c, d) => (c === 90 || d === 90 ? 'right' : null)),
  'A + D for A + B': rule((a, b, c, d) => (a + d !== 180 ? 'none' : kind(a === d || b === c, [a, b, c, d].includes(90)))), 'four different → none': rule((...v) => (new Set(v).size === 4 ? 'none' : kind(v[0] === v[3] || v[1] === v[2], v.includes(90)))),
};
const testSpec = (it) => { const s = spec(it); return { ...s, cards: s.cards.map((c) => ({ ...c, text: shown(c.v) })) }; };
test('every card fits exactly one box, from the numbers alone; no shortcut solves a round', () => {
  checkDeck({ makeDeck: () => makeDeck(seeded(49)), spec: testSpec, boxOf, n: 5000, max: 0.85, rules: {
    'never checks ∢A + ∢B': (t) => { const v = nums(t); return v.includes(90) ? 'right' : v[0] === v[3] || v[1] === v[2] ? 'iso' : 'gen'; },
    '90° → right': (t) => (nums(t).includes(90) ? 'right' : null), 'two equal numbers → isosceles': (t) => (new Set(nums(t)).size < 4 && !nums(t).includes(90) ? 'iso' : null),
    'four different → no trapezoid': (t) => (new Set(nums(t)).size === 4 ? 'none' : null), 'always general': () => 'gen', ...EVERY_SIDE } });
});
test('messages true and clean; many rounds', () => {
  const d = makeDeck(seeded(50)), cards = []; for (let i = 0; i < 4000; i++) cards.push(d());
  for (const it of cards) for (const c of it.cards) for (const b of BOXES) if (b.id !== c.box) {
    const w = spec(it).why(c, b.id); textOk(w);
    const m = w.match(/∢([AD])\]\] ו-\[\[∢([BD])\]\] הן \[\[(\d+)\]\] ו-\[\[(\d+)\]\]/);
    if (m) { const [x, y] = [m[1], m[2]].map((n) => c.v['ABCD'.indexOf(n)]); assert.deepEqual([x, y], [+m[3], +m[4]]); assert.ok(m || /אין בכרטיס|הבסיסים/.test(w), w); if (m && /לא משלימות/.test(w)) assert.notEqual(x + y, 180); if (/כן משלימות/.test(w)) assert.equal(x + y, 180); if (/שונות/.test(w)) assert.notEqual(x, y); }
    if (/אין בכרטיס/.test(w)) assert.ok(!c.v.includes(90));
    if (/הבסיסים מקבילים/.test(w)) assert.ok(c.v[0] + c.v[1] === 180 && c.box !== 'gen');
  }
  textOk(TEXT.text, TEXT.ask, TEXT.lesson);
  console.log(`different rounds ${different(cards)} of ${cards.length}`);
});
