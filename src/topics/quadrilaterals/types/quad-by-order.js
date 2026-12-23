/* qtype qd-0-1-d "מרובע לפי הזמנה": A and D stand still, B and C are dragged, the four angles are live. Goal 1: a quadrilateral with three
   equal angles or with two pairs; goal 2: one angle of more than 180° and two small ones. Within 2° is right, at any corner.
   What is judged is what is printed (whole degrees that always add to 360, liveAngles). Pure, no React. The drag step: src/components/geo/GeoDrag.jsx.
   One unit = 4px on the stage. The kit's 8px between neighbouring places is too coarse here: near a goal one step of 8px turns an angle by 4° and
   more; with 4px (about 2°) every goal has over 800 right places. Test: node --test src/topics/quadrilaterals/types/quad-by-order.test.mjs */
import { bag, pick } from '../../equations-advanced/more-kit.js';
import { distPointSeg } from '../../new/chapters/geometry/geo.js';
import { liveAngles } from '../../../components/geo/interact-core.js';

export const H = 240, PAD = 4, NEAR = 2;
export const A = [53, 51], D = [17, 51], FRAME = [[0, 0], [70, 58]], BOX = [[3, 4], [67, 46]];
const N = (s) => `[[${s}]]`, deg = (v) => N(`${v}°`);
export const TEXT = {
  title: 'מרובע לפי הזמנה', labels: ['יעד 1', 'יעד 2'],
  over: `הקודקודים ${N('A')} ו-${N('D')} קבועים. גררו את ${N('B')} ואת ${N('C')}`,
  hint: `גררו, ואחר כך לחצו על "בדיקה". מספיק להגיע עד ${deg(2)} מהיעד`,
  hint2: `קל יותר כששתי הזוויות הקטנות נמצאות ליד הזווית הגדולה. מספיק להגיע עד ${deg(2)} מהיעד`,
  still: `קודם גררו את ${N('B')} או את ${N('C')}`, crossed: 'הצלעות נחתכות, ולכן זה לא מרובע',
  lesson: `בכל מרובע סכום הזוויות הוא ${deg(360)}, גם כשאחת מהן גדולה מ-${deg(180)}`,
};

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
/** AB crosses DC (the only two sides that can: B and C stay under AD) */
export const crossed = ({ B, C }) => turn(A, B, C) * turn(A, B, D) < 0 && turn(C, D, A) * turn(C, D, B) < 0;
/** a place is refused when a side is too short to see or a corner lies on a side it does not belong to */
export const accept = ({ B, C }) => dist(B, C) >= 11 && dist(A, B) >= 9 && dist(C, D) >= 9 && distPointSeg(B, C, D) >= 3 && distPointSeg(C, A, B) >= 3;
/** the four angles as they are printed, in the order A, B, C, D; null while two sides cross */
export const angles = (at) => (crossed(at) ? null : liveAngles([A, at.B, at.C, D]).deg);

