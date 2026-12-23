/* qtype qd-4-1-e "ריצוף של מקביליות": nine equal parallelograms, one angle written in a corner tile, one meeting point marked. The other size of
   angle is typed; then all the angles of an asked size around the point are tapped (any number can be marked). Pure, no React. */
import { pick } from '../../equations-advanced/more-kit.js';
import { layout } from '../../../components/geo/geo-core.js';
import { checkNums, deck } from './qd-kit.js';
import { near } from './measures.js';
import { withSectors } from './t1-kit.js';

export const TEXT = {
  title: 'ריצוף של מקביליות', label1: '1. הזווית השנייה', label2: '2. סביב הנקודה', row: 'הזווית השנייה',
  hint: 'לחצו על הזוויות הצבועות שמתאימות, ואחר כך על "בדיקה"', empty: 'קודם לחצו על זווית אחת לפחות סביב הנקודה',
  lesson: 'סביב כל נקודת מפגש בריצוף נפגשות ארבע זוויות: שתי זוויות שוות זו מול זו, ושתי הזוויות שמשלימות אותן ל-[[180°]]',
};
export const H = 256, PAD = 12;
/** the sharp angle of the tile: not under 70, so that a finger has room in every angle around the point */
export const SHARP = [70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80];
const R = Math.PI / 180;
const p = (i, j) => `_g${i}${j}`;
/** tiles [i, j]: 0-2 across, 0-2 up. lean 1 = to the right. point = the marked meeting point (1 or 2, 1 or 2). mark = { tile, corner } of the written
    angle: corner 0 = bottom left, 1 = bottom right, 2 = top right, 3 = top left. The sectors around the point: q0 = up right … counter-clockwise */
