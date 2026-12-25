/* qtype tri-3-9-c "חוצה זווית שאינו גובה": two angles and the bisector AD of a scalene triangle: the angle A, its half, the angle at D; then the altitude
   from A: does it meet the side at D, or on which side of it? */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { LETTERS, deg, aid, sid, drawCev, markOf, scalenePoints, eq } from './cev.js';
import { notAngle } from './iso.js';

export const TEXT = {
  title: 'חוצה זווית שאינו גובה', label1: '1. הזוויות', label2: '2. איפה הגובה?',
  hint: 'אפשר להתחיל מכל סימן שאלה בציור',
  lesson: 'חוצה זווית הוא גם גובה רק כששתי הצלעות שיוצאות מאותו קודקוד שוות, כלומר במשולש שווה שוקיים',
};
/** [∢B, ∢C, turns]: triangles in which the bisector is no altitude and does not look like one either: ∢ADB is at least 12° away from 90° (board #236;
    until then half of the cards were isosceles, where the two are the same segment). The three asked angles have a clear place, the drawing is honest in
    every part (lookAlike of ./cev.js), and in the drawing after step 2 the altitude stands clear of the bisector.
    A table, because one drawing costs tens of milliseconds and a search would freeze a phone; ./cev.test.mjs checks every row. */
