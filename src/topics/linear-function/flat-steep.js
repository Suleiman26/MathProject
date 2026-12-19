/* "אופקי ואנכי" (qtypes lf-5-1-a), tab "תרגול נוסף" of chapter "5. חישוב שיפוע" (no sub-units).
   Two points: step 1 the two differences, step 2 the slope (4 options), step 3 how the line looks.
   Pure logic, no React. Tests: node --test src/topics/linear-function/flat-steep.test.mjs
   Card: same y 40% / same x 40% / ordinary 20% (so "every card is special" fails). Coordinates in −8..8; the
   non-zero difference of a special card is 2..10 in size. Ordinary: a whole slope m = ±1..±4 with |Δx| = 2..4
   (Fable: with |Δx| = 1 "slope = the y difference" would look right).
   Step 2 options: special "[[0]]", "השיפוע אינו מוגדר", "[[d]]", "[[−d]]" (d = the non-zero difference B − A);
   ordinary "[[0]]", "השיפוע אינו מוגדר", "[[m]]", "[[Δy]]" (the same "forgot to divide" trap). Nothing in step 2
   says אופקי / אנכי (step 3 asks it). */
import { checkMixed, same } from '../statistics/num-check.js';
import { ri, pick, shuffle, pt, minus, noDotNote } from './more-kit.js';

export const TEXT = {
  title: 'אופקי ואנכי',
  label1: 'ההפרשים',
  label2: 'השיפוע',
  ask2: 'מה השיפוע של הישר דרך A ו-B?',
  undef: 'השיפוע אינו מוגדר',
  label3: 'צורת הישר',
  ask3: 'איך נראה הישר שעובר דרך A ו-B?',
  formula: 'נוסחת השיפוע: [[m = {y_2 - y_1|x_2 - x_1}]]',
  lesson: 'אותו [[y]]: השיפוע [[0]] והישר אופקי. אותו [[x]]: מחלקים ב-[[0]], השיפוע אינו מוגדר והישר אנכי',
};
export const SHAPES = [
  { key: 'h', text: 'אופקי (מקביל לציר [[x]])' },
  { key: 'v', text: 'אנכי (מקביל לציר [[y]])' },
  { key: 'up', text: 'עולה' },
  { key: 'down', text: 'יורד' },
];

export function make(r = Math.random) {
  const u = r();
  const kind = u < 0.4 ? 'sameY' : u < 0.8 ? 'sameX' : 'ord';
  for (;;) {
    let A, B, m = null;
    if (kind === 'ord') {
      m = pick(r, [1, 2, 3, 4]) * pick(r, [-1, 1]);
      const dx = ri(r, 2, 4) * pick(r, [-1, 1]);
      A = { x: ri(r, -8, 8), y: ri(r, -8, 8) };
      B = { x: A.x + dx, y: A.y + m * dx };
    } else {
      const c = ri(r, -8, 8), p = ri(r, -8, 8), q = ri(r, -8, 8);
      const d = Math.abs(q - p);
      if (d < 2 || d > 10) continue;
      A = kind === 'sameY' ? { x: p, y: c } : { x: c, y: p };
      B = kind === 'sameY' ? { x: q, y: c } : { x: c, y: q };
    }
    if ([B.x, B.y].some((v) => v < -8 || v > 8)) continue;
    const dx = B.x - A.x, dy = B.y - A.y;
    const d = kind === 'sameY' ? dx : dy; // the non-zero difference of a special card
    const opts = kind === 'ord'
      ? [{ key: 'zero', text: '[[0]]' }, { key: 'undef', text: TEXT.undef }, { key: 'm', text: `[[${m}]]` }, { key: 'dy', text: `[[${dy}]]` }]
      : [{ key: 'zero', text: '[[0]]' }, { key: 'undef', text: TEXT.undef }, { key: 'd', text: `[[${d}]]` }, { key: 'nd', text: `[[${-d}]]` }];
    const right2 = kind === 'sameY' ? 'zero' : kind === 'sameX' ? 'undef' : 'm';
    const right3 = kind === 'sameY' ? 'h' : kind === 'sameX' ? 'v' : m > 0 ? 'up' : 'down';
    return { kind, A, B, dx, dy, d, m, opts: shuffle(r, opts), right2, right3, sig: `${A.x},${A.y},${B.x},${B.y}` };
  }
}

