/* "מפושט עד הסוף?" (qtypes pr-4-2-h), tab "תרגול נוסף" of chapter "4. שורשים" (unit "ב. פישוט שורשים").
   Four writings c√R. Step 1: mark the ones already fully simplified (R has no square factor but 1).
   Step 2: simplify the others to (c·k)√r, where R = k²·r with the biggest square k². Pure logic, no React.
   Screen: ./SimplestRoot.jsx. Tests: node --test src/topics/powers-roots/simplest-root.test.mjs
   Math inside Hebrew is [[…]] (M, src/topics/new/rich.jsx: "2√18" = the shared <Root>, bar over 18).
   Radicands: simplified R square-free 2–70; not simplified R 8–75 with a square factor, never a square itself.
   Weights (tested): S evens ×2, NS odds ×4, so "even", "big", "bare √", "big coefficient" do not tell. c 1–5 both.
   A card: 1–3 simplified (bag 1, 2, 2, 3), four different writings, order shuffled; the idea's card first. */
import { readInt } from './hidden-base.js';

const NB = '\u00a0';
const sp = (s) => String(s).replace(/ /g, NB);

/** R = k² · r with the biggest square k² (r square-free) */
export function split(R) {
  let k = 1;
  for (let j = 2; j * j <= R; j++) if (R % (j * j) === 0) k = j;
  return { k, r: R / (k * k) };
}
const isSq = (n) => Number.isInteger(Math.sqrt(n));
export const S_LIST = [];
export const NS_LIST = [];
for (let R = 2; R <= 75; R++) {
  const { k } = split(R);
  if (k === 1 && R <= 70) S_LIST.push(R);
  else if (k > 1 && R >= 8 && !isSq(R)) NS_LIST.push(R);
}
const S_W = S_LIST.map((R) => [R, R % 2 === 0 ? 2 : 1]);
const NS_W = NS_LIST.map((R) => [R, R % 2 === 1 ? 4 : 1]);
function weighted(r, pairs) {
  const total = pairs.reduce((s, p) => s + p[1], 0);
  let x = r() * total;
  for (const [v, w] of pairs) { if ((x -= w) < 0) return v; }
  return pairs[pairs.length - 1][0];
}

export function item(c, R) {
  const { k, r } = split(R);
  return { c, R, k, r, simple: k === 1, disp: `${c === 1 ? '' : c}√${R}`, C: c * k };
}
export const draw = (r, simple) => item(1 + Math.floor(r() * 5), weighted(r, simple ? S_W : NS_W));

export const IDEA = [item(2, 18), item(3, 8), item(6, 2), item(5, 3)];
const BAG = [1, 2, 2, 3];

