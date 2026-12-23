/* qtype tri-2-1-g "שלושה משולשים בשרטוט": ABC and D on BC. Given ∢B, ∢C and one angle at D. 1. ∢BAC and the other angle at D
   2. the kind of ABC  3. which of the three triangles is obtuse (the one that holds the obtuse angle at D) / acute (the other small one).
   Not "what kind is ADC": a small right or obtuse triangle at A makes ABC so flat that its numbers have no place on a phone, so the answer
   would nearly always be "acute".
   The letters rotate; below, A B C D are the roles. Pure, no React. Tests: ./three-in-one.test.mjs */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { LETTERS } from './cev.js';
import { notAngle } from './iso.js';
import { DEG, angleName, checker, deg, plainParts, turned } from './a6-kit.js';

export const TEXT = {
  title: 'שלושה משולשים בשרטוט', labels: ['1. הזוויות החסרות', '2. המשולש הגדול', '3. שלושת המשולשים'],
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
  right: [[30, 60, 70, [0, 180]], [38, 52, 71, [0, 180]], [34, 56, 74, [0, 180, 20, 340, 160, 200]], [48, 42, 75, [0, 180]], [42, 48, 72, [0, 180]], [40, 50, 76, [0, 180, 20, 340, 160, 200]], [36, 54, 67, [0, 180]], [50, 40, 79, [0, 180]], [42, 48, 80, [0, 180, 20, 340, 160, 200]], [32, 58, 80, [0, 180]], [37, 53, 79, [0, 180, 20, 340, 160, 200]], [30, 60, 54, [0, 180]], [37, 53, 60, [0, 180]]],
  acute: [[35, 63, 80, [0, 180]], [47, 60, 72, [0, 180]], [44, 76, 66, [0, 180]], [45, 60, 67, [0, 180]], [49, 58, 77, [0, 180]], [48, 54, 80, [0, 180, 20, 340, 160, 200]], [41, 61, 70, [0, 180]], [38, 59, 68, [0, 180]], [55, 48, 80, [0, 180]], [40, 79, 66, [0, 180]], [40, 63, 76, [0, 180, 20, 340, 160, 200]], [37, 79, 57, [0, 180]], [44, 55, 75, [0, 180]], [44, 53, 68, [0, 180]], [36, 80, 62, [0, 180]], [42, 60, 78, [0, 180, 20, 340, 160, 200]], [43, 57, 71, [0, 180]], [52, 45, 78, [0, 180]], [41, 76, 61, [0, 180]], [34, 63, 72, [0, 180]], [44, 80, 69, [0, 180]], [32, 65, 78, [0, 180]], [52, 59, 80, [0, 180]], [43, 80, 63, [0, 180]]],
  obtuse: [[32, 48, 79, [0, 180, 20, 340, 160, 200]], [28, 44, 73, [0, 180]], [29, 53, 68, [0, 180]], [27, 45, 78, [20, 340, 160, 200]], [36, 41, 76, [0, 180]], [29, 48, 70, [0, 180, 20, 340, 160, 200]], [30, 41, 79, [20, 340, 160, 200]], [30, 43, 64, [0, 180]], [45, 38, 78, [0, 180, 20, 340, 160, 200]], [31, 47, 74, [0, 180, 20, 340, 160, 200]], [33, 49, 61, [0, 180]], [37, 46, 63, [0, 180]], [27, 57, 72, [0, 180]], [48, 36, 80, [0, 180]], [41, 35, 78, [0, 180]], [30, 38, 66, [0, 180]], [39, 45, 72, [0, 180]], [24, 53, 59, [0, 180]], [27, 52, 80, [20, 340, 160, 200]], [34, 43, 73, [0, 180, 20, 340, 160, 200]], [25, 47, 63, [0, 180]], [33, 37, 76, [0, 180]], [27, 51, 74, [0, 180]], [37, 33, 80, [0, 180]]],
};

