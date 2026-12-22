/* "מהשיפוע הקטן לגדול" (qtypes lf-5-1-e), tab "תרגול נוסף" of chapter "5. חישוב שיפוע" (sort plan 2026-12-21, batch 2).
   Four separate segments on one grid, a letter beside each: put the letters in order, from the smallest slope to the
   biggest. Pure logic, no React. Tests: node --test src/topics/linear-function/slope-order.test.mjs
   Slopes: four different ones of ±3, ±2, ±1, ±0.5, 0; two or three negative; 0 on half the rounds. Skipped: sets where
   the order by steepness (either way) is also the right one, and letters that already stand in order (either way).
   Drawing (./Segments.jsx): a grid of 12 × 9 squares, one segment in each quarter; both ends on grid crossings (Fable
   MUST: so 0.5 can be read), and the letter beside an end, outside the segment, never on it. */
import { ri, pick, shuffle } from './more-kit.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'מהשיפוע הקטן לגדול',
  label: 'סידור לפי השיפוע',
  ask: 'סדרו את הקטעים מהשיפוע הקטן לגדול',
  ends: ['הקטן ביותר', 'הגדול ביותר'],
  lesson: 'קטע יורד: השיפוע שלילי. ככל שהוא יורד מהר יותר, השיפוע קטן יותר',
};
export const GRID = { w: 12, h: 9 };
export const LETTERS = ['א', 'ב', 'ג', 'ד'];
const SIZES = [0.5, 1, 2, 3];
/** the quarters in reading order (right to left): bottom-left corner of the 6 × 4 part; its segment stays in rows +0..+3 */
const QUARTERS = [[6, 5], [0, 5], [6, 1], [0, 1]];
/** how wide a segment of this steepness is drawn: both ends on crossings, at most 3 rows high */
const RUNS = { 0: [3, 4], 0.5: [2, 4], 1: [2, 3], 2: [1], 3: [1] };

/** slope m in quarter i; run = squares across, sx / sy = how far it sits inside the quarter */
export function segment(i, m, run, sx, sy) {
  const [qx, qy] = QUARTERS[i], x1 = qx + 1 + sx, rise = m * run, y = qy + sy;
  const y1 = rise < 0 ? y - rise : y;
  return { id: `k${i}`, name: LETTERS[i], m, x1, y1, x2: x1 + run, y2: y1 + rise, side: 'left' };
}
function draw(r, i, m) {
  const run = pick(r, RUNS[Math.abs(m)]), high = Math.abs(m) * run;
  const s = segment(i, m, run, ri(r, 0, 4 - run), ri(r, 0, 3 - high));
  s.side = r() < 0.5 ? 'left' : 'right';
  return s;
}
const round = (segs) => {
  const by = [...segs].sort((a, b) => a.m - b.m);
  return { segs, cards: segs.map((s) => ({ id: s.id, math: s.name, say: `קטע ${s.name}`, rank: by.indexOf(s), m: s.m, note: `[[${s.m}]]` })), sig: segs.map((s) => s.m).join('|') };
};
const sorted = (l, f) => l.every((v, i) => !i || f(l[i - 1]) <= f(v));
/** the order by steepness (from the flattest, or from the steepest) is the order by slope too */
const steepToo = (ms) => { const right = [...ms].sort((a, b) => a - b); return sorted(right, Math.abs) || sorted(right, (m) => -Math.abs(m)); };

export function make(r = Math.random) {
  for (;;) {
    const zero = r() < 0.5, negs = r() < 0.65 ? 2 : 3, pos = 4 - negs - (zero ? 1 : 0);
    if (pos < 0) continue;
    const ms = shuffle(r, [...shuffle(r, SIZES).slice(0, negs).map((v) => -v), ...shuffle(r, SIZES).slice(0, pos), ...(zero ? [0] : [])]);
    if (steepToo(ms) || sorted(ms, (m) => m) || sorted(ms, (m) => -m)) continue;
    return round(ms.map((m, i) => draw(r, i, m)));
  }
}
/** Sulaiman's example: -3, -0.5, 0, 2 */
export const FIRST = [round([segment(0, -0.5, 4, 0, 1), segment(1, 2, 1, 1, 0), segment(2, -3, 1, 2, 0), segment(3, 0, 4, 0, 1)])];

/** two neighbours the wrong way round: `first` stands before `second` but its slope is bigger */
export function pair(first, second) {
  const [a, b] = [first.math, second.math].map((l) => `קטע ${l}`);
  if (second.m < 0 && first.m < 0) return `שניהם יורדים. ${b} יורד מהר יותר, ולכן השיפוע שלו קטן יותר`;
  if (second.m > 0) return `שניהם עולים. ${a} עולה מהר יותר, ולכן השיפוע שלו גדול יותר`;
  if (second.m === 0) return `${b} אופקי: השיפוע שלו [[0]], קטן מכל שיפוע חיובי`;
  if (first.m === 0) return `${b} יורד: השיפוע שלו שלילי. ${a} אופקי, והשיפוע שלו [[0]]`;
  return `${b} יורד: השיפוע שלו שלילי, קטן מכל שיפוע חיובי`;
}
export const spec = (it) => ({ cards: it.cards, pair, ends: TEXT.ends, layout: 'row' });
export const deck = (deal) => firstThen(FIRST, deal);
/** for screen readers: the ends, never the slope */
export const alt = (it) => `ארבעה קטעים על רשת. ${it.segs.map((s) => `${s.name}: מהנקודה (${s.x1}, ${s.y1}) לנקודה (${s.x2}, ${s.y2})`).join('. ')}`;
