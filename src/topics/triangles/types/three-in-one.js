/* qtype tri-2-1-g "שלושה משולשים בשרטוט": ABC and D on BC. Given ∢B, ∢C and one angle at D. 1. the three missing small angles, typed on the
   drawing in any order (board #224; src/components/geo/AngleFill.jsx)  2. the kind of ABC (its angle at A is the sum of the two small ones)
   3. which of the three triangles is obtuse (the one that holds the obtuse angle at D) / acute (the other small one).
   Not "what kind is ADC": a small right or obtuse triangle at A makes ABC so flat that its numbers have no place on a phone, so the answer
   would nearly always be "acute".
   The letters rotate; below, A B C D are the roles. Pure, no React. Tests: ./a6-chains.test.mjs */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { LETTERS } from './cev.js';
import { DEG, deg, plainParts, turned } from './a6-kit.js';

export const TEXT = {
  title: 'שלושה משולשים בשרטוט', labels: ['1. משלימים את הזוויות בציור', '2. המשולש הגדול', '3. שלושת המשולשים'],
  lesson: 'הזווית הגדולה ביותר במשולש קובעת אם הוא חד זווית, ישר זווית או קהה זווית',
};
export const H = 200, SQ = 15;      // SQ: the side of the square at a right angle that was found
export const KIND = { acute: 'חד זווית', right: 'ישר זווית', obtuse: 'קהה זווית' };
export const kindOf = (max) => (Math.abs(max - 90) < 1e-9 ? 'right' : max > 90 ? 'obtuse' : 'acute');
/** [kind of ABC, the kind step 3 asks for]: ABC itself is never a second right answer */
export const KINDS = [['right', 'obtuse'], ['right', 'acute'], ['acute', 'obtuse'], ['acute', 'obtuse'], ['obtuse', 'acute'], ['obtuse', 'acute']];

/** B, C and the acute angle at D (its small triangle is D–C: the other case is the mirror image). null = something looks like what it is not */
function pointsOf(b, c, d) {
  const h = 1 / (1 / Math.tan(b / DEG) + 1 / Math.tan(c / DEG)), x = h / Math.tan(b / DEG);
  return { A: [x, h], B: [0, 0], C: [1, 0], D: [x - h / Math.tan(d / DEG), 0] };     // ∢ADC = d (acute): D stands on B's side of the foot
}
export function good(big, b, c, d) {
  const bac = 180 - b - c, dac = 180 - c - d, bad = d - b;
  if (bac < 34 || bad < 20 || dac < 20 || dac > 84 || Math.abs(bad - dac) < 5 || d < 32 || d > 80 || c === 90) return false;
  if (kindOf(Math.max(b, c, bac)) !== big || Math.max(b, c) > 84) return false;
  const P = pointsOf(b, c, d);
  return P.D[0] > 0.2 && P.D[0] < 0.8 && Math.abs(P.D[0] - 0.5) > 0.03 && plainParts(P, ['ABC', 'ABD', 'ADC'], { right: ['A'] });
}
/** [∢B, ∢C, ∢ADC, the turns in which every number has its place, with every set of letters and mirrored]. A fixed list: a search would lay
    out dozens of drawings on the phone (the test goes over all of them) */
