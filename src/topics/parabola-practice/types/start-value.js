/* "מה היה בהתחלה?" (qtypes pp-7-1-c), chapter "7. חיתוך ציר y" (plan-parabola-practice-3.md + Fable MUSTs).
   A story formula, both ∩: greenhouse (temperature, t hours) or ball (height, t seconds). Forms 50 / 50, drawn first:
     S  y = At^2 + Bt + C: the last number is the START (t = 0). Greenhouse A = −1, top time h ∈ 3…6, C ∈ 6…20, h^2 + C ≤ 40,
        C ≠ h (Fable MUST 2: "after how many hours" would also be true); ball A = −5, B = 20 or 30 (top at t = 2 or 3, never
        t = 1: Fable MUST 1, the t = 1 value would be the top; two B so "top − start" is not one constant: Fable result MUST),
        C ∈ 3…12 (never 1 or 2: no time; C = 3 with p = 3 dropped), top ≤ 57 m.
     V  y = A(t − p)^2 + q: the last number is the TOP. Greenhouse p ∈ 2…5, start q − p^2 ∈ 4…20; ball p ∈ {1, 2}, start ∈ 1…12.
   Step 1: what the last number N means (4 meanings in story words; S → the start, V → the top). Step 2: the value that is
   NOT written (S → the top, V → the start). No step-1 or step-2 message ever prints the step-2 answer (checked here, per card).
   Fixed card (Sulaiman's example): greenhouse y = −t^2 + 8t + 12 (S: 12 = the start, the top 28).
   Pure logic, no React. Tests: ./start-value.test.mjs */
import { fq, fv, ltr, shuffle, deckOf, readRows } from './pp-kit.js';
import { withFixed } from '../../equations-advanced/more-kit.js';
import { same } from '../../statistics/num-check.js';
import { num } from '../../new/core.js';

const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const T = (s) => s.replace(/x/g, 't');

export const WORDS = {
  g: {
    head: 'הטמפרטורה בחממה, במעלות, [[t]] שעות אחרי תחילת המדידה:',
    opts: { start: 'הטמפרטורה ברגע שהמדידה התחילה', top: 'הטמפרטורה הגבוהה ביותר', when: 'אחרי כמה שעות הכי חם', rate: 'בכמה מעלות הטמפרטורה עולה בכל שעה' },
    notTime: 'הוא ערך של הטמפרטורה, לא מספר שעות',
    rate: (d1, d2) => `השינוי בשעה הראשונה [[${num(d1)}]] מעלות, ובשעה השנייה [[${num(d2)}]]: הוא לא קבוע`,
    topAt: (p) => `הכי חם כאשר [[t = ${p}]]`,
    askTop: 'מה הייתה הטמפרטורה הגבוהה ביותר?', askStart: 'מה הייתה הטמפרטורה בתחילת המדידה?', unit: 'מעלות',
    typedStart: (c, y1) => `[[${num(c)}]] היא הטמפרטורה בהתחלה, וכבר כאשר [[t = 1]] היא [[${num(y1)}]]`,
    typedWhen: (p) => `[[${num(p)}]] הוא מספר השעות שאחריהן הכי חם: הציבו אותו בנוסחה`,
    topHow: 'הכי חם בקודקוד, כאשר [[t = {-b|2a}]]: הציבו אותו בנוסחה',
  },
  b: {
    head: 'הגובה של כדור, במטרים, [[t]] שניות אחרי שנזרק:',
    opts: { start: 'הגובה של הכדור ברגע הזריקה', top: 'הגובה הגבוה ביותר של הכדור', when: 'אחרי כמה שניות הכדור הכי גבוה', rate: 'בכמה מטרים הכדור עולה בכל שנייה' },
    notTime: 'הוא ערך של הגובה, לא מספר שניות',
    rate: (d1, d2) => `השינוי בשנייה הראשונה [[${num(d1)}]] מטרים, ובשנייה השנייה [[${num(d2)}]]: הוא לא קבוע`,
    topAt: (p) => `הכדור הכי גבוה כאשר [[t = ${p}]]`,
    askTop: 'מה הגובה הגבוה ביותר של הכדור?', askStart: 'מאיזה גובה נזרק הכדור?', unit: 'מטרים',
    typedStart: (c, y1) => `[[${num(c)}]] הוא הגובה ברגע הזריקה, וכבר כאשר [[t = 1]] הוא [[${num(y1)}]]`,
    typedWhen: (p) => `[[${num(p)}]] הוא מספר השניות שאחריהן הכדור הכי גבוה: הציבו אותו בנוסחה`,
    topHow: 'הכדור הכי גבוה בקודקוד, כאשר [[t = {-b|2a}]]: הציבו אותו בנוסחה',
  },
};
export const TEXT = {
  title: 'מה היה בהתחלה?', label1: 'מה אומר המספר', labelTop: 'הערך הגבוה ביותר', labelStart: 'הערך בהתחלה',
  lesson: 'בצורה [[y = at^2 + bt + c]] המספר החופשי הוא הערך בהתחלה (כאשר [[t = 0]]), ובצורה [[y = a(t - p)^2 + q]] המספר [[q]] הוא הערך בקודקוד',
};

