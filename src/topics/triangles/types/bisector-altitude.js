/* qtype tri-3-9-c "חוצה זווית שאינו גובה": two angles and the bisector AD: the angle A, its half, the angle at D; is AD an altitude too?
   Half of the cards are isosceles (yes), half scalene (no: ∢ADB at least 7° away from 90°). The drawing carries no right-angle mark. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { LETTERS, deg, aid, drawCev, scalenePoints, isoPoints, eq } from './cev.js';
import { notAngle } from './iso.js';

export const TEXT = {
  title: 'חוצה זווית שאינו גובה', label1: '1. הזוויות', label2: '2. האם הוא גם גובה?',
  hint: 'אפשר להתחיל מכל סימן שאלה בציור',
  lesson: 'חוצה זווית הוא גם גובה רק כששתי הצלעות שיוצאות מאותו קודקוד שוות, כלומר במשולש שווה שוקיים',
};
/** [∢B, ∢C, turns]: triangles whose three asked angles have a clear place, whose bisector looks like no other segment and whose drawing is honest in
    every part (lookAlike of ./cev.js: no two sides under 5% apart, no two angles up to 3° apart),
    with all four letter sets. A table, because one drawing costs tens of milliseconds and a search would freeze a phone; ./cev.test.mjs checks it. */
