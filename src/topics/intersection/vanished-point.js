/* "נקודה שנעלמה" (qtypes ix-2-1-c "נקודת החיתוך שנעלמה"), chapter "2. ישר–פרבולה"; UI ./VanishedPoint.jsx.
   y = ax^2 + bx + k and y = mx + k meet where x = 0 and where x = r = (m - b)/a. A student's solution, four lines, exactly
   one wrong: 1 ax^2 = nx, 2 the way on, 3 x, 4 the points (y from the STRAIGHT LINE). Step 1 tap the wrong line, step 2
   type both points, then the graph. a ∈ ±1, ±2, 3; |b| ≤ 4; |m| ≤ 8; r whole ≠ 0; every y shown |y| ≤ 24.
   Kinds (bag 20):
     LOST 8      line 2: both sides divided by x, so one point is lost (his own mistake)
     MOVE 2      line 1: bx moved without turning its sign (b ≠ 0)
     ROOTSIGN 5  line 3: the second x with the opposite sign       YVAL 5  line 4: one y worked out wrong
   (Fable 2026-12-22: LOST 40%, MOVE gives line 1 a share; k ≠ 0 on half of the cards, so the lost point is not always
   (0, 0).) Half of the cards b = 0, as in his example. "Divided by x" can be seen: that is the lesson itself.
   Pure logic. Tests: ./vanished-point.test.mjs */
import { num, poly, factor } from '../new/core.js';
import { ri, nz, pick, LINE_TEXT } from '../equations-advanced/more-kit.js';
import { checkNums } from '../linear-function/more-kit.js';
import { makeDeckOf, at } from './more-kit.js';
import { graphOf as twoGraphs } from './who-above.js';

export const TEXT = {
  title: 'נקודה שנעלמה', ask2: 'כתבו את שתי נקודות החיתוך, כל נקודה בשורה', caption: 'הישר והפרבולה נחתכים בשתי נקודות',
  whole: 'כאן ערכי ה-[[x]] הם מספרים שלמים', dup: 'אלה אותה נקודה. יש עוד נקודת חיתוך', dupX: 'בשתי השורות כתבתם אותו [[x]], ויש עוד נקודת חיתוך',
  lost: 'כשמחלקים ב-[[x]] מאבדים את הפתרון [[x = 0]], ולכן מעבירים הכול לאגף אחד ומוציאים גורם משותף',
  check: 'בודקים בסוף: כל נקודת חיתוך נמצאת גם על הישר וגם על הפרבולה',
};
export const KINDS = ['LOST', 'MOVE', 'ROOTSIGN', 'YVAL'];
export const WEIGHTS = [8, 2, 5, 5];
const BAD = { LOST: 2, MOVE: 1, ROOTSIGN: 3, YVAL: 4 };
const MAXY = 24;
const p2 = ([x, y]) => `(${num(x)}, ${num(y)})`;
const two = (ps) => `[[${p2(ps[0])}]] וגם [[${p2(ps[1])}]]`;