let serial = 0;
/** cards of four; `idea` = the idea's 2√18, 3√8, 6√2, 5√3 first */
export function makeDeck(r = Math.random, { idea = false } = {}) {
  let bag = [];
  let first = idea;
  return () => {
    serial += 1;
    if (first) { first = false; return { key: `fd${serial}`, items: IDEA.slice() }; }
    if (!bag.length) { bag = BAG.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
    const nS = bag.shift();
    const out = [];
    for (let i = 0; i < 4; i++) {
      let it, guard = 0;
      do it = draw(r, i < nS); while (out.some((x) => x.disp === it.disp) && ++guard < 100);
      out.push(it);
    }
    for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return { key: `fd${serial}`, items: out };
  };
}

export const TEXT = {
  title: 'מפושט עד הסוף?',
  intro: 'סמנו את הכתיבות שכבר מפושטות עד הסוף, ואחר כך פשטו את האחרות.',
  label1: 'אילו מפושטות עד הסוף?', // fixed: step names in the answer stats
  label2: 'פשטו את האחרות',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  none: 'סמנו את הכתיבות שכבר מפושטות עד הסוף.',
  all: 'השלימו את כל התיבות.',
  whole: 'כתבו בכל תיבה מספר שלם אחד.',
  pos: 'המקדם והמספר בשורש הם מספרים שלמים מ-1 ומעלה.',
  simple: 'מפושט',
  todo: 'לפשט',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (k) => (k === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${k} תרגילים`);
const more = (n) => (n <= 0 ? '' : n === 1 ? ' יש עוד סימון אחד לא נכון.' : ` יש עוד ${n} סימונים לא נכונים.`);

/** step 1: marks = [bool × 4] → { note } | { ok } | { msg } */
export function check1(items, marks) {
  if (!marks.some(Boolean)) return { note: TEXT.none };
  const bad = items.map((it, i) => (!!marks[i] !== it.simple ? i : -1)).filter((i) => i >= 0);
  if (!bad.length) return { ok: true };
  const it = items[bad[0]];
  const msg = it.simple
    ? `[[${sp(it.disp)}]] כבר מפושט: ל-[[${it.R}]] אין מחלק שהוא ריבוע, חוץ מ-1.`
    : `[[${sp(it.disp)}]] עוד לא מפושט: [[${it.R}]] מתחלק ב-[[${it.k * it.k}]], שהוא ריבוע.`;
  return { msg: msg + more(bad.length - 1), bad };
}

const big = (R) => { const { k } = split(R); return k * k; };
const dispOf = (C, R) => `${C === 1 ? '' : C}√${R}`;

/** step 2: rows = the not-simplified items in order; vals = [c0, r0, c1, r1, …] → { empty } | { note } | { ok } | { msg, bad } */
export function check2(rows, vals) {
  const raw = rows.map((_, i) => [readInt(vals[2 * i]), readInt(vals[2 * i + 1])]);
  const flat = raw.flat();
  if (flat.every((x) => x.empty)) return { empty: true };
  if (flat.some((x) => x.empty)) return { note: TEXT.all };
  if (flat.some((x) => x.format)) return { note: TEXT.whole };
  const nums = raw.map(([a, b]) => [Number(a.v), Number(b.v)]);
  if (nums.flat().some((x) => x < 1)) return { note: TEXT.pos };
  const bad = rows.map((it, i) => (nums[i][0] === it.C && nums[i][1] === it.r ? -1 : i)).filter((i) => i >= 0);
  if (!bad.length) return { ok: true };
  const it = rows[bad[0]];
  const [C, R] = nums[bad[0]];
  const mine = dispOf(C, R);
  let msg;
  if (BigInt(C) * BigInt(C) * BigInt(R) !== BigInt(it.c * it.c * it.R)) {
    msg = `[[${sp(`(${mine})^2 = ${BigInt(C) * BigInt(C) * BigInt(R)}`)}]], אבל [[${sp(`(${it.disp})^2 = ${it.c * it.c * it.R}`)}]].`;
  } else if (C === it.c && R === it.R) {
    msg = `עוד לא פישטתם: [[${R}]] מתחלק ב-[[${big(R)}]]`;
  } else {
    msg = `[[${sp(mine)}]] שווה ל-[[${sp(it.disp)}]], אבל אפשר להמשיך: [[${R}]] מתחלק ב-[[${big(R)}]].`;
  }
  if (bad.length > 1) msg += ' גם בשורה אחרת יש טעות.';
  return { msg, bad };
}

export const answerLine = (it) => sp(`${it.disp} = ${dispOf(it.C, it.r)}`);
export function lesson(items) {
  const it = items.find((x) => !x.simple);
  const steps = `${it.disp} = ${it.c > 1 ? `${it.c} · ` : ''}√${it.k * it.k} · √${it.r} = ${dispOf(it.C, it.r)}`;
  return `מפושט עד הסוף: במספר שבשורש לא נשאר מחלק שהוא ריבוע, חוץ מ-1. מוציאים את הריבוע הגדול ביותר: [[${sp(steps)}]]`;
}
