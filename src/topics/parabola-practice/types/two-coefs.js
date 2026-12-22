/* "דרך שתי נקודות" (qtypes pp-1-1-d), chapter "1. השפעת מקדמים" (slider plan 2026-12-21, batch 3 + Fable review).
   Step 1 (two sliders = the answer): two points are given, (0, c) and (p, q); set a and c so that y = ax^2 + c passes through both.
   While the sliders move only the formula and the dot at height c follow them; a parabola is drawn only after a check (the student's own).
   Step 2 (typed): y at an x outside the picture.
   Changed: his dashed parabola could be covered by eye, so only two of its points are given.
   Cards: a = ±½, ±1, ±2, ±3; p = ±1..±3 (|p| ≥ 2 in 3 of 5, there "a = how much it goes down" fails); c = ±1..±5; |q| ≤ 6 and never
   on 0 or −1 (the point would cover the number under it). Sliders: 8 × 11 places, the start is dealt and never right in either.
   Pure logic, no React. Tests: ./two-coefs.test.mjs */
import { fq, pt, ltr, pick, deckOf, readRows } from './pp-kit.js';
import { same } from '../../statistics/num-check.js';
import { num, signed } from '../../new/core.js';
import { firstThen } from '../../../components/sort/sort-core.js';

export const AS = [-3, -2, -1, -0.5, 0.5, 1, 2, 3];
export const CMAX = 5;
export const WIN = [[-7, 7], [-7, 7]];
export const TEXT = {
  title: 'שתי נקודות',
  label1: '1. שתי הנקודות',
  label2: '2. מחוץ לשרטוט',
  a: `המקדם ${ltr('a')}`,
  c: `המספר ${ltr('c')}`,
  lesson: '[[c]] הוא הגובה על ציר [[y]], ואת [[a]] מוצאים כשמציבים את הנקודה השנייה',
};

export function card(key, a, c, p, X, start) {
  return { key, a, c, p, q: a * p * p + c, X, Y: a * X * X + c, start, sig: `${a}|${c}|${p}` };
}
const CS = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
const BASE = { near: [], far: [] };
for (const a of AS) for (const p of [-3, -2, -1, 1, 2, 3]) for (const c of CS) {
  const q = a * p * p + c;
  if (Number.isInteger(q) && Math.abs(q) <= 6 && q !== 0 && q !== -1) BASE[Math.abs(p) === 1 ? 'near' : 'far'].push([a, c, p]);
}
export const CARDS = BASE.near.length + BASE.far.length;
export function make(r = Math.random, key = 'c1') {
  const [a, c, p] = pick(r, r() < 0.4 ? BASE.near : BASE.far);
  const X = pick(r, [-1, 1]) * pick(r, Math.abs(a) === 0.5 ? [6, 8, 10] : Math.abs(a) === 1 ? [4, 5, 6, 7, 8, 9] : [4, 5, 6]);
  return card(key, a, c, p, X, { a: pick(r, AS.filter((v) => v !== a)), c: pick(r, [0, ...CS].filter((v) => v !== c)) });
}
/** his two points */
export const FIRST = [card('first1', -2, 3, 1, 4, { a: 1, c: 0 })];
export const makeDeck = (r = Math.random) => firstThen(FIRST, deckOf(make, r, 'c'));

export const at = (v, x) => v.a * x * x + v.c;
export const formula = (v) => `y = ${fq(v.a, 0, v.c)}`;
const coef = (a) => (Math.abs(a) === 0.5 ? `${a < 0 ? '-' : ''}{1|2}` : num(a));
const fmtA = (a) => (Math.abs(a) === 0.5 ? `${a < 0 ? '−' : ''}½` : String(a).replace('-', '−'));

