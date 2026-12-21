/* "הפרש ריבועים" (qtypes ea-5-3-b), chapter "5 — ריבועית עם מכנה", unit "שני שברים"; UI ./SqDen.jsx.
   {a|x - P} + {b|x + P} = {c|x^2 - P^2}: P ±1..7 (its sign swaps the two fractions), a 1..5, b ±1..5, a + b ≠ 0, |c| ≤ 40.
   One whole solution x = (c - P(a - b)) / (a + b). Step 1 what the first denominator is multiplied by to get x^2 - P^2
   (choice of 3), step 2 the site's shared EqBox (the third denominator written as the product: EqBox does not read
   x^2 - 4 as a denominator), step 3 the answer: the solution, or none (it makes a denominator 0).
   Kinds (bag REJECT 1 : KEEP 1); REJECT x = P or -P, both; KEEP |x| 1..12.
   His own card {1|x - 2} + {1|x + 2} = {4|x^2 - 4} is dealt once among the first 8. Step 1: "x + p" is right on half the
   cards. Step 3: EqBox's own step list says "x ≠ 2, x ≠ -2" while the student solves (his domain idea, kept on purpose,
   Fable 2026-12-21); the tool is closed when step 3 opens.
   Pure logic. Tests: node --test src/topics/equations-advanced/sq-den.test.mjs */
import { num, factor, term } from '../new/core.js';
import { ri, nz, bag, deckOf, withFixed, shuffle, fracTerm, lin, boxLin } from './more-kit.js';

export const TEXT = {
  title: 'הפרש ריבועים', head: 'פתרו את המשוואה', label1: '1. המכנה המשותף', label2: '2. פותרים',
  label3: '3. מה התשובה?', ask3: 'חוזרים למשוואה שבראש התרגיל. מה התשובה שלה?', none: 'אין פתרון',
};
export const KINDS = ['REJECT', 'KEEP'];
const sg = (v) => `${v < 0 ? '-' : '+'}${Math.abs(v)}`;

function build(P, a, b, c, order, key) {
  const x = (c - P * (a - b)) / (a + b) + 0, n = P * P;
  return {
    key, kind: Math.abs(x) === Math.abs(P) ? 'REJECT' : 'KEEP', P, a, b, c, x, order, sig: `${P}|${a}|${b}|${c}`,
    d1: lin(-P), d2: lin(P), sq: `x^2 - ${n}`, prod: `${factor(-P)}${factor(P)}`,
    eq: `${fracTerm(a, lin(-P), true)} ${fracTerm(b, lin(P))} = ${fracTerm(c, `x^2 - ${n}`, true)}`,
    box: `${a}/${boxLin(-P)}${sg(b)}/${boxLin(P)}=${c}/${boxLin(-P)}/${boxLin(P)}`,   // the string EqBox reads
    line: `${term(a + b, 'x')} = ${num(c - P * (a - b))}`,
  };
}
export function make(r = Math.random, kind = 'REJECT|1|1', key = 'q1') {
  const [k, sw, rt] = kind.split('|');
  for (let t = 0; t < 4000; t++) {
    const P = Number(sw) * ri(r, 1, 7), a = ri(r, 1, 5), b = nz(r, -5, 5);
    if (a + b === 0) continue;
    const x = k === 'REJECT' ? Number(rt) * P : nz(r, -12, 12, [P, -P]), c = (a + b) * x + P * (a - b);
    if (c === 0 || Math.abs(c) > 40) continue;
    return build(P, a, b, c, shuffle(r, ['other', 'same', 'whole']), key);
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build(2, 1, 1, 4, ['same', 'other', 'whole'], key)];
export function makeDeck(r = Math.random) {
  const nk = bag(r, KINDS), ns = bag(r, ['1', '-1']), nr = bag(r, ['1', '-1']);
  return withFixed(r, deckOf(r, () => { const k = nk(); return `${k}|${ns()}|${k === 'REJECT' ? nr() : '1'}`; }, make, 'q'), FIXED);
}

/* step 1 */
export const ask1 = (it) => `[[${it.sq}]] הוא המכנה המשותף. במה כופלים את [[${it.d1}]] כדי לקבל אותו?`;
export const opts1 = (it) => it.order.map((k) => ({ key: k, text: `[[${{ other: it.d2, same: it.d1, whole: it.sq }[k]}]]` }));
export const why1 = (it) => `לפי הפרש ריבועים, [[${it.prod}]] שווה [[${it.sq}]]`;
export const wrong1 = (it, said) => (said === 'same' ? `[[${factor(-it.P)}^2]] הוא לא [[${it.sq}]]` : `המכפלה גדולה מדי: [[${it.d1}]] כבר נמצא ב-[[${it.sq}]]`);
/* step 2: EqBox */
export const BOX = { cross: false, domain: 'page' };
export const ask2 = (it) => `את [[${it.sq}]] כתבנו כמכפלה [[${it.prod}]], כפלו בה ופתרו:`;
export const accept2 = (it) => (r) => r.kind === 'value' && r.value === it.x;
export const xLine = (it) => `[[x = ${num(it.x)}]]`;
/* step 3 */
export const opts3 = (it) => [{ key: 'KEEP', text: xLine(it) }, { key: 'REJECT', text: TEXT.none }];
/** the denominator that is really 0 on a REJECT card (x - 2 at 2, x + 2 at -2) */
export const zeroDen = (it) => (it.x === it.P ? it.d1 : it.d2);
export const reason3 = (it) => (it.kind === 'REJECT'
  ? `בהצבה של ${xLine(it)} המכנה [[${zeroDen(it)}]] שווה [[0]], ולכן הפתרון נפסל`
  : `אף מכנה לא שווה [[0]] בהצבה של ${xLine(it)}, ולכן הפתרון מתקבל`);
export const lesson = (it) => `כופלים ב-[[${it.prod}]] ומקבלים [[${it.line}]]${it.a + it.b === 1 ? '' : `, כלומר ${xLine(it)}`}${it.kind === 'REJECT'
  ? `, אבל הוא מאפס את המכנה [[${zeroDen(it)}]], ולכן למשוואה אין פתרון` : ', והוא לא מאפס אף מכנה, ולכן הוא התשובה'}`;
