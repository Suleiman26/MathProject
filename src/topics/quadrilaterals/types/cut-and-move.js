/* qtype qd-4-2-d "חותכים ומעבירים": a parallelogram on dot paper; the triangle is cut off along the height and moved to the other side →
   the length and the width of the rectangle, then the area of the parallelogram. Pure. Screen: ./CutAndMove.jsx.
   lean 1: the top side stands further right, the triangle goes from left to right; -1: the mirror image. */
import { pick } from '../../equations-advanced/more-kit.js';
import { checkNums, deck, veil } from './qd-kit.js';
import { cm, CM2 } from './measures.js';
import { mistake } from './story-kit.js';
import { lowH } from './pieces-kit.js';

export const TEXT = {
  title: 'חותכים ומעבירים', cut: 'לחתוך לאורך הגובה', move: 'להזיז את המשולש', label2: '1. צלעות המלבן', label3: '2. שטח המקבילית',
  say0: 'הקו המקווקו הוא הגובה. חותכים לאורכו',
  say1: 'גררו את המשולש לצד השני, כך שיתקבל מלבן',
  say2: 'עוד לא התקבל מלבן. גררו את המשולש אל המסגרת המקווקוות',
  lesson: 'המשולש רק עבר צד, והשטח לא השתנה. לכן שטח מקבילית הוא בסיס כפול הגובה לאותו בסיס',
};
export const PAD = [30, 26];
/** b = base, h = height, l = how far it leans (dots). Left out: a slanted side less than 8% from the base (it would look equal),
    and base 6, height 3: there the area equals the perimeter of the rectangle, and a wrong method would give the right number. */
export const LIST = [];
for (let b = 5; b <= 8; b++) for (let h = 3; h <= 5; h++) for (let l = 1; l <= 3; l++) { const s = Math.hypot(l, h); if (h < b && b * h !== 2 * (b + h) && Math.abs(s - b) / Math.max(s, b) >= 0.08) LIST.push({ b, h, l }); }
const LOW = LIST.filter((x) => x.h === 3), HIGH = LIST.filter((x) => x.h > 3);
/** everything from the numbers: the parallelogram, the two parts after the cut, the place of the triangle, the rectangle */
export function parts({ b, h, l }, lean) {
  const f = (pts) => (lean > 0 ? pts : pts.map(([x, y]) => [b - x, y]));
  return {
    whole: f([[0, 0], [b, 0], [b + l, h], [l, h]]), rest: f([[l, 0], [b, 0], [b + l, h], [l, h]]), tri: f([[0, 0], [l, 0], [l, h]]),
    slot: f([[b, 0], [b + l, 0], [b + l, h]]), rect: f([[l, 0], [b + l, 0], [b + l, h], [l, h]]),
  };
}
const named = (pts, names) => Object.fromEntries(pts.map((p, i) => [names[i], p]));
/** one frame and one pad for both drawings: nothing is rescaled when the triangle is cut or moved */
export function figs(x, lean) {
  const p = parts(x, lean), xs = p.whole.map((q) => q[0]), base = { frame: [[Math.min(...xs), 0], [Math.max(...xs), x.h]], grid: true, sides: [], angles: [], segs: [] };
  const W = named(p.whole, ['_P', '_Q', '_R', '_S']), [H, E] = p.rect;
  return {
    whole: {
      ...base, points: { ...W, _H: H }, hide: [...Object.keys(W), '_H'], polys: [{ id: 'q', pts: Object.keys(W) }], segs: [{ a: '_S', b: '_H', kind: 'ext' }],
      angles: [{ v: '_H', a: '_S', b: '_Q', right: true, id: 'a:h' }],
    },
    rest: {
      ...base, points: { _H: H, _Q: W._Q, _R: W._R, _S: W._S, _E: E }, hide: ['_H', '_Q', '_R', '_S', '_E'], polys: [{ id: 'q', pts: ['_H', '_Q', '_R', '_S'] }],
      sides: [{ a: '_H', b: '_E', value: String(x.b) }, { a: '_E', b: '_R', value: String(x.h) }],
    },
  };
}
export function makeCard(r, kind, key) {
  const his = kind === 'his', lean = his || kind[0] === 'R' ? 1 : -1, x = his ? { b: 7, h: 4, l: 2 } : pick(r, kind[1] === '3' ? LOW : HIGH);
  const { b, h, l } = x, S = b * h, slant = Math.hypot(l, h), fig = figs(x, lean);
  const c = { key, kind, ...x, lean, S, ...parts(x, lean), figs: fig, H: lowH(fig.rest, PAD, 200), sig: `${b},${h},${l},${lean}` };
  c.text = `המרחק בין שתי נקודות סמוכות בשורה או בטור הוא ${cm(1)}. מה השטח של המקבילית?`;
  c.label = 'מקבילית על נייר נקודות, ובה קו גובה מקווקו';
  c.veil = (on) => veil({ [on ? 'found' : 'hide']: ['|_H_E', '|_E_R'] });
  const gaps = 'סופרים את הרווחים בין הנקודות, לא את הנקודות', swap = 'האורך הוא הצלע הארוכה של המלבן, והרוחב הוא הצלע הקצרה';
  c.check2 = checkNums(c, 2, {
    answers: [b, h], names: [{ t: 'אורך', m: true }, { t: 'רוחב', m: true }],
    msg: (i, v) => (i === 0
      ? mistake(v, [[b + l, 'המשולש רק עבר צד: האורך לא גדל'], [b - l, 'גם המשולש שהזזתם הוא חלק מהמלבן'], [b + 1, gaps], [h, swap]], 'ספרו לאורך הצלע התחתונה של המלבן כמה רווחים יש בין הנקודות')
      : mistake(v, [[h + 1, gaps], [b, swap]], 'ספרו לאורך הגובה כמה רווחים יש בין הנקודות')),
  });
  c.check3 = checkNums(c, 3, {
    answers: [S], names: [{ t: 'שטח', m: true }],
    msg: (i, v) => mistake(v, [
      [b * slant, 'הצלע הנטויה אינה צלע של המלבן'], [S / 2, 'זה חצי מהשטח של המלבן. המקבילית והמלבן בנויים מאותם שני חלקים'], [2 * (b + h), 'זה ההיקף של המלבן. מחפשים שטח'],
      [b + h, 'חיברתם את האורך והרוחב. בשטח של מלבן כופלים אותם'], [(b + l) * h, 'המשולש רק עבר צד: אורך המלבן לא גדל'], [(b - l) * h, 'גם המשולש שהזזתם הוא חלק מהשטח'],
    ], 'המקבילית והמלבן בנויים מאותם שני חלקים, ולכן השטח שלהם שווה'),
  });
  c.done2 = `אורך המלבן הוא ${cm(b)}, והרוחב ${cm(h)}`;
  c.done3 = `[[${b} · ${h} = ${S}]], והשטח של המקבילית הוא [[${S}]]\u00a0${CM2}`;
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['R3', 'L3', 'R4', 'L4'], weights: [1, 1, 2, 2], make: makeCard, prefix: 'cm' });
