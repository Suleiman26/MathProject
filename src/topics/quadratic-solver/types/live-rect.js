/* "המלבן שמשתנה" (qtypes qs-6-1-d), chapter "6. שאלות מילוליות" (slider plan 2026-12-21 + Fable review).
   Step 1 (slider = the answer): a rectangle whose length depends on its width by the story; which width gives the wanted area? The
   rectangle follows the slider with both its sides; the area is written only by a check. Step 2 (one tap): the equation, x = the width
   (said in the question: with x = the length, x(x - 3) = 40 would be right too).
   Kinds 1 : 1: MORE the length is k more than the width (k 1…9, width 2…12) · ROUND the perimeter is 2H (H 21…25, the slider is the
   shorter side). The slider starts at a width dealt by chance, at least 2 away from the right one.
   First his own: longer by 3, area 40. Pure logic, no React. Tests: ./live-rect.test.mjs */
import { bag, deckOf, ri, pick, shuffle } from './qs-kit.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const TEXT = {
  title: 'המלבן שמשתנה',
  label1: '1. מגיעים לשטח',
  label2: '2. המשוואה',
  slider: 'הרוחב',
};
const CM = 'ס״מ', SQ = 'סמ״ר';
/** the largest width of the slider: MORE 12; ROUND the last whole number under half of H (the width is the shorter side) */
export const maxOf = (kind, n) => (kind === 'MORE' ? 12 : Math.ceil(n / 2) - 1);
/** the length that belongs to a width */
export const lenOf = (it, w) => (it.kind === 'MORE' ? w + it.n : it.n - w);
export const areaOf = (it, w) => w * lenOf(it, w);
export const OPTS = { MORE: ['OK', 'LESS', 'SUM', 'SQUARE'], ROUND: ['OK', 'ALL', 'PLUS', 'BOTH'] };
export function card(key, kind, n, w, start, order) {
  const it = { key, kind, n, w, start, order, max: maxOf(kind, n), sig: `${kind}|${n}|${w}` };
  it.S = areaOf(it, w);
  return it;
}
export const PAIRS = { MORE: [], ROUND: [] };
for (let k = 1; k <= 9; k++) for (let w = 2; w <= 12; w++) PAIRS.MORE.push([k, w]);
for (let h = 21; h <= 25; h++) for (let w = 2; w <= maxOf('ROUND', h); w++) PAIRS.ROUND.push([h, w]);
export const startFor = (r, max, w) => { for (;;) { const s = ri(r, 1, max); if (Math.abs(s - w) >= 2) return s; } };
export const makeDeck = (r = Math.random) => {
  const make = (q, kind, key) => { const [n, w] = pick(q, PAIRS[kind]); return card(key, kind, n, w, startFor(q, maxOf(kind, n), w), shuffle(q, OPTS[kind])); };
  return firstThen([card('first', 'MORE', 3, 5, startFor(r, 12, 5), shuffle(r, OPTS.MORE))], deckOf(r, bag(r, ['MORE', 'ROUND']), make, 'lr'));
};

export const story = (it) => (it.kind === 'MORE'
  ? `האורך של מלבן גדול מהרוחב שלו ב-[[${it.n}]] ${CM}, והשטח שלו [[${it.S}]] ${SQ}`
  : `ההיקף של מלבן הוא [[${2 * it.n}]] ${CM}, והשטח שלו [[${it.S}]] ${SQ}. הרוחב הוא הצלע הקצרה`);