export const LIST = {
  right: [[29, 61, 68, [0, 10, 170, 180, 190, 350]], [31, 59, 73, [0, 10, 170, 180, 190, 350]], [40, 50, 75, [0, 10, 170, 180, 190, 350]], [38, 52, 71, [0, 10, 170, 180, 190, 350]], [32, 58, 73, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]], [35, 55, 75, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]], [41, 49, 78, [0, 10, 170, 180, 190, 350]], [42, 48, 76, [0, 10, 170, 180, 190, 350]], [36, 54, 76, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]], [30, 60, 68, [0, 10, 170, 180, 190, 350]], [34, 56, 75, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]], [39, 51, 74, [0, 10, 170, 180, 190, 350]], [33, 57, 74, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]], [37, 53, 78, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]]],
  acute: [[43, 60, 79, [0, 10, 170, 180, 190, 350]], [40, 62, 76, [0, 10, 170, 180, 190, 350]], [45, 53, 78, [0, 10, 170, 180, 190, 350]], [45, 55, 78, [0, 10, 170, 180, 190, 350]], [41, 62, 77, [0, 10, 170, 180, 190, 350]], [42, 55, 75, [0, 10, 170, 180, 190, 350]], [44, 55, 77, [0, 10, 170, 180, 190, 350]], [41, 60, 77, [0, 10, 170, 180, 190, 350]], [43, 61, 70, [0, 180]], [45, 59, 72, [0, 180]], [43, 59, 70, [0, 180]], [46, 54, 76, [0, 180]], [47, 59, 74, [0, 180]], [48, 57, 75, [0, 180]], [47, 55, 74, [0, 180]], [41, 58, 71, [0, 180]], [47, 60, 77, [0, 180]], [40, 60, 70, [0, 180]], [45, 57, 72, [0, 180]], [48, 54, 78, [0, 180]], [42, 58, 72, [0, 180]], [41, 61, 68, [0, 180]], [40, 79, 67, [0, 180]], [46, 56, 76, [0, 180]]],
  obtuse: [[37, 42, 79, [20, 30, 150, 160, 200, 210, 330, 340]], [35, 47, 80, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]], [33, 47, 78, [0, 20, 160, 180, 200, 340]], [32, 49, 77, [0, 20, 160, 180, 200, 340]], [32, 50, 74, [20, 160, 200, 340]], [34, 47, 79, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]], [31, 47, 76, [20, 160, 200, 340]], [30, 49, 75, [20, 160, 200, 340]], [29, 48, 71, [20, 160, 200, 340]], [34, 50, 76, [0, 20, 160, 180, 200, 340]], [30, 48, 72, [20, 160, 200, 340]], [30, 50, 72, [20, 160, 200, 340]], [33, 49, 78, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]], [33, 50, 75, [0, 10, 20, 160, 170, 180, 190, 200, 340, 350]], [36, 42, 78, [20, 160, 200, 340]], [31, 45, 76, [20, 160, 200, 340]], [29, 55, 74, [10, 170, 190, 350]], [35, 43, 74, [20, 160, 200, 340]], [32, 46, 80, [0, 180]]],
};

