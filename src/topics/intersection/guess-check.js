/* "קודם מנחשים, אחר כך בודקים" (qtypes ix-1-1-d), tab "תרגול נוסף" of chapter "1. ישר–ישר"; UI ./GuessCheck.jsx.
   Step 1 two drawn lines without equations: mark where they meet; only then the two equations come, with the point put into both ·
   step 2 (no drawing) two other lines and a point: on both, only on the first, only on the second, on neither (25% each).
   Pure logic, no React. Tests: node --test src/topics/intersection/guess-check.test.mjs
   Card: slopes ±1..±3 of different sign or ≥ 2 apart (Fable: else they cross at a thin angle); the point in ±1..±4, b ≠ 0, window ±5.
   Step 2: slopes ±1..±4, |b| ≤ 9, x in ±1..±5; a line that misses the point misses it by a usual slip (the sign of b, the sign of m · x)
   or by 1..3. In a third of "neither" both lines meet over that x, so "they are equal → on both" fails. */
import { num } from '../new/core.js';
import { ri, pick, br, lineStr } from '../linear-function/more-kit.js';
import { checkSet, lineOf, tidy, xy } from '../../components/graph/graph-core.js';
import { makeDeckOf } from './more-kit.js';

export const TEXT = {
  title: 'קודם מנחשים, אחר כך בודקים',
  head: 'לפניכם שני ישרים, בלי המשוואות',
  label1: 'ניחוש מהציור', ask1: 'איפה הישרים נחתכים? סמנו את הנקודה',
  same: 'הנקודה מתאימה לשתי המשוואות, ולכן היא באמת על שני הישרים',
  label2: 'בדיקה בלי ציור',
  lesson: 'נקודת החיתוך מתאימה לשתי המשוואות, ולכן אפשר לבדוק אותה בהצבה בשתיהן',
};
export const WIN = [[-5, 5], [-5, 5]];
export const COLORS = ['#2563eb', '#d97706'];                    // the topic's blue; amber, because red means "wrong" on the graph step
export const KINDS = ['both', 'first', 'second', 'none'];
export const OPTS = [{ key: 'both', text: 'על שני הישרים' }, { key: 'first', text: 'רק על הישר הראשון' }, { key: 'second', text: 'רק על הישר השני' }, { key: 'none', text: 'על אף אחד מהם' }];

const nz = (r, n) => ri(r, 1, n) * pick(r, [-1, 1]);
/** at = the crossing, ms = the two slopes, two = { p: [x, y], lines: [[m, b], [m, b]] } of step 2 */
export function card(kind, at, ms, two, key) {
  const lines = ms.map((m) => [m, at[1] - m * at[0]]);
  return { key, kind, at, lines, two, sig: `${at}|${ms}|${two.p}|${two.lines}` };
}
const shapes = (it) => it.lines.map(([m, b], i) => ({ ...lineOf([0, b], [1, m + b]), color: COLORS[i] }));
function second(r, kind) {
  const meet = kind === 'none' && r() < 1 / 3;
  for (;;) {
    const x = nz(r, 5), ms = [nz(r, 4), nz(r, 4)], bs = [nz(r, 9), nz(r, 9)]; if (ms[0] === ms[1]) continue;
    const on = [kind === 'both' || kind === 'first', kind === 'both' || kind === 'second'], v = ms.map((m, i) => m * x + bs[i]);
    if (meet) { bs[1] = (ms[0] - ms[1]) * x + bs[0]; v[1] = v[0]; if (!bs[1] || Math.abs(bs[1]) > 9) continue; }
    let y;
    if (on[0]) y = v[0]; else if (on[1]) y = v[1]; else { const i = ri(r, 0, 1); y = pick(r, [ms[i] * x - bs[i], -ms[i] * x + bs[i], v[i] + nz(r, 3)]); }
    if (on.some((o, i) => o !== (v[i] === y)) || Math.abs(y) > 20 || !y) continue;
    if (kind === 'none' && meet !== (v[0] === v[1])) continue;
    if (kind === 'first' || kind === 'second') {                // the other line misses by a usual slip or by a little
      const i = kind === 'first' ? 1 : 0, miss = [ms[i] * x - bs[i], -ms[i] * x + bs[i]]; if (!miss.includes(y) && Math.abs(v[i] - y) > 3) continue;
    }
    return { p: [x, y], lines: ms.map((m, i) => [m, bs[i]]) };
  }
}
export function make(r = Math.random, kind = 'both', key = 'gc') {
  for (;;) {
    const at = [nz(r, 4), nz(r, 4)], ms = [nz(r, 3), nz(r, 3)];
    if (ms[0] === ms[1] || (ms[0] * ms[1] > 0 && Math.abs(ms[0] - ms[1]) < 2)) continue;
    const it = card(kind, at, ms, second(r, kind), key);
    if (it.lines.some(([, b]) => !b || Math.abs(b) > 9) || !tidy(WIN, shapes(it)) || !tidy(WIN, shapes(it), [at])) continue;
    if (it.two.lines.some(([m, b]) => it.lines.some(([n, c]) => n === m && c === b))) continue;   // a line of step 2 must not be on the screen already
    return it;
  }
}
export const FIXED = [(key) => card('first', [2, 3], [1, -2], { p: [3, 5], lines: [[2, -1], [-1, 9]] }, key)];
export const makeDeck = (r = Math.random) => makeDeckOf(r, KINDS, [2, 2, 2, 2], make, 'gc', FIXED);

