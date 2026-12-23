/* qtype qd-5-2-f "מגרש ליד הכביש": a plot shaped as a right trapezoid, its long base along a road. Tap the corner from which a height cuts it into a
   rectangle and a triangle, then the two areas, then the plot. The plot lies in four ways (road above / below, the right angles on either side).
   Pure, no React. The road is S1's drawing (geo/ctx.js road); the tap layer has no `under`, so its place is kept by undrawn segments of the figure. */
import { ctx, road } from '../../../components/geo/ctx.js';
import { layout } from '../../../components/geo/geo-core.js';
import { draw, checkNums, deck, height, issues, trap, withSides } from './qd-kit.js';
import { M2, NB } from './story-kit.js';
import { near } from './measures.js';
import { pxOf } from './t1-kit.js';

export const TEXT = {
  title: 'מגרש ליד הכביש', label1: '1. מאיפה מורידים גובה?', label2: '2. השטח של כל חלק', label3: '3. שטח המגרש',
  hint: 'לחצו על אחד הקודקודים, ואחר כך על "בדיקה"', empty: 'קודם לחצו על אחד הקודקודים',
  lesson: 'גם בלי הנוסחה של הטרפז אפשר למצוא את השטח: גובה חותך טרפז ישר-זווית למלבן ולמשולש, ומחברים את השטחים',
};
export const H = 200;
const WIDE = 18, OUT = 14;                                  // the road's width and how far it runs past the plot (ctx.js road)
/** a = the short base, b = the long one, h = the height (metres) */
export const PLOTS = [];
for (let a = 20; a <= 60; a += 5) for (let d = 10; d <= 40; d += 5) for (let h = 20; h <= 50; h += 10) {
  const leg = Math.hypot(d, h), off = (x, y) => Math.abs(x - y) / Math.max(x, y) >= 0.09;
  if (off(a, h) && off(a, leg) && off(a + d, h) && off(a + d, leg) && off(h, leg) && h <= 0.85 * (a + d) && d >= 0.3 * h) PLOTS.push({ a, b: a + d, h });
}
/** right: the two right angles are on the right (A, B) or on the left (D, C) · up: the long base, and the road, above */
export function figOf({ a, b, h }, right, up) {
  const f0 = trap({ top: up ? b : a, bottom: up ? a : b, h, left: right ? (up ? 0 : b - a) : 0 }, { marks: 'none' });
  // up + right: the short base BC is pushed to the right corner
  const P = { ...f0.points }; if (up && right) { P.B = [b, 0]; P.C = [b - a, 0]; } if (up && !right) { P.B = [a, 0]; P.C = [0, 0]; }
  if (up) { P.A = [b, h]; P.D = [0, h]; }
  const long = up ? 'AD' : 'BC', short = up ? 'BC' : 'AD', leg = right ? 'AB' : 'CD', from = up ? (right ? 'C' : 'B') : right ? 'D' : 'A';
  let f = { ...f0, points: P, sides: [] };
  f = withSides(f, { [short]: a, [long]: b, [leg]: h });
  f = height(f, from, long, {});
  const mark = (v) => { const k = 'ABCD'.indexOf(v); return { v, a: 'ABCD'[(k + 3) % 4], b: 'ABCD'[(k + 1) % 4], id: `a:${v}`, right: true }; };
  f.angles = [...leg].map(mark).concat(f.angles);
  const dir = up ? 1 : -1, y = up ? h : 0, place = (s) => {
    const x0 = -OUT / s, x1 = b + OUT / s, o = y + (dir * WIDE) / s;
    return { ...f, points: { ...f.points, _r1: [x0, y], _r2: [x1, y], _r3: [x1, o], _r4: [x0, o] }, hide: [...f.hide, '_r1', '_r2', '_r3', '_r4'],
      segs: [...f.segs, { a: '_r3', b: '_r4', kind: 'kept' }, { a: '_r1', b: long === 'AD' ? 'D' : 'C', kind: 'kept' }, { a: '_r2', b: long === 'AD' ? 'A' : 'B', kind: 'kept' }] };
  };
  let g = place(2.6); for (let k = 0; k < 5; k++) { const s = layout(g, { H }).s; g = place(s); }
  return { ...g, long, short, leg, from, body: true };
}
/** the plot in its two parts: tinted when the height is drawn */
export const partsOf = (fig) => { const foot = '_H', far = fig.leg.split(''), other = fig.long.split('').find((n) => !fig.leg.includes(n)); return [{ id: 'rect', pts: [fig.from, ...order(fig, far), foot] }, { id: 'tri', pts: [fig.from, foot, other] }]; };
const order = (fig, two) => (fig.short.includes(two[0]) ? two : [two[1], two[0]]);
export const roadOf = (fig) => ctx(road([...fig.long]));
/** the height is in the layout from the start and drawn from step 2 */
export const heightIds = (fig) => [`s:${[fig.from, '_H'].sort().join('')}`, 'a:h:_H'];
/** nothing touches, and the foot of the height stands clear of both ends of the long base */
export const clean = (fig) => { const L = layout(fig, { H }); return !issues(fig, H).length && [...fig.long].every((n) => pxOf(L, '_H', n) >= 24); };
const MADE = new Map();
const made = (p, right, up) => { const k = `${p.a},${p.b},${p.h}${right}${up}`; if (!MADE.has(k)) { const f = figOf(p, right, up); MADE.set(k, clean(f) ? f : null); } return MADE.get(k); };
export const KINDS = ['RD', 'LD', 'RU', 'LU'];
export function makeCard(r, kind, key) {
  const his = kind === 'his', right = !his && kind[0] === 'R', up = !his && kind[1] === 'U';
  const p = his ? { a: 40, b: 60, h: 30 } : draw(r, PLOTS, (x) => made(x, right, up)), fig = made(p, right, up), { a, b, h } = p, d = b - a, R1 = a * h, T1 = (d * h) / 2, S = R1 + T1;
  const c = { key, kind, a, b, d, hh: h, R1, T1, S, right, up, fig, h: H, road: roadOf(fig), sig: `${a},${b},${h}` };
  const m = (v) => `[[${v}]]${NB}מטר`;
  c.text = `מגרש ליד כביש הוא טרפז ישר-זווית. הבסיסים שלו הם ${m(a)} ו-${m(b)}, והשוק הניצבת היא ${m(h)}. מה השטח של המגרש?`;
  c.figLabel = `טרפז ישר-זווית ABCD ליד כביש. הבסיסים ${fig.short} ${a} ו-${fig.long} ${b}, השוק הניצבת ${fig.leg} ${h}`;
  const twin = [...fig.short].find((n) => n !== fig.from), later = Object.fromEntries(heightIds(fig).map((x) => [x, 'later']));
  c.cut = { ...fig, regions: partsOf(fig) }; c.cutStates = { rect: 'qdp-1', tri: 'qdp-2' };
  c.tap = {
    label: TEXT.label1, ask: 'גובה אחד חותך את המגרש למלבן ולמשולש. מאיזה קודקוד מורידים אותו? לחצו עליו', fig, h: H, figLabel: c.figLabel, states: later, hint: TEXT.hint, empty: TEXT.empty,
    targets: [...'ABCD'].map((n) => ({ id: `p:${n}`, name: n })), right: `p:${fig.from}`,
    msg: ([id]) => (id === `p:${twin}` ? `הגובה מ-[[${twin}]] הוא השוק הניצבת [[${fig.leg}]], והמגרש לא נחתך` : `[[${id.slice(2)}]] נמצא על הבסיס הארוך, והגובה יורד אל הבסיס הזה`),
    solved: `הגובה מ-[[${fig.from}]] חותך את המגרש למלבן ולמשולש ישר-זווית`,
  };
  c.check2 = checkNums(c, 2, {
    answers: [R1, T1], names: [{ t: 'שטח של המלבן', m: true }, { t: 'שטח של המשולש', m: true }],
    msg: (i, v) => {
      if (i === 0) {
        if (near(v, b * h)) return `הבסיס של המלבן הוא הבסיס הקצר, לא כל הבסיס הארוך`;
        if (near(v, R1 / 2)) return 'במלבן כופלים אורך ברוחב, בלי לחלק ב-[[2]]';
        if (near(v, 2 * (a + h))) return 'זה ההיקף של המלבן. מחפשים את השטח';
        return 'שטח המלבן הוא הבסיס הקצר כפול הגובה';
      }
      if (near(v, d * h)) return 'שכחתם לחלק ב-[[2]]: שטח משולש הוא חצי מהמכפלה של בסיס בגובה';
      if (near(v, b * h) || near(v, (b * h) / 2)) return 'בסיס המשולש הוא רק ההפרש בין הבסיסים, לא כל הבסיס הארוך';
      if (near(v, a * h) || near(v, (a * h) / 2)) return 'בסיס המשולש הוא ההפרש בין הבסיסים, לא הבסיס הקצר';
      return 'בסיס המשולש הוא ההפרש בין הבסיסים, ובסוף מחלקים ב-[[2]]';
    },
  });
  c.check3 = checkNums(c, 3, {
    answers: [S], names: [{ t: 'שטח', m: true }],
    msg: (i, v) => {
      if (near(v, R1 - T1)) return 'המגרש בנוי משני החלקים יחד: מחברים, לא מחסרים';
      if (near(v, R1) || near(v, T1)) return 'זה השטח של חלק אחד בלבד';
      if (near(v, b * h)) return 'זה השטח של מלבן שלם על כל הבסיס הארוך';
      if (near(v, S / 2)) return 'את החצי כבר לקחתם במשולש. עכשיו רק מחברים';
      return 'המגרש בנוי מהמלבן ומהמשולש יחד';
    },
  });
  c.done2 = `[[${a} · ${h} = ${R1}]], ובמשולש [[${d} · ${h} : 2 = ${T1}]]`;
  c.done3 = `[[${R1} + ${T1} = ${S}]], והשטח של המגרש הוא [[${S}]]${NB}${M2}`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: KINDS, make: makeCard, prefix: 'pr' });