export const SCALENE = [
  [25, 55, [140, 320]], [25, 57, [0, 180, 340, 160]], [26, 54, [340, 160]], [26, 56, [140, 320]], [27, 55, [340, 160]], [28, 54, [20, 340]], [29, 53, [340, 160]],
  [33, 65, [0, 180]], [34, 64, [0, 180]], [35, 63, [0, 180]], [36, 62, [0, 180]], [36, 64, [0, 180]], [36, 80, [0, 180]], [37, 61, [0, 180]],
  [38, 80, [0, 180]], [39, 63, [0, 180]], [45, 75, [0, 180]], [61, 37, [0, 180]], [62, 36, [0, 180]], [63, 35, [20, 200]], [63, 39, [0, 180]],
  [64, 34, [20, 200]], [64, 36, [20, 200]], [65, 33, [20, 200]],
];
/** the same triangle after step 2: the bisector with its two equal arcs, and the altitude beside it with its square (its foot, _h, has no letter) */
export function withAltitude(P, l) {
  const [v, b, c, f] = l, X = P[b], d = [P[c][0] - X[0], P[c][1] - X[1]], q = d[0] ** 2 + d[1] ** 2, along = (p) => ((p[0] - X[0]) * d[0] + (p[1] - X[1]) * d[1]) / q, k = along(P[v]);
  const fig = drawCev({ ...P, _h: [X[0] + d[0] * k, X[1] + d[1] * k] }, l, { angles: [...markOf('bis', l).angles, { id: 'sq', v: '_h', a: v, b: k < along(P[f]) ? b : c, right: true }] });
  return { ...fig, segs: [...fig.segs, { a: v, b: '_h', kind: 'helper' }] };
}
export const ALT = (l) => sid(l[0], '_h');
/** kind: on which side of the bisector's foot the altitude stands: 'b' = towards B, 'c' = towards C */
export function makeCard(r, kind, key) {
  const l = pick(r, LETTERS), [v, b, c, f] = l, name = `${v}${b}${c}`, id = { all: aid(b, v, c), half: aid(b, v, f), foot: aid(v, f, b) };
  const draw = (B, C, P) => { const A = 180 - B - C; return drawCev(P, l, { angles: [
    { id: 'gb', v: b, a: v, b: f, value: deg(B) }, { id: 'gc', v: c, a: f, b: v, value: deg(C) }, { id: id.half, v, a: b, b: f, value: deg(A / 2) },
    { id: id.all, v, a: b, b: c, wide: true }, { id: id.foot, v: f, a: v, b, value: deg(180 - B - A / 2) }] }); };
  const [B, C, turns] = pick(r, SCALENE.filter((x) => (x[0] > x[1]) === (kind === 'b'))), turn = pick(r, turns), P = scalenePoints({ B, C, turn }, 'bis', l), fig = draw(B, C, P);
  const A = 180 - B - C, h = A / 2, D = 180 - B - h, names = { all: `∢${b}${v}${c}`, half: `∢${b}${v}${f}`, foot: `∢${v}${f}${b}` }, seg = `[[${v}${f}]]`, side = `[[${b}${c}]]`;
  const say = {
    all: (x) => notAngle(x) || (eq(x, B + C) ? `זה הסכום של [[∢${b}]] ושל [[∢${c}]], ומחפשים את הזווית שמשלימה אותו ל-[[180°]]` : eq(x, 180 - B) || eq(x, 180 - C) ? 'הורדתם רק זווית אחת, ובמשולש נתונות שתיים'
      : `סכום הזוויות במשולש [[${name}]] הוא [[180°]]`),
    half: (x, found) => notAngle(x) || (eq(x, A) ? `${seg} חוצה את [[${names.all}]], לכן רק חצי ממנה נמצא במשולש [[${v}${b}${f}]]`
      : eq(x, B) || eq(x, C) ? `[[${deg(x)}]] היא זווית נתונה, ומחפשים זווית ליד [[${v}]]` : found.includes(id.all) ? `${seg} חוצה את [[${names.all}]] לשתי זוויות שוות` : `מצאו קודם את [[${names.all}]], ואז את החצי שלה`),
    foot: (x, found) => notAngle(x) || (eq(x, 180 - B - A) && !eq(x, D) ? `במשולש [[${v}${b}${f}]] נמצאת רק חצי מ-[[${names.all}]]` : eq(x, 180 - D) ? `זו הזווית [[∢${v}${f}${c}]], מהצד השני של [[${f}]]`
      : eq(x, 90) ? `לא נתון ש-${seg} מאונך ל-${side}, ולכן חשבו לפי הזוויות במשולש [[${v}${b}${f}]]` : found.includes(id.half) ? `סכום הזוויות במשולש [[${v}${b}${f}]] הוא [[180°]]` : `מצאו קודם את [[${names.half}]], ואז את הזווית ליד [[${f}]]`),
  };
  // the angles at D towards B and towards C: the altitude stands on the side of the acute one
  const side2 = { b: { t: `בין [[${b}]] ל-[[${f}]]`, name: names.foot, deg: D }, c: { t: `בין [[${f}]] ל-[[${c}]]`, name: `∢${v}${f}${c}`, deg: 180 - D } };
  return {
    key, kind, l, B, C, A, D, fig, id, fig2: withAltitude(P, l), altId: ALT(l), sig: `${B}-${C}`,
    text: `במשולש [[${name}]] נתון: [[∢${b} = ${deg(B)}]] ו-[[∢${c} = ${deg(C)}]], והקטע ${seg} חוצה את [[${names.all}]]`,
    figLabel: `משולש ${name}, ${v}${f} חוצה את הזווית ${v}. זווית ${b} היא ${B} מעלות וזווית ${c} היא ${C} מעלות`,
    parts: [['all', A], ['half', h], ['foot', D]].map(([k, answer]) => ({ k, id: id[k], name: names[k], answer, unit: '°', msg: say[k] })),
    fig2Label: `אותו משולש עם חוצה הזווית ${v}${f} ועם הגובה מ-${v}: שני קטעים שונים`,
    two: {
      ask: `איפה הגובה מ-[[${v}]] פוגש את הצלע ${side}?`,
      opts: [{ key: 'b', text: side2.b.t }, { key: 'at', text: `בנקודה [[${f}]]` }, { key: 'c', text: side2.c.t }], right: kind,
      why: `[[${side2[kind].name} = ${deg(side2[kind].deg)}]], זווית חדה, ולכן הגובה נמצא בצד הזה`,
      wrong: (x) => (x === 'at' ? `גובה יוצר עם הצלע זווית של [[90°]], אבל [[${names.foot} = ${deg(D)}]]` : `בצד הזה [[${side2[x].name} = ${deg(side2[x].deg)}]], ובמשולש ישר זווית אין זווית קהה`),
    },
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, ['b', 'c']), makeCard, 'ba');