/* step 1 */
export function msg1(it, p) {
  const on = it.lines.filter(([m, b]) => m * p[0] + b === p[1]).length;
  return on ? `הנקודה [[${xy(p)}]] נמצאת רק על אחד הישרים` : `הנקודה [[${xy(p)}]] לא נמצאת על אף אחד מהישרים`;
}
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, win: WIN, look: 'ix', still: 'left', n: 1, given: shapes(it), answer: [it.at],
  check: (v) => checkSet(v, [it.at], (p) => msg1(it, p)), after: () => [], solved: `הישרים נחתכים בנקודה [[${xy(it.at)}]]`,
});
/** -2, 2, 7 → '-2 · 2 + 7' ; 1, 2, 1 → '2 + 1' ; -1, 2, 7 → '-2 + 7' ; -1, -3, 7 → '-(-3) + 7' */
export const put = (m, x, b) => `${m === 1 ? num(x) : m === -1 ? `-${br(x)}` : `${m} · ${br(x)}`} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
/** the two equations that come after step 1: { eq, sub, color } */
export const proof = (it) => it.lines.map(([m, b], i) => ({ eq: lineStr(m, b), sub: `${put(m, it.at[0], b)} = ${it.at[1]}`, color: COLORS[i] }));
export const proofHead = (it) => `עכשיו המשוואות גלויות, ומציבים בהן [[x = ${it.at[0]}]]`;

/* step 2: the substitutions (sub) are shown only once it is answered */
export const eqs2 = (it) => it.two.lines.map(([m, b]) => { const v = m * it.two.p[0] + b; return { eq: lineStr(m, b), sub: `${put(m, it.two.p[0], b)} = ${v}`, on: v === it.two.p[1] }; });
export function why2(it) {
  const [x, y] = it.two.p, [a, b] = it.two.lines.map(([m, c]) => m * x + c);
  const where = { both: 'שתי המשוואות נותנות', first: 'רק המשוואה הראשונה נותנת', second: 'רק המשוואה השנייה נותנת', none: 'אף משוואה לא נותנת' }[a === y ? (b === y ? 'both' : 'first') : b === y ? 'second' : 'none'];
  return `כאשר [[x = ${x}]] ${where} [[${y}]], ה-[[y]] של הנקודה`;
}
export const step2 = (it) => ({
  kind: 'choice', label: TEXT.label2, ask: `על איזה ישר נמצאת הנקודה [[${xy(it.two.p)}]]?`, opts: OPTS, right: it.kind, why: why2(it), wrong: why2(it),
});