/** the goal's angles that have no partner within 2° on the screen, and the angles that were not used (the best pairing) */
export function match(shown, goal) {
  let best = null;
  const go = (i, used, missing) => {
    if (i === goal.length) { if (!best || missing.length < best.missing.length) best = { missing, rest: shown.filter((_, k) => !used.includes(k)) }; return; }
    shown.forEach((v, k) => { if (!used.includes(k) && Math.abs(v - goal[i]) <= NEAR) go(i + 1, [...used, k], missing); });
    go(i + 1, used, [...missing, goal[i]]);
  };
  go(0, [], []);
  return best;
}
export function message(shown, goal) {
  const { missing } = match(shown, goal), top = Math.max(...shown), big = goal.find((v) => v > 180);
  if (big && top <= 180) return `כדי שתהיה זווית גדולה מ-${deg(180)}, הכניסו את ${N('B')} או את ${N('C')} פנימה`;
  if (missing.includes(big)) return `הזווית הגדולה כאן היא ${deg(top)}, ולא ${deg(big)}`;
  const v = missing[0], want = goal.filter((x) => x === v).length, have = want - missing.filter((x) => x === v).length;
  if (!have) return `אין כאן זווית במרחק של עד ${deg(NEAR)} מ-${deg(v)}`;
  return have === 1 ? `יש כאן רק זווית אחת של ${deg(v)} בערך` : `יש כאן רק שתי זוויות של ${deg(v)} בערך`;
}
export function check(at, goal) {
  const shown = angles(at);
  if (!shown) return { empty: true, note: TEXT.crossed };
  return !match(shown, goal).missing.length || { ok: false, msg: message(shown, goal) };
}
/** the printed angles are the goal's own, not only near them */
export const exact = (shown, goal) => { const left = [...shown]; return goal.every((v) => { const k = left.indexOf(v); return k >= 0 && left.splice(k, 1); }); };
/** the green line; a place that is only near the goal says so first */
export function solved(at, goal) {
  const shown = angles(at), { rest } = match(shown, goal), near = exact(shown, goal) ? '' : `הזוויות כאן במרחק של עד ${deg(NEAR)} מהיעד. `;
  if (!rest.length) return `${near}סכום ארבע הזוויות הוא ${deg(360)}`;
  return `${near}הזווית הרביעית היא ${deg(rest[0])}, ${goal[0] > 180 ? 'וגם כאן סכום הזוויות הוא' : 'וסכום הזוויות הוא'} ${deg(360)}`;
}
export function askOf(goal) {
  const [a, b, c] = goal;
  if (a > 180) return `בנו מרובע עם זווית של ${deg(a)} ועם ${b === c ? `שתי זוויות של ${deg(b)}` : `זוויות של ${deg(b)} ושל ${deg(c)}`}`;
  return goal.length === 4 ? `בנו מרובע עם שתי זוויות של ${deg(a)} ושתי זוויות של ${deg(c)}` : `בנו מרובע עם שלוש זוויות של ${deg(a)}`;
}
/** the goals, each with the place "הצגת התשובה" shows: found once by search, proved in the test (the printed angles are the goal exactly) */
export const PLAIN = [
  { goal: [75, 75, 75], at: [[44, 17], [23, 29]] },
  { goal: [80, 80, 80], at: [[46, 11], [3, 27]] },
  { goal: [85, 85, 85], at: [[49, 6], [7, 13]] },
  { goal: [95, 95, 95], at: [[56, 15], [13, 8]] },
  { goal: [100, 100, 100], at: [[58, 22], [9, 4]] },
  { goal: [105, 105, 105], at: [[26, 24], [12, 32]] },
  { goal: [65, 65, 115, 115], at: [[39, 21], [3, 21]] },
  { goal: [70, 70, 110, 110], at: [[40, 16], [4, 16]] },
  { goal: [75, 75, 105, 105], at: [[43, 14], [7, 14]] },
  { goal: [80, 80, 100, 100], at: [[47, 16], [11, 16]] },
];
/** two small angles far from the large one are nearly impossible to reach by hand (hint2 says where they go); 190/55/40 and 200/50/30 were too hard even so */
export const DENT = [
  { goal: [200, 40, 30], at: [[33, 34], [17, 6]] },
  { goal: [190, 35, 30], at: [[29, 34], [6, 11]] },
  { goal: [190, 40, 35], at: [[33, 37], [14, 18]] },
  { goal: [190, 45, 30], at: [[30, 28], [13, 4]] },
  { goal: [200, 35, 30], at: [[30, 38], [14, 19]] },
  { goal: [200, 45, 35], at: [[35, 33], [24, 10]] },
  { goal: [210, 35, 30], at: [[32, 39], [20, 18]] },
  { goal: [210, 45, 30], at: [[36, 34], [29, 7]] },
  { goal: [210, 40, 35], at: [[35, 36], [27, 14]] },
  { goal: [220, 35, 30], at: [[33, 37], [27, 14]] },
];
/** where B and C stand at first */
export const STARTS = [{ B: [60, 18], C: [22, 10] }, { B: [48, 10], C: [8, 20] }, { B: [62, 26], C: [30, 8] }, { B: [58, 12], C: [6, 22] }, { B: [64, 8], C: [26, 22] }, { B: [40, 8], C: [10, 28] }];

/** the starts that show none or few of the goal's angles: at least two are missing */
export const startsFor = (goal) => STARTS.filter((s) => match(angles(s), goal).missing.length >= 2);

export const rowsOf = (at) => { const v = angles(at), x = (n, i) => ({ name: `∢${n}`, value: v ? `${v[i]}°` : '–' }); return [[x('D', 3), x('A', 0)], [x('C', 2), x('B', 1)]]; };
const round = (g, i) => ({ label: TEXT.labels[i], ask: askOf(g.goal), check: (at) => check(at, g.goal), answer: { B: g.at[0], C: g.at[1] }, solved: (at) => solved(at, g.goal), ...(i ? { hint: TEXT.hint2 } : {}) });
export const dragProps = (c) => ({
  fig: { points: { A, D }, hide: ['A', 'D'], frame: FRAME }, figLabel: 'מרובע ABCD', h: H, pad: PAD, start: c.start, move: { B: { kind: 'lattice', box: BOX }, C: { kind: 'lattice', box: BOX } },
  accept, grip: { B: [0, 0], C: [0, 0] }, names: { B: 'הקודקוד B', C: 'הקודקוד C' }, over: TEXT.over, hint: TEXT.hint, still: TEXT.still,
  valueText: (at) => { const v = angles(at); return v ? `הזוויות: A ${v[0]}, B ${v[1]}, C ${v[2]}, D ${v[3]}` : 'הצלעות נחתכות'; }, read: rowsOf,
  rounds: [round(c.one, 0), round(c.two, 1)],
});
export function makeDeck(r = Math.random) {
  const a = bag(r, PLAIN.map((_, i) => i)), b = bag(r, DENT.map((_, i) => i)); let n = 0;
  return () => {
    n += 1;
    // the first exercise: his own two goals
    const [i, j] = n === 1 ? [PLAIN.findIndex((g) => String(g.goal) === '100,100,100'), DENT.findIndex((g) => String(g.goal) === '200,40,30')] : [a(), b()], start = n === 1 ? STARTS[0] : pick(r, startsFor(PLAIN[i].goal));
    return { key: `qo${n}`, one: PLAIN[i], two: DENT[j], start, sig: `${i}-${j}-${STARTS.indexOf(start)}` };
  };
}