/* step 1 */
export const ask1 = (it) => `הפרבולה [[y = ax^2 + c]] עוברת דרך [[${pt(0, it.c)}]] ודרך [[${pt(it.p, it.q)}]], אבל היא לא מצוירת. חשבו את [[a]] ואת [[c]], הזיזו ובדקו: הפרבולה שלכם תצויר אחרי הבדיקה`;
export const sliders = (it) => [
  { key: 'a', label: TEXT.a, stops: AS, start: it.start.a, fmt: fmtA },
  { key: 'c', label: TEXT.c, min: -CMAX, max: CMAX, start: it.start.c },
];
export const line = (v) => ({ a: 'y =', hot: fq(v.a, 0, v.c) });
export function check1(it, v) {
  if (!same(v.c, it.c)) return { msg: `עם [[c = ${num(v.c)}]] הפרבולה חותכת את ציר [[y]] בגובה [[${num(v.c)}]], והנקודה שם בגובה [[${it.c}]]`, only: 'c' };
  if (same(v.a, it.a)) return { ok: true };
  return { msg: `עם [[a = ${coef(v.a)}]] ועם [[c = ${it.c}]] הגובה ב-[[x = ${it.p}]] הוא [[${num(at(v, it.p))}]], ולא [[${it.q}]]`, only: 'a' };
}
const sq = (x) => (x < 0 ? `(${x})^2` : `${x}^2`);
export const solved1 = (it) => `[[${it.p * it.p === 1 ? '' : it.p * it.p}a ${signed(it.c)} = ${it.q}]], ולכן [[a = ${coef(it.a)}]] והנוסחה היא [[${formula(it)}]]`;
/** plain data for SlidePad. Open: only the two given points and the student's own numbers */
export function pic(it, { v, tested, over }) {
  const items = [], keys = [], para = (w, tone) => { items.push({ kind: 'para', a: w.a, h: 0, k: w.c, tone }); keys.push({ tone, text: `[[${formula(w)}]]` }); };
  const right = over && same(v.a, it.a) && same(v.c, it.c);
  if (tested) para(tested, 'tested');
  const on = !over && same(v.c, it.c);                                        // the student's dot sits on the given one
  if (over) para(v, right ? 'ok' : 'live'); else if (!on) items.push({ kind: 'point', at: [0, v.c], tone: 'live' });
  items.push({ kind: 'point', at: [0, it.c], tone: right ? 'ok' : on ? 'live' : 'given' }, { kind: 'point', at: [it.p, it.q], tone: right ? 'ok' : 'given' });
  return { win: WIN, still: it.p < 0 ? 'right' : 'left', items, keys, alt: `מערכת צירים ועליה שתי נקודות: ${pt(0, it.c)} ו-${pt(it.p, it.q)}`.replace(/-(?=\d)/g, '−') };
}
export const spec = (it) => ({ sliders: sliders(it), line, check: (v) => check1(it, v), answer: { a: it.a, c: it.c }, solved: solved1(it), pic: (view) => pic(it, view) });

/* step 2 */
export const ask2 = (it) => `ומה הגובה של אותה פרבולה ב-[[x = ${it.X}]], מחוץ לשרטוט?`;
export const rows2 = [{ name: ltr('y =') }];
export function msg2(it, v) {
  const S = it.X * it.X, aS = it.a * S;
  if (same(v, it.a * 2 * it.X + it.c)) return `[[${sq(it.X)}]] הוא [[${S}]], ולא [[${2 * it.X}]]`;
  if (same(v, aS)) return `[[${num(aS)}]] הוא רק [[${fq(it.a, 0, 0)}]] ב-[[x = ${it.X}]], ויש בנוסחה גם מספר חופשי`;
  if (same(v, (it.a * it.X) ** 2 + it.c)) return `קודם מחשבים את [[${sq(it.X)}]], ורק אחר כך כופלים ${it.a < 0 ? 'במספר ' : 'ב-'}[[${coef(it.a)}]]`;
  if (same(v, -aS + it.c)) return `[[${sq(it.X)}]] הוא [[${S}]], והמקדם [[a]] הוא [[${coef(it.a)}]]: בדקו את הסימן`;
  return `קודם [[${sq(it.X)} = ${S}]], אחר כך כופלים במקדם [[a]], ובסוף מוסיפים את [[c]]`;
}
export function check2(it, vals) {
  const r = readRows(vals, [ltr('y')]);
  if (!r.nums) return r;
  return same(r.nums[0], it.Y) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg2(it, r.nums[0])] };
}
const times = (it) => (it.a === 1 ? '' : it.a === -1 ? '-' : `${coef(it.a)} * `);
export const solved2 = (it) => `[[${sq(it.X)} = ${it.X * it.X}]], ולכן [[${times(it)}${it.X * it.X} ${signed(it.c)} = ${num(it.Y)}]]`;