export const SCALENE = [
  [24, 48, [160, 340]], [24, 52, [0, 180]], [25, 49, [0, 180]], [25, 55, [140, 320]], [25, 57, [0, 180]],
  [26, 54, [160, 340]], [26, 56, [140, 320]], [27, 51, [140, 320]], [27, 55, [160, 340]], [28, 54, [20, 340]], [29, 53, [20, 340]], [30, 50, [20, 200]],
  [33, 65, [0, 180]], [34, 64, [0, 180]], [35, 63, [0, 180]], [36, 62, [0, 180]], [36, 64, [0, 180]], [36, 80, [0, 180]], [37, 61, [0, 180]],
  [38, 80, [0, 180]], [39, 63, [0, 180]], [40, 60, [0, 180]], [41, 57, [0, 180]], [42, 62, [0, 180]], [43, 59, [0, 180]], [43, 61, [0, 180]],
  [44, 60, [0, 180]], [44, 62, [0, 180]], [45, 75, [0, 180]], [57, 41, [0, 180]], [59, 43, [0, 180]], [60, 40, [0, 180]], [60, 44, [0, 180]],
  [61, 37, [0, 180]], [61, 43, [0, 180]], [62, 36, [0, 180]], [62, 42, [0, 180]], [62, 44, [0, 180]], [63, 35, [0, 180]], [63, 39, [0, 180]],
  [64, 34, [20, 200]], [64, 36, [0, 180]], [65, 33, [0, 180]], [80, 36, [40, 220]],
];
export const ISO = [
  [38, 38, [20, 200]], [39, 39, [20, 340]], [40, 40, [20, 340]], [41, 41, [0, 180]], [49, 49, [0, 180]], [50, 50, [0, 180]], [51, 51, [0, 180]],
  [52, 52, [0, 180]], [53, 53, [0, 180]], [54, 54, [0, 180]], [55, 55, [0, 180]], [56, 56, [0, 180]], [57, 57, [0, 180]],
];
export function makeCard(r, kind, key) {
  const l = pick(r, LETTERS), [v, b, c, f] = l, name = `${v}${b}${c}`, id = { all: aid(b, v, c), half: aid(b, v, f), foot: aid(v, f, b) };
  const draw = (B, C, P) => { const A = 180 - B - C; return drawCev(P, l, { angles: [
    { id: 'gb', v: b, a: v, b: f, value: deg(B) }, { id: 'gc', v: c, a: f, b: v, value: deg(C) }, { id: id.half, v, a: b, b: f, value: deg(A / 2) },
    { id: id.all, v, a: b, b: c, wide: true }, { id: id.foot, v: f, a: v, b, value: deg(180 - B - A / 2), ...(B === C ? { right: true } : {}) }] }); };
  const [B, C, turns] = pick(r, kind === 'iso' ? ISO : SCALENE), turn = pick(r, turns);
  const fig = draw(B, C, kind === 'iso' ? isoPoints({ base: B }, l, turn) : scalenePoints({ B, C, turn }, 'bis', l));
  const A = 180 - B - C, h = A / 2, D = 180 - B - h, names = { all: `∢${b}${v}${c}`, half: `∢${b}${v}${f}`, foot: `∢${v}${f}${b}` }, seg = `[[${v}${f}]]`, side = `[[${b}${c}]]`;
  const say = {
    all: (x) => notAngle(x) || (eq(x, B + C) ? `זה הסכום של [[∢${b}]] ושל [[∢${c}]], ומחפשים את הזווית שמשלימה אותו ל-[[180°]]` : eq(x, 180 - B) || eq(x, 180 - C) ? 'הורדתם רק זווית אחת, ובמשולש נתונות שתיים'
      : `סכום הזוויות במשולש [[${name}]] הוא [[180°]]`),
    half: (x, found) => notAngle(x) || (eq(x, A) ? `${seg} חוצה את [[${names.all}]], לכן רק חצי ממנה נמצא במשולש [[${v}${b}${f}]]`
      : eq(x, B) || eq(x, C) ? `[[${deg(x)}]] היא זווית נתונה, ומחפשים זווית ליד [[${v}]]` : found.includes(id.all) ? `${seg} חוצה את [[${names.all}]] לשתי זוויות שוות` : `מצאו קודם את [[${names.all}]], ואז את החצי שלה`),
    foot: (x, found) => notAngle(x) || (eq(x, 180 - B - A) && !eq(x, D) ? `במשולש [[${v}${b}${f}]] נמצאת רק חצי מ-[[${names.all}]]` : eq(x, 180 - D) ? `זו הזווית [[∢${v}${f}${c}]], מהצד השני של [[${f}]]`
      : eq(x, 90) ? `לא נתון ש-${seg} מאונך ל-${side}, ולכן חשבו לפי הזוויות במשולש [[${v}${b}${f}]]` : found.includes(id.half) ? `סכום הזוויות במשולש [[${v}${b}${f}]] הוא [[180°]]` : `מצאו קודם את [[${names.half}]], ואז את הזווית ליד [[${f}]]`),
  };
  const yes = kind === 'iso';
  return {
    key, kind, l, B, C, A, D, fig, id, sig: `${B}-${C}`,
    text: `במשולש [[${name}]] נתון: [[∢${b} = ${deg(B)}]] ו-[[∢${c} = ${deg(C)}]], והקטע ${seg} חוצה את [[${names.all}]]`,
    figLabel: `משולש ${name}, ${v}${f} חוצה את הזווית ${v}. זווית ${b} היא ${B} מעלות וזווית ${c} היא ${C} מעלות`,
    parts: [['all', A], ['half', h], ['foot', D]].map(([k, answer]) => ({ k, id: id[k], name: names[k], answer, unit: '°', msg: say[k] })),
    two: {
      ask: `האם ${seg} הוא גם הגובה לצלע ${side}?`, opts: [{ key: 'yes', text: 'כן' }, { key: 'no', text: 'לא' }], right: yes ? 'yes' : 'no',
      why: yes ? `[[${names.foot} = 90°]], וגם [[∢${b} = ∢${c}]], לכן המשולש שווה שוקיים` : `[[${names.foot} = ${deg(D)}]], ולא [[90°]], כי המשולש לא שווה שוקיים`,
      wrong: yes ? `גובה יוצר זווית של [[90°]], וזה בדיוק הגודל של [[${names.foot}]]` : `גובה יוצר זווית של [[90°]], אבל [[${names.foot} = ${deg(D)}]]`,
    },
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, ['iso', 'sc']), makeCard, 'ba');
