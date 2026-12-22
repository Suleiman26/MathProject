/* qtype qd-5-5-c "שלושה משולשים שווי-צלעות": a trapezoid with 60° at the long base, cut by AM and DM into three equilateral triangles.
   By turns the given length is a side of a triangle, the long base or the perimeter → one side of the triangles, then the whole. */
import { pick, ri } from '../../equations-advanced/more-kit.js';
import { trap, withSides, withAngles, veil, checkNums, deck, sideId, fitH, issues } from './qd-kit.js';
import { CM, cm, near } from './measures.js';

export const TEXT = {
  title: 'שלושה משולשים שווי-צלעות', label1: '1. צלע של משולש', label2: '2. הטרפז כולו',
  lesson: 'הבסיס הארוך בנוי משתי צלעות של משולשים, וההיקף של הטרפז מחמש',
};
export const H = 168;      // low: with the keypad open the drawing, the box and the message share the screen
const NAME = { AB: 'השוק [[AB]]', CD: 'השוק [[CD]]', AD: 'הבסיס הקצר [[AD]]', BM: 'הקטע [[BM]]', MC: 'הקטע [[MC]]' };
/** exact for every size: only the numbers written on it change. base = the length of the whole long base, on a line of its own under it */
export function figOf(sides, base) {
  const f = trap({ top: 1, bottom: 2, leg: 1 }, { marks: 'none' });
  const g = { ...f, points: { ...f.points, M: [1, 0] }, allow: ['AB=CD', 'AB=DA', 'CD=DA'],
    segs: [{ a: 'A', b: 'M', kind: 'helper' }, { a: 'D', b: 'M', kind: 'helper' }, { a: 'B', b: 'M', kind: 'main' }, { a: 'M', b: 'C', kind: 'main' }] };
  if (base) { Object.assign(g.points, { _S: [0, -0.24], _T: [2, -0.24] }); g.hide = [...g.hide, '_S', '_T']; g.segs.push({ a: '_S', b: '_T', kind: 'helper' }); sides = { ...sides, _S_T: base }; }
  return withSides(withAngles(g, { B: 60, C: 60 }), sides);
}
export const KINDS = ['LB', 'LP', 'BP', 'PB'], WEIGHTS = { LB: 2, LP: 2, BP: 3, PB: 3 };
export function makeCard(r, kind, key) {
  const his = kind === 'his', k = his ? 'LB' : kind, s = his ? 6 : ri(r, 3, 20), leg = k[0] === 'L';
  const given = leg ? (his ? 'AB' : pick(r, ['AB', 'CD', 'AD'])) : null;
  const ask = leg ? (his ? 'BM' : pick(r, ['BM', 'MC'])) : pick(r, ['AB', 'CD', 'AD']), end = k[1];
  const c = { key, kind: k, s, given, ask, end, sig: `${k}${given || ''}${ask}${s}` };
  c.fig = figOf({ ...(given ? { [given]: s } : {}), [ask]: s }, k.includes('B') && 2 * s);
  c.h = fitH(c.fig, H);
  const know = leg ? `${NAME[given]} ${given === 'AD' ? 'הוא' : 'היא'} ${cm(s)}` : k[0] === 'B' ? `הבסיס הארוך [[BC]] הוא ${cm(2 * s)}` : `ההיקף של הטרפז הוא ${cm(5 * s)}`;
  c.text = `[[AM]] ו-[[DM]] מחלקים את הטרפז [[ABCD]] לשלושה משולשים שווי-צלעות. ${know}. ${end === 'B' ? 'מה האורך של הבסיס הארוך?' : 'מה ההיקף של הטרפז?'}`;
  c.figLabel = 'טרפז ABCD. הנקודה M באמצע הבסיס הארוך BC, והקטעים AM ו-DM יוצרים שלושה משולשים. הזוויות B ו-C הן 60 מעלות';
  // the whole base: given from the start, or the question of step 2 (its line comes with it)
  const late = end === 'B', bar = '|_S_T';
  c.veil = (n) => veil(n === 0 ? { ask: [`|${ask}`], hide: late ? [bar] : [] } : { found: [`|${ask}`, ...(late && n === 2 ? [bar] : [])], ask: late && n === 1 ? [bar] : [] });
  c.states = (n) => (late ? (n ? {} : { [sideId('_S_T')]: 'later' }) : n === 1 ? Object.fromEntries(['AB', 'BC', 'CD', 'AD'].map((x) => [sideId(x), 'focus'])) : {});
  c.check1 = checkNums(c, 1, {
    answers: [s], names: ['צלע'],
    msg: (i, v) => {
      if (leg) return 'גם הקטע הזה הוא צלע של משולש שווה-צלעות';
      if (k[0] === 'B') {
        if (near(v, 2 * s)) return 'זה כל הבסיס הארוך, והוא בנוי משתי צלעות של משולשים';
        if (near(v, (2 * s) / 3)) return 'על הבסיס הארוך יש צלעות של שני משולשים, לא של שלושה';
        return 'הנקודה [[M]] מחלקת את הבסיס הארוך לשתי צלעות של משולשים';
      }
      if (near(v, (5 * s) / 4)) return 'הבסיס הארוך בנוי משתי צלעות של משולשים, לא מאחת';
      if (near(v, (5 * s) / 7)) return '[[AM]] ו-[[DM]] נמצאים בתוך הטרפז, ולא בהיקף שלו';
      if (near(v, (5 * s) / 3)) return 'מסביב לטרפז יש יותר משלוש צלעות של משולשים';
      if (near(v, (5 * s) / 9)) return 'ההיקף של הטרפז הוא לא סכום ההיקפים של המשולשים';
      return 'ספרו כמה צלעות של משולשים יש מסביב לטרפז';
    },
  });
  const base = (v) => {
    if (near(v, 3 * s)) return 'על הבסיס הארוך יש צלעות של שני משולשים, לא של שלושה';
    if (near(v, s)) return 'זו צלע אחת של משולש, והבסיס הארוך ארוך ממנה';
    return 'הבסיס הארוך [[BC]] בנוי משני הקטעים [[BM]] ו-[[MC]]';
  };
  const around = (v) => {
    if (near(v, 9 * s)) return 'זה סכום ההיקפים של שלושת המשולשים. [[AM]] ו-[[DM]] לא שייכים להיקף הטרפז';
    if (near(v, 7 * s)) return '[[AM]] ו-[[DM]] נמצאים בתוך הטרפז, ולא בהיקף שלו';
    if (near(v, 4 * s)) return 'הבסיס הארוך בנוי משתי צלעות של משולשים, לא מאחת';
    if (near(v, 3 * s)) return 'זה ההיקף של משולש אחד';
    return 'בהיקף יש שני בסיסים ושתי שוקיים';
  };
  c.ans2 = end === 'B' ? 2 * s : 5 * s;
  c.check2 = checkNums(c, 2, { answers: [c.ans2], names: [end === 'B' ? { t: 'בסיס הארוך', m: true } : { t: 'היקף', m: true }], msg: (i, v) => (end === 'B' ? base(v) : around(v)) });
  c.done1 = leg ? `[[${ask} = ${given} = ${s}]]\u00a0${CM}` : k[0] === 'B' ? `[[${2 * s} : 2 = ${s}]], וזו צלע של משולש` : `[[${5 * s} : 5 = ${s}]], וזו צלע של משולש`;
  c.done2 = end === 'B' ? `[[${s} + ${s} = ${2 * s}]], והבסיס הארוך הוא ${cm(2 * s)}` : `[[5 · ${s} = ${5 * s}]], וההיקף הוא ${cm(5 * s)}`;
  return c;
}
export const clean = (c) => issues(c.fig, c.h);
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: KINDS, weights: KINDS.map((k) => WEIGHTS[k]), make: makeCard, prefix: 'te' });