/** swap: the small triangle stands on B's side (a mirror image with the letters B and C changed) */
export function figOf(b, c, d, [A, B, C, D], turn, swap) {
  const P0 = pointsOf(b, c, d), P = turned(P0, turn, swap), [L, R] = swap ? [C, B] : [B, C];      // L = far from the small triangle, R = in it
  const bac = 180 - b - c, dac = 180 - c - d, at = (v, x, y, val, more) => ({ id: `a:${v}${x}${y}`, v, a: x, b: y, value: deg(val), ...more });
  return {
    points: { [A]: P.A, [L]: P.B, [R]: P.C, [D]: P.D }, polys: [{ id: 't', pts: [A, L, R] }], segs: [{ a: A, b: D, kind: 'main' }], sides: [],
    angles: [at(L, A, D, b), at(R, A, D, c), at(D, A, L, 180 - d), at(D, A, R, d), at(A, D, R, dac), at(A, D, L, d - b), ...(bac === 90 ? [{ id: 'sq', v: A, a: B, b: C, right: true }] : [])],
  };
}
const max = (list) => list.reduce((m, x) => (x[1] > m[1] ? x : m));
export function makeCard(r, [big, want], key) {
  const [b, c, d, turns] = key === 'to1' ? LIST.right[0] : pick(r, LIST[big]), names = pick(r, LETTERS), swap = r() < 0.5, turn = pick(r, turns), fig = figOf(b, c, d, names, turn, swap);
  const [A, B, C, D] = names, [L, R] = swap ? [C, B] : [B, C], bac = 180 - b - c, dac = 180 - c - d, low = r() < 0.5;       // low: the acute angle at D is given
  const tri = (...l) => l.sort().join(''), whole = tri(A, B, C), acute = tri(A, D, R), obtuse = tri(A, D, L), given = low ? d : 180 - d, val = 180 - given;
  const nBAC = `∢${B}${A}${C}`, nLow = `∢${A}${D}${R}`, nHigh = `∢${A}${D}${L}`, asked = low ? nHigh : nLow, other = low ? nLow : nHigh, third = `∢${D}${A}${R}`, side = `∢${D}${A}${L}`, bad = d - b;
  const top = [[`∢${L}`, b], [`∢${R}`, c], [nBAC, bac]].reduce((m, x) => (x[1] > m[1] ? x : m));
  const why2 = `הזווית הגדולה ביותר היא [[${top[0]} = ${deg(top[1])}]]${top[0] === nBAC ? ` (הסכום של [[${deg(bad)}]] ו-[[${deg(dac)}]])` : ''}, ${{ acute: 'והיא חדה', right: 'והיא ישרה', obtuse: 'והיא קהה' }[big]}`;
  const why3 = want === 'obtuse' ? `[[${nHigh} = ${deg(180 - d)}]] היא זווית קהה, והיא שייכת למשולש [[${obtuse}]]` : `במשולש [[${acute}]] יש זוויות של [[${deg(c)}]] ו-[[${deg(d)}]], וגם [[${third} = ${deg(dac)}]], וכולן חדות`;
  const idD = `a:${D}${A}${low ? L : R}`;
  /** a small angle at A: in the triangle t, beside the angle at the corner k (its size: q) and the angle at D (its name nD, its size: u, printed: seen) */
  const atA = (name, id, t, [k, q], [nD, u, seen], [nOut, out], f) => ({
    id, name, answer: 180 - q - u, f,
    rule: (found) => (seen || found.includes(idD) ? `סכום הזוויות במשולש [[${t}]] הוא [[180°]]` : `כדאי למצוא קודם את [[${nD}]], כי היא במשולש [[${t}]]`),
    wrong: [
      { x: (p) => 180 - f(p), msg: `זה הסכום של שתי הזוויות האחרות במשולש [[${t}]], והזווית השלישית משלימה אותו ל-[[180°]]` },
      { x: (p) => 180 - p.b - p.c, msg: `זה הגודל של כל [[${nBAC}]], ו-[[${A}${D}]] מחלק אותה לשתי זוויות` },
      { x: (p) => 180 - (k === L ? p.b : p.c) - out(p), msg: `הזווית [[${nOut}]] לא נמצאת במשולש [[${t}]]` },
    ],
    eq: `x + ${q} + ${u} = 180`, way: `${name} = 180° - ${q}° - ${u}° = ${180 - q - u}°`, why: `סכום הזוויות במשולש [[${t}]]`,
  });
  const parts = [
    {
      id: idD, name: asked, answer: val, f: (p) => (low ? 180 - p.d : p.d), rule: () => `[[${nHigh}]] ו-[[${nLow}]] צמודות, והסכום שלהן [[180°]]`,
      wrong: [{ x: (p) => (low ? p.d : 180 - p.d), msg: `זה הגודל של [[${other}]], הזווית הצמודה. הסכום של שתיהן הוא [[180°]]` }],
      eq: `x + ${given} = 180`, way: `${asked} = 180° - ${given}° = ${val}°`, why: 'זוויות צמודות',
    },
    atA(side, `a:${A}${D}${L}`, obtuse, [L, b], [nHigh, 180 - d, !low], [nLow, (p) => p.d], (p) => p.d - p.b),
    atA(third, `a:${A}${D}${R}`, acute, [R, c], [nLow, d, low], [nHigh, (p) => 180 - p.d], (p) => 180 - p.c - p.d),
  ];
  const sys = { at: [{ b, c, d }, { b: b + 1.3, c: c + 2.1, d: d - 0.7 }, { b: b - 2.2, c: c + 0.6, d: d + 1.9 }], others: [(p) => p.b, (p) => p.c, (p) => (low ? p.d : 180 - p.d), (p) => 180 - p.b - p.c] };
  const it = {
    key, kind: `${big}-${want}`, big, want, b, c, d, names, swap, turn, low, fig, h: H, bac, dac, whole, acute, obtuse, asked, parts, sys, sig: `${b}|${c}|${d}`,
    text: `הנקודה [[${D}]] נמצאת על הצלע [[${tri(B, C)}]] של המשולש [[${whole}]]`,
    figLabel: `משולש ${whole} והנקודה ${D} על ${tri(B, C)}. זווית ${L} היא ${b} מעלות, זווית ${R} היא ${c} מעלות וזווית ${A}${D}${low ? R : L} היא ${given} מעלות`,
  };
  it.two = { label: TEXT.labels[1], ask: `איזה משולש הוא [[${whole}]]?`, opts: shuffle(r, Object.keys(KIND)).map((k) => ({ key: k, text: KIND[k] })), right: big, why: why2, wrong: () => why2 };
  it.three = { label: TEXT.labels[2], ask: `איזה מהמשולשים הוא ${KIND[want]}?`, opts: shuffle(r, [whole, acute, obtuse]).map((k) => ({ key: k, text: `[[${k}]]` })), right: want === 'acute' ? acute : obtuse, why: why3, wrong: () => why3 };
  return it;
}
export function makeDeck(r = Math.random) { const next = bag(r, KINDS); let n = 0; return deckOf(r, () => (n++ ? next() : KINDS[0]), makeCard, 'to'); }