export const head = (it) => `הנקודות [[${pt('A', it.A.x, it.A.y)}]] ו-[[${pt('B', it.B.x, it.B.y)}]]`;

/* step 1: both differences, B − A in both boxes or A − B in both */
export const rows1 = () => [{ name: 'הפרש ה-y', unit: '' }, { name: 'הפרש ה-x', unit: '' }];
const NAMES = ['הפרש ה-[[y]]', 'הפרש ה-[[x]]'];
export const MSG1 = {
  y: 'הפרש ה-[[y]]: מחסרים את שיעורי ה-[[y]] של שתי הנקודות',
  x: 'הפרש ה-[[x]]: מחסרים את שיעורי ה-[[x]] של שתי הנקודות',
  order: 'שימו לב לעקביות: חיסרתם בסדר אחר ב-[[y]] וב-[[x]]',
};
export function check1(it, vals) {
  const base = noDotNote(checkMixed([it.dy, it.dx], vals, () => '', NAMES));
  if (base.empty || base.note) return base;
  const [vy, vx] = base.read;
  if ((same(vy, it.dy) && same(vx, it.dx)) || (same(vy, -it.dy) && same(vx, -it.dx))) return { ok: [true, true], msgs: [] };
  const oy = same(vy, it.dy) || same(vy, -it.dy), ox = same(vx, it.dx) || same(vx, -it.dx);
  if (oy && ox) return { ok: [true, false], msgs: [MSG1.order] };
  return { ok: [oy, ox], msgs: [oy ? null : MSG1.y, ox ? null : MSG1.x].filter(Boolean) };
}
export const solved1 = (it) => [
  `הפרש ה-[[y]]: [[${minus(it.B.y, it.A.y)} = ${it.dy}]]`,
  `הפרש ה-[[x]]: [[${minus(it.B.x, it.A.x)} = ${it.dx}]]`,
];

/* step 2: the slope */
export function msg2(it, key) {
  const { kind, dx, dy, m } = it;
  if (kind === 'sameX') {
    if (key === 'zero') return 'כאן הפרש ה-[[x]] הוא [[0]], ואי אפשר לחלק ב-[[0]]: השיפוע אינו מוגדר';
    return 'השיפוע הוא הפרש ה-[[y]] חלקי הפרש ה-[[x]], וכאן הפרש ה-[[x]] הוא [[0]]';
  }
  if (kind === 'sameY') {
    if (key === 'undef') return `[[0]] במונה מותר: [[{0|${dx}} = 0]]`;
    return `השיפוע הוא הפרש ה-[[y]] חלקי הפרש ה-[[x]]: [[{0|${dx}} = 0]]`;
  }
  if (key === 'dy') return `[[${dy}]] הוא רק הפרש ה-[[y]], וצריך לחלק אותו בהפרש ה-[[x]]: [[{${dy}|${dx}} = ${m}]]`;
  if (key === 'zero') return 'הפרש ה-[[y]] אינו [[0]], לכן השיפוע אינו [[0]]';
  return 'הפרש ה-[[x]] אינו [[0]], לכן אפשר לחלק';
}
export function why2(it) {
  if (it.kind === 'sameY') return `[[{0|${it.dx}} = 0]]`;
  if (it.kind === 'sameX') return 'הפרש ה-[[x]] הוא [[0]], ואי אפשר לחלק ב-[[0]]';
  return `[[{${it.dy}|${it.dx}} = ${it.m}]]`;
}

/* step 3: the shape */
const FACT = {
  h: 'לשתי הנקודות אותו [[y]]: הישר אופקי',
  v: 'לשתי הנקודות אותו [[x]]: הישר אנכי',
  up: 'השיפוע חיובי: הישר עולה',
  down: 'השיפוע שלילי: הישר יורד',
};
export const msg3 = (it) => FACT[it.right3];
