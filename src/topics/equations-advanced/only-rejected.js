/* "פתרון שנפסל" (qtypes ea-5-2-b), chapter "5 — ריבועית עם מכנה", unit "מכנה עם x ומספר"; UI ./OnlyRejected.jsx.
   {x^2 + sx + t|x - p} = k whose quadratic has ONE (double) root r: s = k − 2r, t = r² − kp.
   Step 1 the quadratic (Slots), step 2 its one solution, step 3 the answer: x = r, or no solution (r makes the denominator 0).
   Kinds (bag REJECT 1 : KEEP 1; r = p / r ≠ p), s = 0 in 40% of both kinds (his look {x^2 - 1|x - 1}); r ∈ ±1..7,
   p ∈ ±1..7, |k| 2..9 (|k| ≤ 12 when s = 0), |t| 1..40, |s| ≤ 15. His own card {x^2 - 1|x - 1} = 2 is dealt once early.
   Shortcut (test): step 3 blind 50%. "The denominator divides the numerator → none" is the maths itself.
   Pure logic. Tests: node --test src/topics/equations-advanced/only-rejected.test.mjs */
import { num, poly, term } from '../new/core.js';
import { nz, bag, deckOf, withFixed, lin, slotBoxes, oneX, subMsg, valAt, MOVE_SIGN } from './more-kit.js';

export const TEXT = {
  title: 'פתרון שנפסל', head: 'פתרו את המשוואה',
  label1: '1. המשוואה הריבועית', label2: '2. פותרים את המשוואה הריבועית', line2: 'למשוואה הריבועית הזו יש פתרון אחד:',
  label3: '3. מה התשובה?', ask3: 'חוזרים למשוואה שבראש התרגיל. מה התשובה שלה?', whole: 'מחפשים מספר שלם',
};
export const KINDS = ['REJECT', 'KEEP'];

function build(p, k, r, key) {
  const s = k - 2 * r, t = r * r - k * p;
  return {
    key, kind: r === p ? 'REJECT' : 'KEEP', p, k, r, s, t, A: s - k, B: t + k * p, sig: `${p}|${k}|${r}`,
    den: lin(-p), eq: `{${poly([1, s, t])}|${lin(-p)}} = ${num(k)}`, quad: poly([1, s - k, t + k * p]),
  };
}
export function make(rnd = Math.random, kind = 'REJECT|S0', key = 'o1') {
  const [kd, sk] = kind.split('|');
  for (let i = 0; i < 900; i++) {
    const r = nz(rnd, -7, 7), p = kd === 'REJECT' ? r : nz(rnd, -7, 7, [r]);
    const k = sk === 'S0' ? 2 * r : nz(rnd, -9, 9), s = k - 2 * r, t = r * r - k * p;
    if (Math.abs(k) < 2 || Math.abs(k) > 12 || t === 0 || Math.abs(t) > 40 || Math.abs(s) > 15 || (sk !== 'S0' && s === 0)) continue;
    return build(p, k, r, key);
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build(1, 2, 1, key)];
export function makeDeck(r = Math.random) {
  const nk = bag(r, KINDS), ns = bag(r, ['S0', 'S'], [2, 3]);
  return withFixed(r, deckOf(r, () => `${nk()}|${ns()}`, make, 'o'), FIXED);
}

/* step 1: x^2 + אx + ב = 0 (no domain line on the card: it would answer step 3) */
export const PARTS1 = ['x^2 + ', 'א', 'x + ', 'ב', ' = 0'];
export const line1 = (it) => `כופלים ב-[[${it.den}]] ומעבירים הכול לאגף שמאל:`;
export function msgs1(it, [va, vb]) {
  const { s, t, k, p, A, B } = it, out = [];
  const add = (x) => { if (!out.includes(x)) out.push(x); };
  if (va !== A) add(va === s + k ? MOVE_SIGN : va === s ? `גם [[${term(k, 'x')}]] עובר לאגף שמאל` : `באגף ימין כופלים את [[${num(k)}]] ב-[[${it.den}]], ואז מעבירים`);
  if (vb !== B) add([t, t + k, t - k].includes(vb) && vb !== t - k * p ? `את [[${num(k)}]] כופלים בכל הביטוי [[${it.den}]], גם במספר` : vb === t - k * p ? MOVE_SIGN : `באגף ימין כופלים את [[${num(k)}]] ב-[[${it.den}]], ואז מעבירים`);
  return out;
}
export const check1 = (it, vals) => slotBoxes([it.A, it.B], vals, (vs) => msgs1(it, vs));
export const solved1 = (it) => `[[${it.quad} = 0]]`;
/* step 2 */
export const Q = (it, x) => valAt([1, it.A, it.B], x);
export const check2 = (it, vals) => oneX(it.r, vals, (v) => (Number.isInteger(v) ? subMsg(v, Q(it, v), 0) : TEXT.whole));
export const solved2 = (it) => `[[x = ${num(it.r)}]]`;
/* step 3 */
export const opts3 = (it) => [{ key: 'KEEP', text: `[[x = ${num(it.r)}]]` }, { key: 'REJECT', text: 'אין פתרון' }];
export const reason3 = (it) => (it.kind === 'REJECT'
  ? `בהצבה של [[x = ${num(it.r)}]] המכנה [[${it.den}]] שווה [[0]], ולכן הפתרון נפסל`
  : `בהצבה של [[x = ${num(it.r)}]] המכנה [[${it.den}]] שווה [[${num(it.r - it.p)}]], לא [[0]], ולכן הפתרון מתקבל`);
export function lesson(it) {
  const head = `המשוואה הריבועית היא [[${it.quad} = 0]], והפתרון היחיד שלה הוא [[x = ${num(it.r)}]]`;
  return it.kind === 'REJECT' ? `${head}, אבל הוא מאפס את המכנה, ולכן אין פתרון` : `${head}, והוא לא מאפס את המכנה, ולכן הוא התשובה`;
}