/* step 1 */
export const ask1 = 'מה הרוחב של המלבן? חשבו, ואז הזיזו';
export const slidersOf = (it) => [{ label: TEXT.slider, min: 1, max: it.max, start: it.start, unit: CM }];
/** the product of the student's own two sides: its value is written only once the step is over */
export const line = (it, w, over) => `השטח: [[${w} * ${lenOf(it, w)}${over ? ` = ${areaOf(it, w)}` : ''}]] ${SQ}`;
export const check1 = (it, w) => (w === it.w ? { ok: true } : { msg: `רוחב [[${w}]] ואורך [[${lenOf(it, w)}]]: השטח הוא [[${areaOf(it, w)}]] ${SQ}, ולא [[${it.S}]]` });
export const solved1 = (it) => `הרוחב [[${it.w}]] ${CM} והאורך [[${lenOf(it, it.w)}]] ${CM}, והשטח [[${it.w} * ${lenOf(it, it.w)} = ${it.S}]] ${SQ}`;
/** the picture: the frame holds every place of the slider, so the scale never changes */
export function pic(it, { v, tested, over }) {
  const was = !over && tested !== null && tested !== v ? tested : null;
  return { box: it.kind === 'MORE' ? [it.max + it.n, it.max] : [it.n - 1, it.max], w: v, l: lenOf(it, v), was: was === null ? null : { w: was, l: lenOf(it, was), S: areaOf(it, was) }, ok: over && v === it.w };
}
export const spec = (it) => ({ sliders: slidersOf(it), line: (w, over) => line(it, w, over), check: (w) => check1(it, w), answer: it.w, solved: solved1(it), pic: (view) => pic(it, view) });

/* step 2: x = the width */
export const ask2 = 'נסמן ב-[[x]] את הרוחב. איזו משוואה מתאימה לסיפור?';
const LEFT = {
  MORE: (k) => ({ OK: `x(x + ${k})`, LESS: `x(x - ${k})`, SUM: `x + x + ${k}`, SQUARE: `x^2 + ${k}` }),
  ROUND: (h) => ({ OK: `x(${h} - x)`, ALL: `x(${2 * h} - x)`, PLUS: `x(x + ${h})`, BOTH: `x(${2 * h} - 2x)` }),
};
const eq = (it, k) => `${LEFT[it.kind](it.n)[k]} = ${it.S}`;
export const opts2 = (it) => it.order.map((k) => ({ key: k, text: `[[${eq(it, k)}]]` }));
/** what the left side of a wrong option gives for the width that was found: the student sees that it is not the area */
export function valueAt(it, k) {
  const { w, n } = it;
  return { LESS: [`${w} * ${w - n < 0 ? `(${w - n})` : w - n}`, w * (w - n)], SUM: [`${w} + ${w} + ${n}`, 2 * w + n], SQUARE: [`${w}^2 + ${n}`, w * w + n], ALL: [`${w} * ${2 * n - w}`, w * (2 * n - w)], PLUS: [`${w} * ${w + n}`, w * (w + n)], BOTH: [`${w} * ${2 * n - 2 * w}`, w * (2 * n - 2 * w)] }[k];
}
const WHY = {
  LESS: '[[x]] הוא הרוחב, והאורך גדול ממנו, לא קטן ממנו',
  SUM: 'כאן מחברים את הרוחב והאורך, ולשטח כופלים',
  SQUARE: 'האורך הוא [[x + K]], וכופלים ב-[[x]] את כולו',
  ALL: 'רוחב ואורך ביחד הם רק חצי מההיקף',
  PLUS: 'הרוחב והאורך ביחד הם [[K]], לכן האורך הוא [[K - x]]',
  BOTH: 'אחרי שמורידים שני רוחבים נשארים שני אורכים, לא אחד',
};
export function wrong2(it, k) {
  const [t, v] = valueAt(it, k);
  return `${WHY[k].replaceAll('K', it.n)}: כש-[[x = ${it.w}]] יוצא [[${t} = ${v}]]`;
}
export const why2 = (it) => (it.kind === 'MORE' ? `הרוחב [[x]], האורך [[x + ${it.n}]], והשטח הוא המכפלה שלהם` : `הרוחב והאורך ביחד הם חצי מההיקף, [[${it.n}]], ולכן האורך [[${it.n} - x]]`);
export const lesson = (it) => `הרוחב שמצאתם, [[x = ${it.w}]], הוא פתרון של המשוואה [[${eq(it, 'OK')}]]`;