/** swap: the small triangle stands on B's side (a mirror image with the letters B and C changed) */
export function figOf(b, c, d, [A, B, C, D], turn, swap) {
  const P0 = pointsOf(b, c, d), P = turned(P0, turn, swap), [L, R] = swap ? [C, B] : [B, C];      // L = far from the small triangle, R = in it
  const bac = 180 - b - c, dac = 180 - c - d, at = (v, x, y, val, more) => ({ id: `a:${v}${x}${y}`, v, a: x, b: y, value: deg(val), ...more });
  return {
    points: { [A]: P.A, [L]: P.B, [R]: P.C, [D]: P.D }, polys: [{ id: 't', pts: [A, L, R] }], segs: [{ a: A, b: D, kind: 'main' }], sides: [],
    angles: [at(L, A, D, b), at(R, A, D, c), at(D, A, L, 180 - d), at(D, A, R, d), at(A, D, R, dac), { id: `a:${A}${B}${C}`, v: A, a: B, b: C, wide: true }, ...(bac === 90 ? [{ id: 'sq', v: A, a: B, b: C, right: true }] : [])],
  };
}
const max = (list) => list.reduce((m, x) => (x[1] > m[1] ? x : m));
export function makeCard(r, [big, want], key) {
  const [b, c, d, turns] = key === 'to1' ? LIST.right[0] : pick(r, LIST[big]), names = pick(r, LETTERS), swap = r() < 0.5, turn = pick(r, turns), fig = figOf(b, c, d, names, turn, swap);
  const [A, B, C, D] = names, [L, R] = swap ? [C, B] : [B, C], bac = 180 - b - c, dac = 180 - c - d, low = r() < 0.5;       // low: the acute angle at D is given
  const tri = (...l) => l.sort().join(''), whole = tri(A, B, C), acute = tri(A, D, R), obtuse = tri(A, D, L), given = low ? d : 180 - d, val = 180 - given;
  const nBAC = `∢${B}${A}${C}`, nLow = `∢${A}${D}${R}`, nHigh = `∢${A}${D}${L}`, asked = low ? nHigh : nLow, third = `∢${D}${A}${R}`;
  const top = [[`∢${L}`, b], [`∢${R}`, c], [nBAC, bac]].reduce((m, x) => (x[1] > m[1] ? x : m));
  const why2 = `הזווית הגדולה ביותר היא [[${top[0]} = ${deg(top[1])}]], ${{ acute: 'והיא חדה', right: 'והיא ישרה', obtuse: 'והיא קהה' }[big]}`;
  const why3 = want === 'obtuse' ? `[[${nHigh} = ${deg(180 - d)}]] היא זווית קהה, והיא שייכת למשולש [[${obtuse}]]` : `הזווית השלישית במשולש [[${acute}]] היא [[${third} = ${deg(dac)}]], וכל הזוויות שלו חדות`;
  const names1 = r() < 0.5 ? [nBAC, asked] : [asked, nBAC], vals = names1.map((n) => (n === asked ? val : bac));
  const msg = (n, v) => {
    const no = notAngle(v);
    if (no) return no;
    if (n === asked) return `[[${nHigh}]] ו-[[${nLow}]] צמודות, והסכום שלהן [[180°]]`;
    if (v === b + c) return 'זה הסכום של שתי הזוויות האחרות של המשולש הגדול. הזווית השלישית משלימה אותו ל-[[180°]]';
    if (v === dac || v === d - b) return `זה רק חלק מהזווית. [[${nBAC}]] היא כל הזווית ליד [[${A}]] במשולש [[${whole}]]`;
    return `סכום הזוויות במשולש [[${whole}]] הוא [[180°]]`;
  };
  const it = {
    key, kind: `${big}-${want}`, big, want, b, c, d, names, swap, turn, low, fig, h: H, bac, dac, whole, acute, obtuse, asked, sig: `${b}|${c}|${d}`,
    ids: [[`a:${A}${B}${C}`, `a:${D}${A}${low ? L : R}`]], third: `a:${A}${D}${R}`,
    text: `הנקודה [[${D}]] נמצאת על הצלע [[${tri(B, C)}]] של המשולש [[${whole}]]`,
    figLabel: `משולש ${whole} והנקודה ${D} על ${tri(B, C)}. זווית ${L} היא ${b} מעלות, זווית ${R} היא ${c} מעלות וזווית ${A}${D}${low ? R : L} היא ${given} מעלות`,
  };
  it.one = { label: TEXT.labels[0], names: names1, solved: [names1.map((n, i) => `[[${n} = ${deg(vals[i])}]]`).join(' ו-')], check: checker(it, 'one', { answers: vals, names: names1.map(angleName), msg: (i, v) => msg(names1[i], v) }) };
  it.two = { label: TEXT.labels[1], ask: `איזה משולש הוא [[${whole}]]?`, opts: shuffle(r, Object.keys(KIND)).map((k) => ({ key: k, text: KIND[k] })), right: big, why: why2, wrong: () => why2 };
  it.three = { label: TEXT.labels[2], ask: `איזה מהמשולשים הוא ${KIND[want]}?`, opts: shuffle(r, [whole, acute, obtuse]).map((k) => ({ key: k, text: `[[${k}]]` })), right: want === 'acute' ? acute : obtuse, why: why3, wrong: () => why3 };
  return it;
}
export function makeDeck(r = Math.random) { const next = bag(r, KINDS); let n = 0; return deckOf(r, () => (n++ ? next() : KINDS[0]), makeCard, 'to'); }