/** slip (YVAL only): 0 = the y where x = 0 (m * 0 taken as m), 1 = the y of the other point (the sign of m * r lost) */
function build(kind, a, b, k, m, slip, key) {
  const n = m - b, r = n / a, L = (x) => m * x + k;
  if (!m || !n || !Number.isInteger(r) || Math.abs(L(r)) > MAXY) return null;
  const n1 = kind === 'MOVE' ? m + b : n, r1 = n1 / a;                              // the student's line 1
  if ((kind === 'MOVE' && !b) || !n1 || !Number.isInteger(r1)) return null;
  const x = kind === 'ROOTSIGN' ? -r1 : r1, own = [[0, L(0)], [x, L(x)]];
  if (kind === 'YVAL') {
    if (slip && m * r > 0 && m > 0) return null;                                    // 3 * 2: no sign to lose
    own[slip][1] = slip ? -m * r + k : m + k;
  }
  if (own.some(([, y]) => Math.abs(y) > MAXY)) return null;
  const lead = a === 1 ? '' : a === -1 ? '-' : a, lost = kind === 'LOST', sq = poly([a, 0, 0]), nx = poly([n1, 0]);
  return {
    key, kind, a, b, k, m, r, slip, bad: BAD[kind], sig: `${kind}|${a}|${b}|${k}|${m}|${slip}`,
    eqs: [`y = ${poly([a, b, k])}`, `y = ${poly([m, k])}`], points: [[0, k], [r, L(r)]], own: lost ? [own[1]] : own,
    lines: [
      `${sq} = ${nx}`,
      lost ? `{${sq}|x} = {${nx}|x}` : `${lead}x${factor(-r1)} = 0`,
      lost ? `x = ${num(x)}` : `[[x = 0]] או [[x = ${num(x)}]]`,
      lost ? p2(own[1]) : two(own),
    ],
    why: {
      LOST: 'חילקו ב-[[x]], וכך הולך לאיבוד פתרון',
      MOVE: `העבירו את [[${poly([b, 0])}]] לאגף השני בלי להפוך את הסימן`,
      ROOTSIGN: `בהצבה של [[x = ${num(x)}]] הסוגריים לא שווים [[0]]`,
      YVAL: `הציבו [[x = ${num(own[slip || 0][0])}]] שוב במשוואת הישר: ה-[[y]] לא נכון`,
    }[kind],
  };
}
export function make(r = Math.random, kind = 'LOST', key = 'v1') {
  const flat = kind !== 'MOVE' && r() < 0.5 / 0.9, k0 = r() < 0.5, slip = kind === 'YVAL' && r() < 0.5 ? 1 : 0;
  for (;;) {
    const it = build(kind, pick(r, [1, 1, -1, 2, 3, -2]), flat ? 0 : nz(r, -4, 4), k0 ? 0 : nz(r, -6, 6), ri(r, -8, 8), slip, key);
    if (it) return it;
  }
}
export const FIXED = [(key) => build('LOST', 1, 0, 0, 3, 0, key)];
export const makeDeck = (r = Math.random) => makeDeckOf(r, KINDS, WEIGHTS, make, 'vp', FIXED);

/* step 2: both points, in any order; a y is right only together with its x */
export const rows2 = [{ name: 'x =' }, { name: 'y =' }, { name: 'x =' }, { name: 'y =' }];
const NAMES = ['[[x]] של הנקודה הראשונה', '[[y]] של הנקודה הראשונה', '[[x]] של הנקודה השנייה', '[[y]] של הנקודה השנייה'].map((s) => `ה-${s}`);
const curve = (it, x) => at([it.a, it.b, it.k], x), line = (it, x) => it.m * x + it.k;
const has = (ps, x, y) => ps.some((p) => p[0] === x && p[1] === y);
export function msgOne(it, x, y, target) {
  if (x === target[0]) return `הציבו [[x = ${num(x)}]] במשוואת הישר`;
  if (!Number.isInteger(x)) return TEXT.whole;
  if (Math.abs(x) > 30) return `ב-[[x = ${num(x)}]] הישר והפרבולה לא נפגשים`;
  return `ב-[[x = ${num(x)}]] ערך הפרבולה הוא [[${num(curve(it, x))}]], וערך הישר הוא [[${num(line(it, x))}]]`;
}
export function check2(it, vals) {
  const rd = checkNums([0, 0, 0, 0], vals, () => '', NAMES);
  if (!rd.read) return rd;
  const [x1, y1, x2, y2] = rd.read, [A, B] = it.points;
  const turned = x1 !== A[0] && (x1 === B[0] || x2 === A[0]);
  const [p, q] = turned ? [B, A] : [A, B];
  const ok = [x1 === p[0], x1 === p[0] && y1 === p[1], x2 === q[0], x2 === q[0] && y2 === q[1]];
  if (ok.every(Boolean)) return { ok, msgs: [] };
  if (it.own.length === 2 && has(it.own, x1, y1) && has(it.own, x2, y2) && x1 !== x2) return { ok, msgs: [LINE_TEXT.same] };
  const msgs = [];
  if (!(ok[0] && ok[1])) msgs.push(msgOne(it, x1, y1, p));
  if (!(ok[2] && ok[3])) msgs.push(x2 === x1 && ok[0] ? (y1 === y2 ? TEXT.dup : TEXT.dupX) : msgOne(it, x2, y2, q));
  return { ok, msgs: [...new Set(msgs)] };
}
export const solved2 = (it) => `נקודות החיתוך: ${two(it.points)}`;
export const lesson = (it) => (it.kind === 'LOST' ? TEXT.lost : TEXT.check);

/** the window of the end graph (as in ./who-above.js) */
export function graphOf(it) {
  const { bands, ...g } = twoGraphs({ f: [it.a, it.b, it.k], g: [0, it.m, it.k], p: Math.min(0, it.r), q: Math.max(0, it.r), kind: 'between' });
  return { ...g, points: it.points.map(([x, y]) => ({ x, y })) };
}
export const values = { curve, line };
