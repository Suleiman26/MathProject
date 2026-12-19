/* "ריבועים של מספרים עוקבים" (qtypes ea-6-5-h), chapter "6 — הכל יחד", tab "פתרון עם פיתוח"; UI ./Consecutive.jsx.
   A story: two natural numbers, the bigger one larger by d; the difference of their squares is N. Step 1 the equation
   (choice of 4, shuffled), step 2 expand its left side (Slots, signs printed), step 3 the two numbers (ordered boxes).
   Kinds: d (bag 1 : 3, 2 : 2, 3 : 1) × who is x (bag SMALL 3 : BIG 2), drawn independently. N = 2ds + d², s = the small
   number: d = 1 s ∈ 2..30, d = 2 s ∈ 1..20, d = 3 s ∈ 1..13 (N ≤ 87).
   Options: R the right one; SQD the square of the difference; SUM the sum of the squares; ORD small² − big² (negative).
   Sulaiman's own card (d = 1, x = the small one, N = 15) is dealt once among the first 8.
   Shortcuts: "the option with the minus, bigger first" 100% = the rule itself (BIG cards change how it looks); step 2's
   answers depend only on d (the expansion itself); step 3 is not free (2x + d² = N is never printed before it).
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/consecutive.test.mjs */
import { num } from '../new/core.js';
import { ri, bag, deckOf, withFixed, shuffle, plus, noStop, sqMsg, sqCoefs, minusSplit } from './more-kit.js';
import { checkBoxes, readNum } from '../statistics/num-check.js';

export const TEXT = {
  title: 'ריבועים של מספרים עוקבים',
  label1: '1. המשוואה', ask1: 'איזו משוואה מתאימה?', why1: 'הריבוע של המספר הגדול פחות הריבוע של הקטן',
  label2: '2. מפתחים', line2: 'מפתחים את אגף שמאל:', label3: '3. המספרים',
  names3: ['מספר הקטן', 'מספר הגדול'],
};
const RANGE = { 1: [2, 30], 2: [1, 20], 3: [1, 13] };

function build(d, who, s, order, key) {
  const N = 2 * d * s + d * d, big = who === 'BIG';
  const x = big ? s + d : s;
  const o = big
    ? { R: `x^2 - (x - ${d})^2`, SQD: `(x - (x - ${d}))^2`, SUM: `x^2 + (x - ${d})^2`, ORD: `(x - ${d})^2 - x^2` }
    : { R: `(x + ${d})^2 - x^2`, SQD: `(x + ${d} - x)^2`, SUM: `(x + ${d})^2 + x^2`, ORD: `x^2 - (x + ${d})^2` };
  return {
    key, d, who, s, x, N, sig: `${d}|${who}|${s}`,
    story: d === 1
      ? `ההפרש בין הריבועים של שני מספרים טבעיים עוקבים הוא [[${N}]]`
      : `שני מספרים טבעיים: האחד גדול מהשני ב-[[${d}]], וההפרש בין הריבועים שלהם הוא [[${N}]]`,
    mark: `מהם המספרים? נסמן ב-[[x]] את המספר ${big ? 'הגדול' : 'הקטן'}`,
    opts: order.map((k) => ({ key: k, text: `[[${o[k]} = ${N}]]` })),
    left: o.R,
    lead2: `${o.R} =`, parts2: big ? ['א', 'x - ', 'ב'] : ['א', 'x + ', 'ב'],
    lin: `${2 * d}x ${big ? '-' : '+'} ${d * d}`,
  };
}
export function make(r = Math.random, kind = '1|SMALL', key = 'k1') {
  const [ds, who] = kind.split('|'), d = Number(ds);
  return build(d, who, ri(r, ...RANGE[d]), shuffle(r, ['R', 'SQD', 'SUM', 'ORD']), key);
}
export const FIXED = [(key) => build(1, 'SMALL', 7, ['SQD', 'R', 'SUM', 'ORD'], key)];
export function makeDeck(r = Math.random) {
  const nd = bag(r, [1, 2, 3], [3, 2, 1]), nw = bag(r, ['SMALL', 'BIG'], [3, 2]);
  return withFixed(r, deckOf(r, () => `${nd()}|${nw()}`, make, 'k'), FIXED);
}

/* step 1 */
export function wrong1(it, said) {
  if (said === 'SQD') return 'זה ריבוע של ההפרש. בסיפור יש הפרש בין הריבועים';
  if (said === 'SUM') return 'כאן מחברים את הריבועים. בסיפור יש הפרש';
  return 'הריבוע של הקטן קטן יותר, ולכן ההפרש הזה שלילי. מחסרים: הגדול פחות הקטן';
}

/* step 2: (x + d)^2 − x^2 = אx + ב  /  x^2 − (x − d)^2 = אx − ב (signs printed) */
export function msgs2(it, [va, vb]) {
  const { d, who } = it, big = who === 'BIG';
  const out = [];
  const add = (t) => { if (!out.includes(t)) out.push(t); };
  if (va !== 2 * d) add(big && va === -2 * d ? minusSplit(sqCoefs(-d)) : va < 0 ? 'המקדם של [[x]] כאן חיובי' : sqMsg(d, 'mid', va)); // no sign is printed before א
  if (vb !== d * d) {
    if (!big && vb === 0) add(`המספר [[${d}^2]] נשאר, ורק [[x^2]] מתבטל`);
    else if (big && vb === -d * d) add(minusSplit(sqCoefs(-d)));
    else add(sqMsg(d, 'const', vb));
  }
  return out;
}
export function check2(it, vals) {
  const vs = plus(vals);
  const res = checkBoxes([2 * it.d, it.d * it.d], vs, () => '', ['תיבה א', 'תיבה ב']);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  return { ok: res.ok, msgs: msgs2(it, vs.map(readNum)) };
}
export const solved2 = (it) => `[[${it.left} = ${it.lin}]]`;

/* step 3: the small number, the big number */
export const rows3 = () => [{ name: 'המספר הקטן' }, { name: 'המספר הגדול' }];
export function msg3(it, u, w) {
  const { s, d, N } = it, b = s + d;
  const nat = (v) => Number.isInteger(v) && v >= 1;
  if ((u !== s && !nat(u)) || (w !== b && !nat(w))) return 'המספרים טבעיים: שלמים וגדולים מ-[[0]]';
  if (u === b && w === s) return 'בתיבה הראשונה המספר הקטן';
  if (it.who === 'BIG' && u === b) return 'כאן [[x]] הוא המספר הגדול';
  if (u === s) return d === 1 ? 'המספר הגדול בא מיד אחרי הקטן' : `המספר הגדול גדול ב-[[${d}]] מהקטן`;
  if (w === b) return d === 1 ? 'המספר הקטן בא מיד לפני הגדול' : `המספר הקטן קטן ב-[[${d}]] מהגדול`;
  return `עם [[${u}]] ו-[[${u + d}]] ההפרש בין הריבועים הוא [[${(u + d) ** 2 - u * u}]], לא [[${N}]]`;
}
export function check3(it, vals) {
  const vs = plus(vals);
  const res = checkBoxes([it.s, it.s + it.d], vs, () => '', TEXT.names3);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  const [u, w] = vs.map(readNum);
  return { ok: res.ok, msgs: [msg3(it, u, w)] };
}
export const solved3 = (it) => `המספרים הם [[${it.s}]] ו-[[${it.s + it.d}]]`;

export const lesson = (it) => `[[${it.left} = ${it.lin}]], ולכן [[${it.lin} = ${it.N}]], כלומר [[x = ${num(it.x)}]], והמספרים הם [[${it.s}]] ו-[[${it.s + it.d}]]`;
