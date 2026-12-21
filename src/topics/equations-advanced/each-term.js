/* "כופלים כל איבר" (qtypes ea-5-2-g), chapter "5 — ריבועית עם מכנה", unit "מכנה עם x ומספר"; UI ./EachTerm.jsx.
   x + {a|x + p} = c, built from the roots r1 < r2 ∈ −8..8 (r1 + r2 ≠ 0): p ∈ ±1..5, c = r1 + r2 + p (|c| 2..9),
   a = (r1 + p)(r2 + p) (|a| ≤ 24, never 0, so no root is rejected). 544 cards.
   Step 1 the line after × (x + p), right side opened (Slots x(x + p) + א = בx + ג), step 2 x^2 + אx + ב = 0, step 3 the roots.
   (In the idea both blanks are the 3 already printed; opening the right side makes "multiply every term" show.)
   His own card x + {3|x + 1} = 3 is dealt once among the first 8; p = 1 (last box = c) is ~12% of the cards.
   Pure logic. Tests: node --test src/topics/equations-advanced/each-term.test.mjs */
import { num, poly, factor } from '../new/core.js';
import { ri, nz, deckOf, withFixed, par, fracTerm, lin, slotBoxes, rootBoxes, valAt, MOVE_SIGN, NOT_ZERO_DEN, quadMsg } from './more-kit.js';

export const TEXT = {
  title: 'כופלים כל איבר', head: 'פתרו את המשוואה',
  label1: '1. כופלים במכנה', label2: '2. מסדרים', line2: 'פותחים סוגריים ומעבירים הכול לאגף שמאל:', label3: '3. הפתרונות',
  sign: 'הסימן שלפני השבר נשאר', den: 'המכנה מצטמצם, ונשאר המונה בלבד',
};

function build(p, r1, r2, key) {
  const c = r1 + r2 + p, a = (r1 + p) * (r2 + p);
  return {
    key, p, a, c, roots: [r1, r2], A: p - c, B: a - c * p, sig: `${p}|${r1}|${r2}`,
    eq: `x ${fracTerm(a, lin(p))} = ${num(c)}`,
    left: `x${factor(p)}`, bracket: lin(p),
    parts1: [`x${factor(p)} + `, 'א'], tail1: ['= ', 'ב', 'x + ', 'ג'],
    mult: `x${factor(p)} ${a < 0 ? '-' : '+'} ${Math.abs(a)} = ${poly([c, c * p])}`,
    quad: poly([1, p - c, a - c * p]),
  };
}
export function make(r = Math.random, kind = null, key = 'e1') {
  for (let t = 0; t < 900; t++) {
    const p = nz(r, -5, 5), u = ri(r, -8, 8), v = ri(r, -8, 8), r1 = Math.min(u, v), r2 = Math.max(u, v);
    const c = r1 + r2 + p, a = (r1 + p) * (r2 + p);
    if (r1 === r2 || r1 + r2 === 0 || Math.abs(c) < 2 || Math.abs(c) > 9 || a === 0 || Math.abs(a) > 24) continue;
    return build(p, r1, r2, key);
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build(1, 0, 2, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, () => null, make, 'e'), FIXED); }

/* step 1: x(x + p) + א = בx + ג */
export const line1 = (it) => `כופלים את כל האיברים ב-[[${it.bracket}]]:`;
export function msgs1(it, [va, vb, vc]) {
  const { a, c, p } = it, out = [];
  const add = (t) => { if (!out.includes(t)) out.push(t); };
  if (va !== a) add(va === -a ? TEXT.sign : TEXT.den);
  if (vb !== c) add(vb === 1 || vb === 0 ? `גם [[${num(c)}]], איבר בלי מכנה, נכפל ב-[[${it.bracket}]]` : `באגף ימין פותחים סוגריים בכפל של [[${num(c)}]] ב-[[${it.bracket}]]`);
  if (vc !== c * p) add(vc === c ? `את [[${num(c)}]] כופלים בכל הביטוי [[${it.bracket}]], גם במספר` : `בתיבה ג מחשבים [[${num(c)} * ${par(p)}]]`);
  return out;
}
export const check1 = (it, vals) => slotBoxes([it.a, it.c, it.c * it.p], vals, (vs) => msgs1(it, vs));
export const solved1 = (it) => `[[${it.mult}]]`;
/* step 2: x^2 + אx + ב = 0 */
export const PARTS2 = ['x^2 + ', 'א', 'x + ', 'ב', ' = 0'];
export function msgs2(it, [va, vb]) {
  const { a, c, p, A, B } = it, out = [];
  const add = (t) => { if (!out.includes(t)) out.push(t); };
  if (va !== A) {
    if (va === p + c) add(MOVE_SIGN);
    else if (va === -c) add(`פותחים גם את [[${it.left}]], ומקבלים [[${poly([1, p, 0])}]]`);
    else add(`אוספים את האיברים עם [[x]] משני האגפים: מ-[[${it.left}]] ומאגף ימין`);
  }
  if (vb !== B) add(vb === a + c * p ? MOVE_SIGN : `מעבירים את [[${num(c * p)}]] לאגף שמאל, ומכנסים עם [[${num(a)}]]`);
  return out;
}
export const check2 = (it, vals) => slotBoxes([it.A, it.B], vals, (vs) => msgs2(it, vs));
export const solved2 = (it) => `[[${it.quad} = 0]]`;
/* step 3 */
export const Q = (it, x) => valAt([1, it.A, it.B], x);
export const check3 = (it, vals) => rootBoxes(it.roots, vals, (x) => Q(it, x), 0, ['פתרון הראשון', 'פתרון השני'], (i, v) => quadMsg(v, Q(it, v)));
export const solved3 = (it) => `[[x = ${num(it.roots[0])}]] או [[x = ${num(it.roots[1])}]]`;
export const lesson = (it) => `כופלים את כל האיברים ב-[[${it.bracket}]], מסדרים ומקבלים [[${it.quad} = 0]], ולכן ${solved3(it)}, ${NOT_ZERO_DEN}`;
