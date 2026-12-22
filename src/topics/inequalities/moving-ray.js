/* "הקצה שנוסע" (qtypes ineq-2-2-e), chapter "2. ציר מספרים" (slider plan 2026-12-21 + Fable review).
   Step 1 (slider = the answer): x + a < 3 (also 2x + a, and ≤ > ≥): which a brings the edge of the ray to 5? The inequality above
   the slider holds the student's own a; the ray of a value is drawn only by a check, then it stays, grey, with its own "a = 2".
   Step 2 (one tap): now a grows or shrinks by 2 or 4: to which side does the edge move, and by how much? With 2x only by half.
   Changed from the idea: the ray does not follow the slider while the step is open (it would be moved to 5 by eye); it does once the
   exercise is over. Fable: a also shrinks, so "left" is not always right.
   Cards: p = 1, 2; n 1…9; edge ±1…±6; a = n − p·edge, −9…9 (19 places), never 0 and never the edge itself; the signs equally often.
   The slider starts at a number dealt by chance, at least 3 away from the right one.
   First his own: x + a < 3, edge 5. Pure logic, no React. Tests: ./moving-ray.test.mjs */
import { bag, deckOf, pick, num, relOf, relStr } from './iq-kit.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'הקצה שנוסע',
  label1: '1. מביאים את הקצה למקום',
  label2: '2. לאן הקצה זז?',
  slider: 'המספר ⁦a⁩',
};
export const MAX = 9, REACH = 10;
const OPS = ['<', '<=', '>', '>='], EDGES = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
export const aFor = (p, n, e) => n - p * e;
const okA = (a) => a !== 0 && Math.abs(a) <= MAX;
export const POOL = [1, 2].flatMap((p) => EDGES.flatMap((e) => Array.from({ length: 9 }, (_, i) => ({ p, n: i + 1, e }))))
  .filter(({ p, n, e }) => okA(aFor(p, n, e)) && aFor(p, n, e) !== e);
/** how a changes in step 2 */
export const STEPS = [2, -2, 4, -4];
export const card = (key, { p, n, e }, op, d, start) => ({ key, p, n, e, op, d, start, a: aFor(p, n, e), sig: `${p}|${n}|${e}` });
export const startFor = (r, a) => { for (;;) { const s = Math.floor(r() * (2 * MAX + 1)) - MAX; if (Math.abs(s - a) >= 3) return s; } };
const fitsD = (q, d) => Math.abs(aFor(q.p, q.n, q.e) + d) <= MAX;
export const FIRST = { p: 1, n: 3, e: 5 };
export function makeDeck(r = Math.random) {
  const kinds = bag(r, [1, 2].flatMap((p) => STEPS.map((d) => [p, d]))), op = bag(r, OPS);
  const make = (q, [p, d], key) => { const c = pick(q, POOL.filter((x) => x.p === p && fitsD(x, d))); return card(key, c, op(), d, startFor(q, aFor(c.p, c.n, c.e))); };
  return firstThen([card('first', FIRST, '<', 2, startFor(r, aFor(1, 3, 5)))], deckOf(r, kinds, make, 'mr'));
}

const px = (p) => (p === 1 ? 'x' : `${p}x`);
const sgn = (a) => (a < 0 ? `- ${-a}` : `+ ${a}`);
/** the inequality with a number in the place of a */
export const withA = (it, a) => `${px(it.p)} ${sgn(a)} ${it.op} ${it.n}`;
export const given = (it) => `${px(it.p)} + a ${it.op} ${it.n}`;
/** where the ray of this a ends, and which part of the line it colours */
export const edgeOf = (it, a) => (it.n - a) / it.p;
export const isLeft = (it) => it.op[0] === '<';
export const isFull = (it) => it.op.length === 2;
export const rayOf = (it, a) => ({ ends: [{ v: edgeOf(it, a), full: isFull(it) }], on: [isLeft(it), !isLeft(it)] });
/** the drawn part of the axis: every edge of a −9…9 with one unit to spare; it follows from the card's p and n, both given */
export const windowOf = (it) => (it.p === 1 ? { min: it.n - REACH, max: it.n + REACH } : { min: Math.floor((it.n - MAX) / 2) - 2, max: Math.ceil((it.n + MAX) / 2) + 2 });

/* step 1 */
export const ask1 = (it) => `את הפתרון של [[${given(it)}]] מסמנים על הציר. איזה [[a]] מביא את הקצה של הקו הצבוע אל [[${it.e}]]? חשבו, ואז הזיזו`;
export const sliderOf = (it) => [{ label: TEXT.slider, min: -MAX, max: MAX, start: it.start }];
export const line = (it, a) => ({ a: px(it.p), hot: sgn(a), b: `${it.op} ${it.n}` });
export const check1 = (it, a) => (a === it.a ? { ok: true } : { msg: `עם [[a = ${num(a)}]] הקצה הוא [[${num(edgeOf(it, a))}]], ולא [[${it.e}]]` });
export const solved1 = (it) => `הפתרון של [[${withA(it, it.a)}]] הוא [[${relStr(relOf(isLeft(it), isFull(it)), it.e)}]]`;
/** the open picture: the wanted place and the ray of the last wrong check; the right ray only once the step is over */
export function pic(it, { v, tested, over }) {
  const c = windowOf(it), was = !over && tested !== null ? { a: tested, ray: rayOf(it, tested) } : null;
  return { c, e: it.e, was, ray: over ? rayOf(it, v) : null, ok: over && v === it.a, a: over ? v : null };
}
export const spec = (it) => ({ sliders: sliderOf(it), line: (a) => line(it, a), check: (a) => check1(it, a), answer: it.a, solved: solved1(it), pic: (view) => pic(it, view) });

/* step 2: side × how far; the two distances are the change of a and half of it */
export const ask2 = (it) => `אם [[a]] ${it.d > 0 ? 'יגדל' : 'יקטן'} עכשיו ב-[[${Math.abs(it.d)}]], לאן יזוז הקצה?`;
const text = (left, by) => `${left ? 'שמאלה' : 'ימינה'} ב-[[${by}]]`;
export const opts2 = (it) => [true, false].flatMap((left) => [Math.abs(it.d) / 2, Math.abs(it.d)].map((by) => ({ key: `${left ? 'L' : 'R'}${by}`, text: text(left, by) })));
export const right2 = (it) => `${it.d > 0 ? 'L' : 'R'}${Math.abs(it.d) / it.p}`;
export const facts2 = (it) => `עם [[a = ${it.a + it.d}]] הקצה הוא [[${num(edgeOf(it, it.a + it.d))}]]`;
export const wrong2 = (it) => `${facts2(it)}, וקודם הוא היה [[${it.e}]]`;
export const why2 = (it) => `${facts2(it)}: ${text(it.d > 0, Math.abs(it.d) / it.p)} מהמקום הקודם`;
export const lesson = (it) => (it.p === 1
  ? 'כשהמספר שמוסיפים ל-[[x]] גדל, הקצה זז שמאלה, וכשהוא קטן, הקצה זז ימינה'
  : 'כשהמספר שמוסיפים ל-[[2x]] גדל, הקצה זז שמאלה, וכשהוא קטן, הקצה זז ימינה, ותמיד רק בחצי מהשינוי');