/** y = A(t − p)^2 + q; S cards show it expanded (B, C), V cards as it is. N = the last number shown */
function card(key, story, form, A, p, q, r = null) {
  const B = -2 * A * p, C = A * p * p + q;
  const it = { key, story, form, A, p, q, B, C, N: form === 'S' ? C : q, ans: form === 'S' ? q : C, sig: `${story}|${form}|${p}|${q}` };
  it.right = form === 'S' ? 'start' : 'top';
  const W = WORDS[story].opts;
  const keys = ['start', 'top', 'when', 'rate'];
  it.opts = (r ? shuffle(r, keys) : keys).map((k) => ({ key: k, text: W[k] }));
  return it;
}
export const yAt = (it, t) => it.A * (t - it.p) ** 2 + it.q;
export const formula = (it) => T(it.form === 'S' ? fq(it.A, it.B, it.C) : fv(it.A, it.p, it.q));
export const head = (it) => `${WORDS[it.story].head} [[y = ${formula(it)}]]`;
export const ask1 = (it) => `מה אומר המספר [[${num(it.N)}]] בנוסחה?`;

export function wrong1(it, said) {
  const w = WORDS[it.story];
  if (said === 'start') return `בנוסחה הזאת [[${num(it.q)}]] מתקבל כאשר [[t = ${num(it.p)}]], ולא כאשר [[t = 0]]`;
  if (said === 'top') return `[[${num(it.C)}]] מתקבל כאשר [[t = 0]], וכבר כאשר [[t = 1]] מקבלים [[${num(yAt(it, 1))}]]`;
  if (said === 'when') return `[[${num(it.N)}]] ${w.notTime}`;
  return w.rate(yAt(it, 1) - yAt(it, 0), yAt(it, 2) - yAt(it, 1));
}
export const why1 = (it) => (it.form === 'S'
  ? `כאשר [[t = 0]] האיברים עם [[t]] מתאפסים, ונשאר [[${num(it.C)}]]`
  : `[[${T(fv(it.A, it.p, 0))}]] הוא 0 או שלילי, ולכן ${WORDS[it.story].topAt(num(it.p))}`);

