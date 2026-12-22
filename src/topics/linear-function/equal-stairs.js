/* "מדרגות שוות" (qtypes lf-5-1-f), tab "תרגול נוסף" of chapter "5. חישוב שיפוע" (slider plan 2026-12-21, batch 3 + Fable review).
   Three stairs with one slope. Step 1 (slider = the answer): so much to the right is given, how much up or down? Step 2 (slider): so much
   up or down is given, how much to the right? Step 3 (typed): a stair far too long for the picture. The stair is drawn from the
   student's own numbers; its slope is said only after a check, and the line of the wanted slope only when a step is over.
   Changed: the given side is written in the question and drawn dark, not shown as a second, locked slider: one slider and the picture
   stay on one phone screen together.
   Slopes: ±2, ±3, ±½, ±⅓, ±3/2, ±⅔; up or down −6..6 (13 places), to the right 1..12 (12 places).
   Pure logic, no React. Tests: ./equal-stairs.test.mjs */
import { ri, pick, fracStr, wholeRatio, checkNums, makeDeck } from './more-kit.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const UP = 6, RIGHT = 12;
export const FROM = [1, 1];                               // every stair starts here
export const WIN = [[-1, 13], [-5, 7]];                   // from −1: room for the minus signs left of the y axis
export const TEXT = {
  title: 'מדרגות שוות',
  label1: '1. כמה למעלה או למטה?',
  label2: '2. כמה ימינה?',
  label3: '3. מדרגה ארוכה',
  up: 'הגובה',
  right: 'ימינה',
  lesson: 'מדרגות בגדלים שונים יושבות על אותו ישר כשהיחס בין השינוי למעלה או למטה לבין הצעדים ימינה נשאר שווה',
};
/** slope n/d; stair k has k·d to the right and k·n up */
export function card(n, d, k1, k2, far, start2) {
  return { n, d, run1: k1 * d, rise1: k1 * n, run2: k2 * d, rise2: k2 * n, far, rise3: (Math.abs(n) * far) / d, start2, sig: `${n}/${d}|${k1}|${k2}|${far}` };
}
export const slopeOf = (it) => fracStr(it.n, it.d);
export const sizes = (n, d) => Array.from({ length: 12 }, (_, i) => i + 1).filter((k) => k * d <= RIGHT && k * Math.abs(n) <= UP);
const SLOPES = [[2, 1], [2, 1], [1, 2], [1, 2], [1, 3], [1, 3], [2, 3], [2, 3], [3, 1], [3, 2]];   // 3 and 3/2 have only two stairs in the picture
export function make(r = Math.random) {
  const [m, d] = pick(r, SLOPES), n = pick(r, [-1, 1]) * m, ks = sizes(m, d);
  const k1 = pick(r, ks.filter((k) => k > 1)), rest = ks.filter((k) => k !== k1), k2 = pick(r, rest.length > 1 ? rest.filter((k) => k > 1) : rest);
  const run2 = k2 * d, below = run2 > 1 && (run2 === RIGHT || r() < 0.5), start2 = below ? ri(r, 1, run2 - 1) : ri(r, run2 + 1, RIGHT);   // the way to go is a coin toss
  return card(n, d, k1, k2, d * pick(r, d === 1 ? [15, 20, 25, 30, 40] : d === 2 ? [10, 15, 20, 25, 30] : [7, 8, 10, 15, 20]), start2);
}
/** his slope 1/2 and his stair 6, 3 */
export const FIRST = card(1, 2, 3, 2, 40, 9);
export const deck = (r = Math.random) => firstThen([FIRST], makeDeck(make, r));

