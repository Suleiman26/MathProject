/* "פתרון שאבד" (qtypes qs-2-1-b), chapter "2. גורם משותף"; UI ./LostRoot.jsx.
   Dani's solution, line by line. Step 1 what is wrong with it (choice of 3, each excludes the others), step 2 the
   missing / corrected solution (no step 2 when all is right). Kinds (bag 12):
     LOSTX 3   divided both sides by x: 0 is lost            LOSTB 1  divided by a bracket: its root is lost
     WRONG 2   factored correctly, one solution has the wrong sign
     WRONG1 2  one solution and it is wrong, nothing lost: half the wrong sign, half subtracted instead of divided (3x = 12 → 9)
     FULL2 2   divided by a NUMBER, factored, both right     FULL1 2  one solution and it is all (1: x² cancels; 1: ax² = 0)
   r ∈ ±2..9. Sulaiman's own card x^2 = 5x is dealt once among the first 8.
   Shortcuts (weights: Fable 2026-12-21): step 1 blind 1/3; by the number of his solutions 1/2; "divided by x → missing" is the
   rule itself, with "else all right" 2/3; typing 0 in step 2: 3/8; "the other sign" in step 2: 3/4 of the WRONG cards.
   Pure logic, no React. Tests: lost-root.test.mjs */
import { num, poly, bag, deckOf, withFixed, pick, nz, pm, ri, plus, noStop, checkBoxes, readNum, fac, isFar, FAR } from './qs-kit.js';

export const TEXT = {
  title: 'פתרון שאבד', head: 'דני פתר:', label1: '1. בודקים את הפתרון', ask1: 'מה נכון לומר על הפתרון של דני?',
  label2: '2. משלימים', whole: 'מחפשים מספר שלם',
};
export const OPTS1 = [
  { key: 'FULL', text: 'הכול נכון' },
  { key: 'LOST', text: 'הכתוב נכון, אבל חסר פתרון' },
  { key: 'WRONG', text: 'כתוב פתרון שגוי' },
];
const m = (s) => ({ m: s }), t = (s) => ({ t: s });
const xs = (a, b) => t(`[[x = ${num(a)}]] או [[x = ${num(b)}]]`);
const X2 = (a) => poly([a, 0, 0]), X1 = (b) => poly([b, 0]);
const DIV = (s) => t(`דני חילק את שני האגפים ב-[[${s}]]`);

/* L, R: the two sides of the first equation as functions of x; wrote: his solutions; roots: all the right ones;
   by: what he divided by (LOST); m, c (WRONG1 / FULL1: mx = c after x² cancels) */
function build(kind, key, d) {
  const right = kind.startsWith('LOST') ? 'LOST' : kind.startsWith('WRONG') ? 'WRONG' : 'FULL';
  return { key, kind, right, ...d, sig: `${kind}|${d.eq}` };
}
const lostX = (key, a, r) => build('LOSTX', key, {
  eq: `${X2(a)} = ${X1(a * r)}`, p: [a, 0, 0], q: [0, a * r, 0], wrote: [r], roots: [0, r], miss: 0, by: 'x',
  lines: [m(`${X2(a)} = ${X1(a * r)}`), DIV('x'), ...(a > 1 ? [m(`${X1(a)} = ${num(a * r)}`)] : []), m(`x = ${num(r)}`)],
});
const lostB = (key, r, u) => build('LOSTB', key, {
  eq: `x${fac(-u)} = ${r}${fac(-u)}`, p: [1, -u, 0], q: [0, r, -r * u], wrote: [r], roots: [r, u], miss: u, by: fac(-u).slice(1, -1),
  lines: [m(`x${fac(-u)} = ${r}${fac(-u)}`), DIV(fac(-u).slice(1, -1)), m(`x = ${r}`)],
});
const wrong2 = (key, a, r) => build('WRONG', key, {
  eq: `${poly([a, -a * r, 0])} = 0`, p: [a, -a * r, 0], q: [0, 0, 0], wrote: [0, -r], roots: [0, r], miss: r, bad: -r,
  lines: [m(`${poly([a, -a * r, 0])} = 0`), t('דני הוציא גורם משותף'), m(`${X1(a)}${fac(-r)} = 0`), xs(0, -r)],
});
/* bad: what he wrote on a WRONG1 card */
const cancel = (kind, key, k, s, bad = -s) => build(kind, key, {
  eq: `${poly([1, k, 0])} = ${poly([1, 0, k * s])}`, p: [1, k, 0], q: [1, 0, k * s], wrote: [kind === 'WRONG1' ? bad : s], roots: [s], miss: s, bad, k, c: k * s,
  lines: [m(`${poly([1, k, 0])} = ${poly([1, 0, k * s])}`), t('דני חיסר [[x^2]] משני האגפים'), m(`${X1(k)} = ${num(k * s)}`), m(`x = ${num(kind === 'WRONG1' ? bad : s)}`)],
});
const zero = (key, a) => build('FULL1', key, {
  eq: `${X2(a)} = 0`, p: [a, 0, 0], q: [0, 0, 0], wrote: [0], roots: [0], zero: true,
  lines: [m(`${X2(a)} = 0`), DIV(a), m('x^2 = 0'), m('x = 0')],
});
const full2 = (key, a, r) => build('FULL2', key, {
  eq: `${X2(a)} = ${X1(a * r)}`, p: [a, 0, 0], q: [0, a * r, 0], wrote: [0, r], roots: [0, r],
  lines: [m(`${X2(a)} = ${X1(a * r)}`), DIV(a), m(`x^2 = ${X1(r)}`), t('דני העביר לאגף שמאל והוציא גורם משותף'), m(`x${fac(-r)} = 0`), xs(0, r)],
});
export function make(r = Math.random, kind = 'LOSTX', key = 'l1') {
  const root = pm(r, 2, 9);
  if (kind === 'LOSTX') return lostX(key, pick(r, [1, 1, 2, 3]), root);
  if (kind === 'LOSTB') { const a = ri(r, 2, 9); return lostB(key, a, nz(r, -9, 9, [a])); }
  if (kind === 'WRONG') return wrong2(key, pick(r, [1, 1, 2, 3]), root);
  if (kind === 'FULL2') return full2(key, ri(r, 2, 5), root);
  if (kind === 'ZERO') return zero(key, ri(r, 2, 9));
  if (kind === 'WRONG1' && r() < 0.5) {
    for (let t = 0; t < 400; t++) { // kx = ks, he subtracted k: x = ks - k (at most 9, like a true solution)
      const k = pm(r, 2, 6), s = pm(r, 2, 9), bad = k * s - k;
      if (Math.abs(bad) <= 9 && bad !== s && bad !== -s) return cancel(kind, key, k, s, bad);
    }
  }
  return cancel(kind, key, pm(r, 2, 6), root);
}
export const FIXED = [(key) => lostX(key, 1, 5)];
export function makeDeck(r = Math.random) {
  return withFixed(r, deckOf(r, bag(r, ['LOSTX', 'LOSTB', 'WRONG', 'WRONG1', 'FULL2', 'FULL1', 'ZERO'], [3, 1, 2, 2, 2, 1, 1]), make, 'l'), FIXED);
}

