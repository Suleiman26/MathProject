/* qtype tri-3-11-e "זוויות בתוך ריצוף": equilateral triangles around a point. Rounds 1 and 2: tap two sides that make the asked angle (any two that do).
   Step 3: the size of a marked angle. 24 triangles are drawn; the 12 sides around the middle point are the ones to tap. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { byName, segId, target, turned } from './b3-kit.js';

export const TEXT = {
  title: 'זוויות בתוך ריצוף', given: 'כל המשולשים בריצוף שווי צלעות',
  labels: ['1. שתי צלעות', '2. זווית אחרת', '3. זווית מסומנת'],
  hint: 'לחצו על שתי צלעות כהות, ואחר כך על "בדיקה"', empty: 'קודם לחצו על שתי צלעות בציור',
  ask3: 'מה גודל הזווית המסומנת בריצוף?',
  lesson: 'כל זווית במשולש שווה צלעות היא [[60°]], ולכן סופרים כמה משולשים יש בתוך הזווית',
};
/** seven letters: the middle, then the six around it */
export const LETTERS = ['ABCDEFG', 'KLMNPQR'];
export const H = 240, PAD = 12;
/** the drawing of step 3: nothing to tap in it, and it stays in sight above the keypad */
export const H3 = 200;
const S3 = Math.sqrt(3) / 2;
/** the points of the hexagon with side 2, by distance: 0 = the middle, 1-6 = the ring around it (every 60°), then the outer ring */
export const POINTS = (() => {
  const out = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.abs(i + j) <= 2) out.push([i, j]);
  const at = ([i, j]) => [i + j / 2, j * S3], ring = ([i, j]) => Math.max(Math.abs(i), Math.abs(j), Math.abs(i + j)), deg = (p) => (Math.atan2(at(p)[1], at(p)[0]) * 180 / Math.PI + 360.001) % 360;
  return out.sort((a, b) => ring(a) - ring(b) || deg(a) - deg(b)).map(at);
})();
/** every side of the tiling, as pairs of places */
export const EDGES = [];
POINTS.forEach((p, i) => POINTS.forEach((q, j) => { if (i < j && Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - 1) < 1e-6) EDGES.push([i, j]); }));
const inner = ([, j]) => j <= 6;
export function figOf(letters, turn, { lettered = true, mark } = {}) {
  const n = (i) => (lettered && i <= 6 ? letters[i] : `_${i}`);
  return {
    points: turned(Object.fromEntries(POINTS.map((p, i) => [n(i), p])), turn),
    segs: EDGES.map((e) => ({ a: n(e[0]), b: n(e[1]), kind: !lettered || inner(e) ? 'main' : 'helper', id: lettered && inner(e) ? segId(n(e[0]) + n(e[1])) : `g:${e.join('-')}` })),
    hide: POINTS.map((_, i) => n(i)).filter((x) => x[0] === '_'),
    angles: mark ? [{ id: 'mark', v: n(mark[0]), a: n(mark[1]), b: n(mark[2]), arcs: 1 }] : [],
  };
}
const apart = (v, a, b) => { const d = (p) => Math.atan2(POINTS[p][1] - POINTS[v][1], POINTS[p][0] - POINTS[v][0]) * 180 / Math.PI, x = Math.abs(d(a) - d(b)) % 360; return Math.round(Math.min(x, 360 - x)); };
/** the angle two sides make ('AB', 'AC'); null when they do not start at one point */
export function between(letters, s, t) {
  const v = [...s].find((x) => t.includes(x));
  if (!v || s === t) return null;
  const at = (x) => letters.indexOf(x), far = (x) => [...x].find((y) => y !== v);
  return apart(at(v), at(far(s)), at(far(t)));
}
/** every angle of 60 / 120 / 180 that can be marked in step 3: [the point, one end, the other end]; the outside of the tiling is never inside it */
export const MARKS = { 60: [], 120: [], 180: [] };
for (let v = 0; v < 7; v++) { const near = EDGES.filter((e) => e.includes(v)).map((e) => e.find((x) => x !== v)); near.forEach((a, i) => near.slice(i + 1).forEach((b) => MARKS[apart(v, a, b)].push([v, a, b]))); }
const HOLDS = { 60: 'בין הצלעות שבחרתם נמצא משולש אחד', 120: 'בין הצלעות שבחרתם נמצאים שני משולשים', 180: 'הצלעות שבחרתם נמצאות על ישר אחד' };
export const SIZES = [60, 120, 180];
export const KINDS = SIZES.flatMap((a) => SIZES.filter((b) => b !== a).flatMap((b) => SIZES.map((c) => `${a}-${b}-${c}`)));
export function makeCard(r, kind, key) {
  // turn 0: every letter is clearly nearest to its own point
  const [a1, a2, a3] = kind.split('-').map(Number), letters = shuffle(r, pick(r, LETTERS).split('')), turn = 0, turn3 = pick(r, [0, 30]), mark = pick(r, MARKS[a3]);
  const fig = figOf(letters, turn), sides = EDGES.filter(inner).map(([i, j]) => [letters[i], letters[j]].sort().join('')).sort();
  const pairs = (size) => sides.flatMap((s, i) => sides.slice(i + 1).filter((t) => between(letters, s, t) === size).map((t) => [segId(s), segId(t)]));
  const msg = (v) => { const x = between(letters, v[0].slice(2), v[1].slice(2)); return x === null ? 'שתי הצלעות לא יוצאות מאותה נקודה' : HOLDS[x]; };
  const round = (i, size) => ({
    label: TEXT.labels[i], ask: `לחצו על שתי צלעות שיש ביניהן זווית של [[${size}°]]`, need: 2, size, tone: ['a', 'b'][i], bead: `${i + 1}`, right: shuffle(r, pairs(size)), msg,
    solved: size === 60 ? 'בין הצלעות נמצא משולש אחד: [[60°]]' : size === 120 ? 'בין הצלעות נמצאים שני משולשים: [[2 * 60° = 120°]]' : 'הצלעות על ישר אחד, ובצד אחד שלו שלושה משולשים: [[3 * 60° = 180°]]',
  });
  const n = a3 / 60, count = n === 1 ? 'משולש אחד' : n === 2 ? 'שני משולשים' : 'שלושה משולשים';
  const m3 = (v) => {
    if (v <= 0) return 'גודל של זווית הוא מספר גדול מ-[[0°]]';
    if (v > 180) return 'הזווית המסומנת לא גדולה מ-[[180°]]';
    if (v === 60) return '[[60°]] זו הזווית של משולש אחד, וכאן יש יותר';
    if (n === 1) return 'בתוך הזווית המסומנת יש רק משולש אחד';
    return 'ספרו את המשולשים שבתוך הזווית. כל אחד מוסיף [[60°]]';
  };
  return {
    key, kind, letters, turn, fig, targets: byName(sides.map((s) => target(s))), rounds: [round(0, a1), round(1, a2)],
    marked: { fig: figOf(letters, turn3, { lettered: false, mark }), states: { mark: 'tone-c', ...Object.fromEntries(mark.slice(1).map((p) => [`g:${[mark[0], p].sort((x, y) => x - y).join('-')}`, 'tone-c'])) }, size: a3, at: mark },
    num: { label: TEXT.labels[2], rows: [{ name: 'הזווית', unit: 'מעלות' }], check: (vals) => checkBoxes([a3], vals, (i, v) => m3(v), ['זווית']), solved: `בתוך הזווית יש ${count}: [[${n === 1 ? '' : `${n} * 60° = `}${a3}°]]` },
    figLabel: 'ריצוף של משולשים שווי צלעות. שתים עשרה הצלעות שסביב הנקודה האמצעית כהות', markLabel: 'ריצוף של משולשים שווי צלעות, ובו זווית אחת מסומנת',
    sig: `${kind}${letters.join('')}${turn}${mark}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'ta');