export const label2 = (it) => (it.form === 'S' ? TEXT.labelTop : TEXT.labelStart);
export const ask2 = (it) => (it.form === 'S' ? WORDS[it.story].askTop : WORDS[it.story].askStart);
export const rows2 = (it) => [{ name: ltr('y ='), unit: WORDS[it.story].unit }];
export function msg2(it, t) {
  const w = WORDS[it.story];
  if (it.form === 'S') {
    if (same(t, it.C)) return [w.typedStart(it.C, yAt(it, 1))];
    if (same(t, it.p)) return [w.typedWhen(it.p)];
    return [w.topHow];
  }
  if (same(t, it.q)) return [`[[${num(it.q)}]] מתקבל כאשר [[t = ${num(it.p)}]], וההתחלה היא כאשר [[t = 0]]`];
  if (same(t, it.q - it.A * it.p * it.p)) {
    return [it.A === -1
      ? `[[(0 - ${num(it.p)})^2 = ${num(it.p * it.p)}]], ולפני הסוגריים יש מינוס`
      : `[[(0 - ${num(it.p)})^2 = ${num(it.p * it.p)}]], ולפני הסוגריים יש [[${num(it.A)}]]`];
  }
  if (it.A !== -1 && same(t, it.q - it.p * it.p)) return [`לפני הסוגריים יש [[${num(it.A)}]]`];
  return ['ההתחלה היא כאשר [[t = 0]]: הציבו אותו בנוסחה'];
}
export function check2(it, vals) {
  const rd = readRows(vals, ['הערך']);
  if (!rd.nums) return rd;
  return same(rd.nums[0], it.ans) ? { ok: [true], msgs: [] } : { ok: [false], msgs: msg2(it, rd.nums[0]) };
}
export const solved2 = (it) => (it.form === 'S'
  ? `הערך הגבוה ביותר: [[y = ${num(it.ans)}]], כאשר [[t = ${num(it.p)}]]`
  : `הערך בהתחלה: [[y = ${num(it.ans)}]], כאשר [[t = 0]]`);

/** every number a message prints (exponents left out) */
export const numsIn = (s) => [...String(s).replace(/\^\d+/g, '').matchAll(/-?\d+(\.\d+)?/g)].map((m) => Number(m[0]));
/** all texts of the card a student can see before solving step 2 (step-1 messages + why, step-2 messages for typed slips) */
export function leakTexts(it) {
  const s1 = it.opts.filter((o) => o.key !== it.right).map((o) => wrong1(it, o.key));
  const typed = [it.N, it.p, it.q, it.C, it.q - it.A * it.p * it.p, it.q - it.p * it.p, it.ans + 1].filter((t) => !same(t, it.ans));
  return [...s1, why1(it), ...typed.flatMap((t) => msg2(it, t).map((m) => m.replace(/^\[\[-?[\d.]+\]\]/, '')))];   // the typed number itself left out
}
const leaks = (it) => leakTexts(it).some((s) => numsIn(s).includes(it.ans));

export function make(r = Math.random, key = 'v1') {
  const story = r() < 0.5 ? 'g' : 'b';
  const form = r() < 0.5 ? 'S' : 'V';
  for (;;) {
    let it;
    if (form === 'S' && story === 'g') {
      const h = ri(r, 3, 6), c = ri(r, 6, 20);                       // h ≥ 3 (Fable SHOULD: with h = 2 "add the last two numbers" is the top)
      if (h * h + c > 40 || c === h) continue;
      it = card(key, story, form, -1, h, h * h + c, r);
    } else if (form === 'S') {
      const c = ri(r, 3, 12), p = ri(r, 2, 3);                      // B = 20 or 30 (Fable result MUST: top − start not one constant)
      it = card(key, story, form, -5, p, 5 * p * p + c, r);
    } else if (story === 'g') {
      const p = ri(r, 2, 5), s = ri(r, 4, 20);
      it = card(key, story, form, -1, p, s + p * p, r);
    } else {
      const p = ri(r, 1, 2), s = ri(r, 1, 12);
      it = card(key, story, form, -5, p, s + 5 * p * p, r);
    }
    if (it.N === it.p || it.N === 0 || it.N === 1 || leaks(it)) continue;
    return it;
  }
}
export const FIXED = [(key) => card(key, 'g', 'S', -1, 4, 28)];
export function makeDeck(r = Math.random) {
  const fx = FIXED.map((f) => (key) => { const it = f(key); return { ...it, opts: shuffle(r, it.opts) }; });
  return withFixed(r, deckOf(make, r, 'v'), fx);
}