const at = ([a, b, c], x) => a * x * x + b * x + c;
/** both sides of Dani's first equation at x = v */
export const sides = (it, v) => [at(it.p, v), at(it.q, v)];
export function subLine(it, v) {
  const [l, r] = sides(it, v);
  return `עם [[x = ${num(v)}]] אגף שמאל [[${num(l)}]] ואגף ימין [[${num(r)}]]`;
}

export function why1(it) {
  if (it.right === 'LOST') return `דני חילק בביטוי עם [[x]], וכך הלך פתרון לאיבוד`;
  if (it.right === 'WRONG') return subLine(it, it.bad);
  if (it.zero) return 'ל-[[x^2 = 0]] יש פתרון אחד בלבד';
  return it.kind === 'FULL2' ? 'שני המספרים מתאימים, ודני חילק רק במספר' : 'המספר מתאים, ואחרי הסידור אין [[x^2]]';
}
export function wrong1(it, said) {
  if (it.right === 'WRONG') return subLine(it, it.bad);
  if (it.right === 'LOST') return said === 'WRONG' ? `${subLine(it, it.wrote[0])}, ולכן הכתוב נכון` : 'בדקו את הצעד שבו דני חילק: במה הוא חילק?';
  if (said === 'LOST') return it.zero || it.kind === 'FULL1' ? (it.zero ? why1(it) : 'אחרי הסידור אין [[x^2]], ולכן יש פתרון אחד') : 'דני חילק רק במספר, ולכן אף פתרון לא הלך לאיבוד';
  return it.kind === 'FULL2' ? 'הציבו במשוואה: שני המספרים מתאימים' : `${subLine(it, it.wrote[0])}, ולכן הכתוב נכון`;
}

/* step 2 */
export const ask2 = (it) => (it.right === 'LOST' ? 'מה הפתרון החסר?' : `מה צריך להיות במקום [[x = ${num(it.bad)}]]?`);
export const rows2 = [{ name: 'x =' }];
export function msg2(it, v) {
  if (!Number.isInteger(v)) return TEXT.whole;
  if (v === it.bad) return 'זה המספר השגוי שדני כתב';
  if (it.wrote.includes(v)) return `את [[x = ${num(v)}]] דני כבר כתב`;
  return isFar(v) ? FAR : subLine(it, v);
}
export function check2(it, vals) {
  const vs = plus(vals), res = checkBoxes([it.miss], vs, () => '', ['פתרון']);
  if (!res.ok || res.ok[0]) return noStop(res);
  return { ok: res.ok, msgs: [msg2(it, readNum(vs[0]))] };
}
export const solved2 = (it) => (it.roots.length > 1 ? `הפתרונות: [[x = ${num(it.roots[0])}]] או [[x = ${num(it.roots[1])}]]` : `הפתרון: [[x = ${num(it.roots[0])}]]`);

export function lesson(it) {
  if (it.right === 'LOST') return `הביטוי [[${it.by}]] יכול להיות [[0]], ולכן לא מחלקים בו: מוציאים גורם משותף`;
  if (it.kind === 'WRONG') return `הגורם [[${fac(-it.miss).slice(1, -1)}]] שווה [[0]] כאשר [[x = ${num(it.miss)}]]`;
  if (it.kind === 'WRONG1') return `מ-[[${X1(it.k)} = ${num(it.c)}]] מקבלים [[x = ${num(it.miss)}]]${it.bad === -it.miss ? '' : `, כי מחלקים ב-[[${num(it.k)}]]`}`;
  if (it.kind === 'FULL1' && !it.zero) return 'כשאין [[x^2]] אחרי הסידור, יש פתרון אחד';
  return 'מותר לחלק במספר שאינו [[0]]: אף פתרון לא הולך לאיבוד';
}
