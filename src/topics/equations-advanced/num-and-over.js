/* "מספר ו-1 חלקיו" (qtypes ea-5-1-g), chapter "5 — ריבועית עם מכנה", unit "מכנה x"; UI ./NumAndOver.jsx.
   x + {1|x} = v (SUM) or x - {1|x} = v (DIFF): the solutions are p/q and q/p (DIFF: the second with the opposite sign),
   1 ≤ q < p ≤ 5 coprime, without 5/4 (v = 2.05, 41 under a square), and all of it with the opposite sign; without x - {1|x} = 1.5
   (there the wrong option {x + 1|x} = 1.5 is true for x = 2 too): 31 cards.
   v is written as a decimal when it ends within 2 places, else as a fraction. The words הופכי / נגדי are not words of this
   topic, so the riddle says what is done, in order (Fable 2026-12-22: "מספר ועוד 1 חלקי אותו מספר" had two readings).
   Step 1 the equation (4 options: x ± {1|x}, {x ± 1|x}), step 2 the quadratic pq*x^2 + אx + ב = 0 (pq printed: one right
   answer), step 3 both solutions as fractions. Kinds (bag SUM 3 : DIFF 2). Blind in step 1: 25%.
   Pure logic. Tests: node --test src/topics/equations-advanced/num-and-over.test.mjs */
import { poly } from '../new/core.js';
import { checkMixed } from '../statistics/num-check.js';
import { pick, bag, deckOf, withFixed, gcd, shuffle, slotBoxes, ratStr, sumQ, noStop, MOVE_SIGN, ONE_X_SIGNED } from './more-kit.js';

export const TEXT = {
  title: 'מספר ו-1 חלקיו', ask: 'מהו המספר?', label1: '1. המשוואה', ask1: 'איזו משוואה מתאימה?',
  label2: '2. המשוואה הריבועית', label3: '3. הפתרונות', line3: 'למשוואה יש שני פתרונות. כתבו כל אחד כשבר', hint3: 'מספר שלם כותבים עם מכנה [[1]]',
  names3: ['הפתרון הגדול', 'הפתרון הקטן'], order: 'למעלה כותבים את הפתרון הגדול, ומתחתיו את הקטן', zero: 'המספר לא יכול להיות [[0]], כי מחלקים בו',
};
export const KINDS = ['SUM', 'DIFF'];
export const PAIRS = (() => { const o = []; for (let p = 2; p <= 5; p++) for (let q = 1; q < p; q++) if (gcd(p, q) === 1 && !(p === 5 && q === 4)) o.push([p, q]); return o; })();

/** n/d as the card writes it: a decimal within 2 places, else a fraction */
export function valText(n, d) {
  const h = (100 * n) / d;
  return Math.abs(h - Math.round(h)) < 1e-9 ? String(Math.round(h) / 100) : ratStr(n, d);
}
function build(p, q, s, kind, order, key) {
  const e = kind === 'SUM' ? 1 : -1, d = p * q, n = s * (p * p + e * q * q), v = valText(n, d);
  const roots = [[s * p, q], [e * s * q, p]].sort((a, b) => b[0] / b[1] - a[0] / a[1]);
  const forms = { xp: 'x + {1|x}', xm: 'x - {1|x}', fp: '{x + 1|x}', fm: '{x - 1|x}' }, right = e > 0 ? 'xp' : 'xm';
  return {
    key, kind, p, q, s, e, d, n, v, roots, right, sig: `${p}|${q}|${s}|${kind}`, left: forms[right], eq: `${forms[right]} = ${v}`,
    story: e > 0 ? `מחלקים [[1]] במספר. את התוצאה מוסיפים למספר עצמו ומקבלים [[${v}]]` : `מחלקים [[1]] במספר. את התוצאה מחסרים מהמספר עצמו ומקבלים [[${v}]]`,
    opts: order.map((k) => ({ key: k, text: `[[${forms[k]} = ${v}]]` })),
    A: -n, B: e * d, parts2: [`${d}x^2 + `, 'א', 'x + ', 'ב', ' = 0'], quad: `${poly([d, -n, e * d])} = 0`,
  };
}
export function make(r = Math.random, kind = 'SUM', key = 'o1') {
  const it = build(...pick(r, PAIRS), r() < 0.5 ? 1 : -1, kind, shuffle(r, ['xp', 'xm', 'fp', 'fm']), key);
  return it.eq === 'x - {1|x} = 1.5' ? make(r, kind, key) : it;
}
export const FIXED = [(key) => build(2, 1, 1, 'SUM', ['fp', 'xp', 'xm', 'fm'], key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, [3, 2]), make, 'o'), FIXED); }

/* step 1 */
export function wrong1(it, k) {
  const sum = it.kind === 'SUM';
  if (k[0] === 'f') return `קודם מחלקים את [[1]] במספר, ורק אחר כך ${sum ? 'מוסיפים' : 'מחסרים'}`;
  return sum ? 'את התוצאה מוסיפים למספר, לא מחסרים' : 'את התוצאה מחסרים מהמספר, לא מוסיפים';
}
export const why1 = (it) => `[[{1|x}]] הוא [[1]] חלקי המספר, ${it.kind === 'SUM' ? 'ומוסיפים אותו למספר' : 'ומחסרים אותו מהמספר'}`;
/* step 2: pq*x^2 + אx + ב = 0 */
export const line2 = (it) => `כופלים את שני האגפים ב-[[${it.d}x]] ומעבירים הכול לאגף שמאל:`;
export const hint2 = ONE_X_SIGNED;
export function msgs2(it, [va, vb]) {
  const out = [];
  if (va !== it.A) out.push(va === it.n ? MOVE_SIGN : `גם את [[${it.v}]] כופלים ב-[[${it.d}x]]`);
  if (vb !== it.B) out.push(vb === -it.B ? 'שימו לב לסימן שלפני [[{1|x}]]' : `גם את [[{1|x}]] כופלים ב-[[${it.d}x]]`);
  return out;
}
export const check2 = (it, vals) => slotBoxes([it.A, it.B], vals, (vs) => msgs2(it, vs));
export const solved2 = (it) => `[[${it.quad}]]`;
/* step 3 */
export const rows3 = TEXT.names3.map((name) => ({ name, frac: true }));
export function msg3(it, i, f) {
  if (f.n === 0) return TEXT.zero;
  if (it.roots.some(([n, d]) => n * f.d === f.n * d)) return TEXT.order;
  const [n, d] = sumQ([[f.n, f.d], [it.e * f.d, f.n]]);
  return `בהצבה של [[x = ${ratStr(f.n, f.d)}]] הביטוי [[${it.left}]] שווה [[${ratStr(n, d)}]], לא [[${it.v}]]`;
}
export function check3(it, vals) {
  const res = noStop(checkMixed(it.roots, vals, (i, f) => msg3(it, i, f), TEXT.names3));
  return res.msgs ? { ...res, msgs: [...new Set(res.msgs)] } : res;
}
export const solved3 = (it) => it.roots.map(([n, d]) => `[[x = ${ratStr(n, d)}]]`).join(' או ');
export const lesson = (it) => `פתרון אחד הוא [[1]] חלקי הפתרון השני${it.kind === 'SUM' ? '' : ', ובסימן הפוך'}: ${solved3(it)}`;
