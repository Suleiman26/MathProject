/* "פרבולה שזזה" (qtypes ix-3-2-d), tab "תרגול נוסף" of chapter "3. פרבולה–פרבולה" (slider plan 2026-12-21, batch 3 + Fable review).
   The first parabola is fixed and drawn, the second one opens the other way and its free number c is on the slider. Step 1 (slider = the
   answer): c for which they meet at x = p and x = −p. While the slider moves only the formula and the dot at height c follow; the second
   parabola is drawn after a check (the student's own). Step 2 (choice): for which c there are no common points. End: it moves freely.
   Changed: in half of the cards the picture is upside down (the fixed one opens down, the moving one up). Else the right range in step 2
   would always be "c < the smaller number".
   Cards: y = s(ax^2) + d and y = −s(ax^2) + c, a = ½, 1, 2, d = −3..3, |c| ≤ 7: 24 × 2, dealt without a repeat until all were seen.
   c runs over 12 places, from −4 to 7 (upside down: −7 to 4). Pure logic, no React. Tests: ./meeting-parabolas.test.mjs */
import { pick, shuffle } from '../linear-function/more-kit.js';
import { fq } from '../parabola-practice/types/pp-kit.js';
import { num, signed } from '../new/core.js';
import { firstThen } from '../../components/sort/sort-core.js';
import { COUNT, countOf, options, rangeMsg } from './slide-kit.js';

export const TEXT = {
  title: 'פרבולה שזזה',
  label1: '1. נפגשות במקום הנכון',
  label2: '2. בלי נקודות משותפות',
  slider: 'המספר ⁦c⁩',
  ask2: 'לאילו ערכי [[c]] אין לשתי הפרבולות נקודות משותפות?',
  lesson: 'כש-[[c]] משתנה שתי הנקודות מתקרבות, הופכות לנקודה אחת ונעלמות. זה קורה כששני הקודקודים נפגשים',
};
export function card(s, a, d, p, start, r = Math.random) {
  const C = d + 2 * s * a * p * p;
  return { s, a, d, p, C, start, none: -s, limit: d, letter: 'c', ...options(r, 'c', d, -s, C), sig: `${s}|${a}|${d}|${p}` };
}
export const range = (s) => (s > 0 ? [-4, 7] : [-7, 4]);
export const win = (it) => [[-7, 7], it.s > 0 ? [-6, 8] : [-8, 6]];
export const CARDS = [1, -1].flatMap((s) => [[0.5, 2], [1, 1], [1, 2], [2, 1]].flatMap(([a, p]) => [-3, -2, -1, 0, 1, 2, 3].map((d) => [s, a, s * d, p]))).filter(([s, a, d, p]) => Math.abs(d + 2 * s * a * p * p) <= 7);
export function start(r, s, C) { const [lo, hi] = range(s); return pick(r, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((v) => v !== C)); }
/** every card once, in a random order, then again */
export function deck(r = Math.random) {
  const first = card(1, 1, -1, 2, 2, r); let left = shuffle(r, CARDS).filter((c) => c.join('|') !== first.sig), last = first.sig, n = 0;
  return firstThen([first], () => {
    if (!left.length) { do { left = shuffle(r, CARDS); } while (left[left.length - 1].join('|') === last); }
    const [s, a, d, p] = left.pop(), it = card(s, a, d, p, start(r, s, d + 2 * s * a * p * p), r);
    last = it.sig; n += 1;
    return { ...it, key: `m${n}` };
  });
}
export const count = (it) => countOf(it.d, it.none);
export const y1 = (it, x) => it.s * it.a * x * x + it.d;
export const y2 = (it, c, x) => -it.s * it.a * x * x + c;
export const fixed = (it) => `y = ${fq(it.s * it.a, 0, it.d)}`;
const moving = (it) => fq(-it.s * it.a, 0, 0);

/* step 1 */
export const ask1 = (it) => `הפרבולה [[${fixed(it)}]] קבועה, ו-[[y = ${moving(it)} + c]] זזה. באיזה [[c]] הן נפגשות ב-[[x = ${it.p}]] וב-[[x = -${it.p}]]? חשבו, ואז הזיזו`;
export const sliders = (it) => [{ label: TEXT.slider, min: range(it.s)[0], max: range(it.s)[1], start: it.start }];
export function check1(it, c) {
  if (c === it.C) return { ok: true };
  return { msg: `עם [[c = ${c}]] הגובה של הפרבולה שזזה ב-[[x = ${it.p}]] הוא [[${num(y2(it, c, it.p))}]], והקבועה שם בגובה [[${num(y1(it, it.p))}]]` };
}
export const solved1 = (it) => `ב-[[x = ${it.p}]] שתיהן בגובה [[${num(y1(it, it.p))}]]: [[${num(-it.s * it.a * it.p * it.p)} ${signed(it.C)} = ${num(y1(it, it.p))}]], ולכן [[c = ${it.C}]]`;
export const line = (it) => (c, over) => (over ? `[[c = ${c}]]: ${COUNT[count(it)(c)]}` : { a: `y = ${moving(it)}`, hot: signed(c) });
export const meets = (it, c) => { const x = Math.sqrt((it.s * (c - it.d)) / (2 * it.a)); return count(it)(c) ? (x ? [-x, x] : [0]).map((v) => [v, y1(it, v)]) : []; };
/** plain data for SlidePad: the fixed parabola, two thin lines at x = ±p, the dot at height c; a second parabola only after a check */
export function pic(it, { v, tested, over }) {
  const items = [], keys = [{ tone: 'base', text: `[[${fixed(it)}]]` }];
  const two = (c, tone) => { items.push({ kind: 'para', a: -it.s * it.a, h: 0, k: c, tone }); keys.push({ tone, text: `[[c = ${c}]]` }); };
  items.push(...[-it.p, it.p].map((x) => ({ kind: 'up', x, tone: 'help' })), { kind: 'para', a: it.s * it.a, h: 0, k: it.d, tone: 'base' });
  if (tested !== null) two(tested, 'tested');
  const tone = over && v === it.C ? 'ok' : 'live';
  if (over) { two(v, tone); items.push(...meets(it, v).map((at) => ({ kind: 'point', at, tone }))); } else items.push({ kind: 'point', at: [0, v], tone });
  return { win: win(it), look: 'ix', items, keys, alt: `מערכת צירים ועליה הפרבולה הקבועה${over ? ' והפרבולה שזזה' : ''}` };
}
export const spec = (it) => ({ sliders: sliders(it), line: line(it), check: (c) => check1(it, c), answer: it.C, solved: solved1(it), pic: (view) => pic(it, view) });

/* step 2 */
export const wrong2 = (it, said) => rangeMsg({ ...it, count: (c) => `אז ${COUNT[count(it)(c)]}` }, said);
export const why2 = (it) => `עם [[c = ${it.d}]] הן נוגעות רק ב-[[(0, ${it.d})]], ${it.s > 0 ? 'ומתחת לזה' : 'ומעל זה'} הן לא נפגשות`;