export function figOf(sharp, lean, long, point, mark) {
  const a = long ? 1.1 : 1, b = long ? 1 : 1.1, d = [lean * b * Math.cos(sharp * R), b * Math.sin(sharp * R)], points = {};
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) points[p(i, j)] = [i * a + j * d[0], j * d[1]];
  const [i, j] = mark.tile, c = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], k = mark.corner, [x, y] = point, V = p(x, y);
  const fig = {
    points, hide: Object.keys(points).filter((n) => n !== V),
    segs: [0, 1, 2, 3].flatMap((n) => [{ a: p(0, n), b: p(3, n), kind: 'main' }, { a: p(n, 0), b: p(n, 3), kind: 'main' }]),
    regions: [{ id: 'body', pts: [p(0, 0), p(3, 0), p(3, 3), p(0, 3)] }], sides: [],
    angles: [{ id: 'given', v: c[k], a: c[(k + 1) % 4], b: c[(k + 3) % 4], value: `${mark.value}°` }],
  };
  const s = layout(fig, { H, pad: PAD }).s, E = p(x + 1, y), N = p(x, y + 1), W = p(x - 1, y), S = p(x, y - 1);
  return { ...withSectors(fig, [['q0', [E, V, N]], ['q1', [N, V, W]], ['q2', [W, V, S]], ['q3', [S, V, E]]], 0.995 * Math.sin(sharp * R) * s, H, PAD), at: V };
}
/** the angle in the corner k of a tile */
export const sizeAt = (sharp, lean, k) => ((k % 2 === 0) === (lean > 0) ? sharp : 180 - sharp);
const IDS = ['q0', 'q1', 'q2', 'q3'], WHERE = ['למעלה מימין', 'למעלה משמאל', 'למטה משמאל', 'למטה מימין'];
/** the written angle is sharp (s) or wide (w); asked: the written size (=) or the other one (x) */
export const KINDS = ['s=', 'sx', 'w=', 'wx'];
export function makeCard(r, kind, key) {
  const his = kind === 'his', sharp = his ? 70 : pick(r, SHARP), lean = his || r() < 0.5 ? 1 : -1, long = r() < 0.5, point = [pick(r, [1, 2]), pick(r, [1, 2])];
  const wide = !his && kind[0] === 'w', given = wide ? 180 - sharp : sharp, second = 180 - given, asked = !his && kind[1] === '=' ? given : second;
  // a corner tile that does not touch the point, so its angle is not one of the four
  const tiles = [[0, 0], [2, 0], [2, 2], [0, 2]].filter(([i, j]) => !([i, i + 1].includes(point[0]) && [j, j + 1].includes(point[1])));
  const mark = { tile: pick(r, tiles), corner: pick(r, [0, 1, 2, 3].filter((k) => sizeAt(sharp, lean, k) === given)), value: given };
  const fig = figOf(sharp, lean, long, point, mark), size = Object.fromEntries(IDS.map((id, k) => [id, sizeAt(sharp, lean, k)]));
  const right = IDS.filter((id) => size[id] === asked), big = asked > 90;
  const c = {
    key, kind, sharp, lean, long, point, mark, given, second, asked, fig, size, right, h: H, pad: PAD,
    text: `כל המקביליות בריצוף זהות. זווית של [[${given}°]] כתובה באחת מהן, ונקודת מפגש אחת מסומנת. אילו זוויות נפגשות בה?`,
    intro: `במקבילית כזאת יש זוויות של [[${given}°]] וזוויות בגודל אחר. מה הגודל האחר?`,
    figLabel: `ריצוף של תשע מקביליות זהות. באחת מהן כתובה זווית של ${given} מעלות, ונקודת מפגש אחת מסומנת`,
    sig: `${given}${asked}${lean}${long}${point}${mark.tile}${mark.corner}`,
  };
  // step 1: the point has a ring; the angles in it get their colour when they can be tapped
  c.ring = { body: 'qdp-body', ...Object.fromEntries(IDS.map((id) => [id, 'qdp-ring'])) };
  c.check1 = checkNums(c, 1, {
    answers: [second], names: ['זווית השנייה'],
    msg: (i, v) => {
      if (near(v, given)) return 'זו הזווית שכתובה בציור. מחפשים את הזווית שסמוכה לה במקבילית';
      if (near(v, 360 - given)) return '[[360°]] הוא הסכום של ארבע הזוויות. שתי זוויות סמוכות משלימות ל-[[180°]]';
      if (near(v, 360 - 2 * given)) return 'זה הסכום של שתי הזוויות מהגודל האחר. מחפשים זווית אחת';
      if (given < 90 && near(v, 90 - given)) return 'זוויות סמוכות במקבילית משלימות ל-[[180°]], לא ל-[[90°]]';
      return 'זוויות סמוכות במקבילית משלימות ל-[[180°]]';
    },
  });
  c.done1 = `[[180° - ${given}° = ${second}°]]`;
  c.tap = {
    label: TEXT.label2, ask: `לחצו על כל הזוויות של [[${asked}°]] סביב הנקודה המסומנת`, fig, h: H, pad: PAD, figLabel: c.figLabel, need: 0,
    targets: IDS.map((id, k) => ({ id, name: WHERE[k] })), states: { body: 'qdp-body', ...Object.fromEntries(IDS.map((id) => [id, 'qdp-tap'])) }, answer: right, hint: TEXT.hint, empty: TEXT.empty,
    check: (ids) => {
      const good = ids.filter((x) => right.includes(x)).length, bad = ids.length - good;
      if (!bad) return good === right.length ? { ok: true } : { ok: false, msg: 'סימנתם רק זווית אחת כזאת, ויש עוד אחת סביב הנקודה' };
      if (good) return { ok: false, msg: 'לא כל הזוויות שסימנתם שוות: יש ביניהן גם חדות וגם קהות' };
      const kindOf = big ? ['קטנה', 'קטנות', 'גדולה'] : ['גדולה', 'גדולות', 'קטנה'];
      return { ok: false, msg: `${bad === 1 ? `הזווית שסימנתם ${kindOf[0]}` : `הזוויות שסימנתם ${kindOf[1]}`} מ-[[90°]], ו-[[${asked}°]] ${kindOf[2]} מ-[[90°]]` };
    },
    solved: `זוויות שוות נמצאות זו מול זו. סביב הנקודה: [[2 · ${given} + 2 · ${second}]] הם [[360°]]`,
  };
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: KINDS, make: makeCard, prefix: 'tp' });