const side = (v) => (v < 0 ? 'למטה' : 'למעלה');
export const stair = (run, rise) => `[[${run}]] ימינה ו-[[${Math.abs(rise)}]] ${side(rise)}`;
/** "3 למעלה" / "3 למטה" / "0", kept right to left inside the slider's left-to-right row */
export const fmtUp = (v) => (v ? `⁧${Math.abs(v)} ${side(v)}⁩` : '0');
export function slopeMsg(it, run, rise) {
  const [a, b] = wholeRatio(rise, run), s = fracStr(a, b);
  if (s.replace(/[-{}|]/g, '').length > 5) return `השיפוע הוא השינוי למעלה או למטה חלקי הצעדים ימינה, וכאן הוא צריך להיות [[${slopeOf(it)}]]`;
  return `מדרגה של ${stair(run, rise)} נותנת שיפוע [[${s}]], ולא [[${slopeOf(it)}]]`;
}
/** plain data for SlidePad. One stair: right, then up or down; fix = the given side ('right' | 'up') */
const leg = (p, q, tone) => ({ kind: 'poly', pts: [p, q], tone, arrow: true });
function legs(run, rise, tones) {
  const [x, y] = FROM, out = [leg([x, y], [x + run, y], tones[0])];
  if (rise) out.push(leg([x + run, y], [x + run, y + rise], tones[1]));
  return out;
}
function pic(it, fix, { v, tested, over }) {
  const up = fix === 'right', of = (t) => (up ? [it.run1, t] : [t, it.rise2]), items = [], keys = [];
  if (tested !== null) {
    const [run, rise] = of(tested), [a, b] = [rise, run];
    items.push({ kind: 'poly', pts: [FROM, [FROM[0] + run, FROM[1] + rise]], tone: 'tested' }); keys.push({ tone: 'tested', text: `שיפוע [[${fracStr(a, b)}]]` });
  }
  if (over) {
    items.push({ kind: 'line', m: it.n / it.d, b: FROM[1] - (it.n / it.d) * FROM[0], tone: 'ok' }); keys.push({ tone: 'ok', text: `שיפוע [[${slopeOf(it)}]]` });
    if (!up) items.push(...legs(it.run1, it.rise1, ['base', 'base']));
  }
  const [run, rise] = of(v);
  items.push(...legs(run, rise, over ? ['live', 'live'] : up ? ['given', 'live'] : ['live', 'given']), { kind: 'point', at: FROM });
  return { win: WIN, look: 'lf', items, keys, alt: `מדרגה על רשת: ${run} ימינה ו-${Math.abs(rise)} ${side(rise)}` };
}

/* step 1 */
export const ask1 = (it) => `הולכים [[${it.run1}]] ימינה. כמה למעלה או למטה, כדי שהשיפוע יהיה [[${slopeOf(it)}]]? חשבו, ואז הזיזו`;
export const spec1 = (it) => ({
  sliders: [{ label: TEXT.up, min: -UP, max: UP, start: 0, fmt: fmtUp }],
  line: (v) => stair(it.run1, v),
  check: (v) => (v === it.rise1 ? { ok: true } : { msg: slopeMsg(it, it.run1, v) }),
  answer: it.rise1, solved: solved(it, it.run1, it.rise1), pic: (view) => pic(it, 'right', view),
});
function solved(it, run, rise) {
  const raw = `{${rise}|${run}}`, s = slopeOf(it);
  return raw === `{${it.n}|${it.d}}` ? `${stair(run, rise)}: השיפוע הוא [[${s}]]` : `${stair(run, rise)}: השיפוע הוא [[${raw} = ${s}]]`;
}
/* step 2 */
export const ask2 = (it) => `ועוד מדרגה עם שיפוע [[${slopeOf(it)}]], והפעם [[${Math.abs(it.rise2)}]] ${side(it.rise2)}. כמה ימינה?`;
export const spec2 = (it) => ({
  sliders: [{ label: TEXT.right, min: 1, max: RIGHT, start: it.start2 }],
  line: (v) => stair(v, it.rise2),
  check: (v) => (v === it.run2 ? { ok: true } : { msg: slopeMsg(it, v, it.rise2) }),
  answer: it.run2, solved: solved(it, it.run2, it.rise2), pic: (view) => pic(it, 'up', view),
});
/* step 3 */
export const ask3 = (it) => `ממשיכים על אותו ישר [[${it.far}]] ימינה. כמה ${it.n > 0 ? 'עולים' : 'יורדים'}?`;
export const rows3 = (it) => [{ name: it.n > 0 ? 'עולים' : 'יורדים', unit: '' }];
export function check3(it, vals) {
  const r = checkNums([it.rise3], vals, (i, v) => slopeMsg(it, it.far, Math.sign(it.n) * v), ['המספר']);
  if (r.read && r.read[0] < 0) return { missing: [0], note: `המילה "${it.n > 0 ? 'עולים' : 'יורדים'}" כבר אומרת לאן. כתבו מספר בלי מינוס` };
  return r;
}
export const solved3 = (it) => solved(it, it.far, Math.sign(it.n) * it.rise3);
