/* qtype py-1-1-f "הסולם והחלון": a ladder (the hypotenuse) on a wall. Kind 'foot': the window's height is given, the student types how
   far the ladder's feet stand from the wall, and the ladder goes there. Kind 'height': the feet are given, how high does it reach?
   Pure, no React. Test: node --test src/topics/pythagoras/types/ladder-window.test.mjs */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes, same, th } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { ctx, wall, ladder, fit } from '../../../components/geo/ctx.js';

export const TEXT = {
  title: 'הסולם והחלון', label: { foot: 'כמה רחוק מהקיר?', height: 'לאיזה גובה?' }, row: { foot: 'המרחק', height: 'הגובה' },
  lesson: 'הסולם הוא היתר, והקיר והקרקע הם הניצבים. ניצב מוצאים בחיסור: ריבוע היתר פחות ריבוע הניצב הידוע, ואז מוציאים שורש',
};
/** [foot, height, ladder] in metres; the foot is always the short side (a ladder stands steep) */
export const TRIPLES = [[1.5, 2, 2.5], [3, 4, 5], [2.5, 6, 6.5], [4.5, 6, 7.5], [4, 7.5, 8.5], [6, 8, 10], [7.5, 10, 12.5], [3.5, 12, 12.5], [5, 12, 13], [9, 12, 15]];
export const KINDS = ['foot', 'height'];
const D2 = (n) => Math.round(n * 100) / 100;
/* the stage (288 × 240) is fixed for all: the ladder is always 172px long, the wall stands 104px from its edge, so the ladder can lie
   down to the floor without leaving the view, and a ladder that moves never rescales the drawing */
export const PAD = [12, 28];
const LONG = 172, WALL_AT = 92, HIGH = 184;

/** the drawing: a ladder of length L with its feet at x; h = the height of the window (null: no window).
    foot / side = what is written on the ground and on the wall. W = the top of the ladder on the wall, H = the window's sill */
export function ladderFig({ x, L, h, flip, foot, side, len }) {
  const k = flip ? -1 : 1, y = Math.sqrt(Math.max(0, L * L - x * x)), win = h != null, free = win && Math.abs(y - h) > 1e-9;
  const top = free ? 'H' : 'W', up = free ? Math.max(y, h) : y;
  const points = { W: [0, y], B: [k * x, 0], C: [0, 0], ...(free ? { H: [0, h] } : {}) };
  return {
    points, hide: Object.keys(points),
    frame: [[(-k * WALL_AT * L) / LONG, 0], [k * L, (HIGH * L) / LONG]],
    polys: free ? [] : [{ id: 't', pts: ['W', 'C', 'B'] }],
    segs: free ? [{ a: 'C', b: up === h ? 'H' : 'W', kind: 'main', id: 'wall' }, { a: 'C', b: 'B', kind: 'main' }, { a: 'W', b: 'B', kind: 'main' }] : [],
    angles: [{ v: 'C', a: top, b: 'B', right: true }],
    sides: [{ a: 'C', b: 'B', ...foot }, { a: 'C', b: top, ...side }, { a: 'W', b: 'B', ...len }],
  };
}
/** the wall and the ladder of a drawing; the ground runs on to the end of the frame */
export const scene = (fig, h) => ctx(wall(['C', fig.points.H ? 'H' : 'W'], { window: h != null, floor: { from: 'B' } }), ladder(['B', 'W']));

export function makeCard(r, kind, key) {
  const [w, h, L] = pick(r, TRIPLES), flip = r() < 0.5, isFoot = kind === 'foot';
  const answer = isFoot ? w : h, given = isFoot ? h : w;
  const fig = ladderFig({ x: w, L, h: isFoot ? h : null, flip, foot: { value: String(w) }, side: { value: String(h) }, len: { value: String(L) } });
  const under = scene(fig, isFoot ? h : null), free = isFoot ? null : fit({ ...fig, frame: undefined }, under, { max: 240 });
  return {
    key, kind, w, h, L, flip, answer, given, under,
    // the ladder without a window never moves: no fixed frame, drawn as large as the stage allows, in the middle
    ...(isFoot ? { fig, pad: PAD, stage: 240, ok: true } : { fig: free.fig, pad: undefined, stage: free.h, ok: free.ok }), asked: isFoot ? 's:BC' : 's:CW', sig: `${kind}${L}-${w}`,
    text: isFoot
      ? `סולם באורך [[${L}]] מטר צריך להגיע בדיוק לחלון שבגובה [[${h}]] מטר. באיזה מרחק מהקיר מעמידים את רגלי הסולם?`
      : `סולם באורך [[${L}]] מטר נשען על קיר, ורגלי הסולם במרחק [[${w}]] מטר מהקיר. לאיזה גובה על הקיר מגיע הסולם?`,
    figLabel: isFoot ? `סולם באורך ${L} נשען על קיר, חלון בגובה ${h}, המרחק מהקיר לא ידוע` : `סולם באורך ${L} נשען על קיר, המרחק מהקיר ${w}, הגובה לא ידוע`,
    solved: [`${L}^2 - ${given}^2 = ${D2(answer * answer)}`, `√${D2(answer * answer)} = ${answer}`],
    end: isFoot ? `הסולם עומד במרחק [[${w}]] מטר מהקיר ומגיע בדיוק לחלון` : `הסולם מגיע לגובה [[${h}]] מטר`,
  };
}
const about = (v) => (same(v, D2(v)) ? `[[${th(v)}]] מטר` : `[[${th(v)}]] מטר בערך`);

/** the ladder can stand at the typed distance (then the drawing shows it there) */
export const canStand = (it, x) => it.kind === 'foot' && x > 0 && x < it.L && !same(x, it.w);
/** the message for a wrong number: true for the number itself, never the answer */
export function wrongMsg(it, v) {
  const { L, h, w, kind, answer } = it, foot = kind === 'foot';
  if (v <= 0) return foot ? 'המרחק מהקיר גדול מ-[[0]]' : 'הגובה גדול מ-[[0]]';
  if (same(v, answer * answer)) return foot ? 'זה ריבוע המרחק. צריך עוד להוציא שורש' : 'זה ריבוע הגובה. צריך עוד להוציא שורש';
  if (same(v, it.given)) return foot ? 'זה הגובה של החלון. מחפשים את המרחק מהקיר' : 'זה המרחק מהקיר. מחפשים את הגובה';
  if (same(v, L - it.given)) return 'זה ההפרש בין האורכים. במשפט פיתגורס מחסרים את הריבועים שלהם';
  if (foot) {
    if (v >= L) return 'הסולם קצר מדי למרחק הזה: הוא לא מגיע לקיר';
    const y = Math.sqrt(L * L - v * v);
    if (same(D2(y), h)) return y > h ? 'כמעט: הסולם מגיע מעט מעל החלון' : 'כמעט: הסולם מגיע מעט מתחת לחלון';
    return `הסולם הגיע לגובה ${about(y)}. החלון בגובה [[${h}]] מטר`;     // the ladder stands there in the drawing, with the typed distance
  }
  if (v >= L) return `הסולם נשען באלכסון, ולכן הוא מגיע לגובה קטן מהאורך שלו, [[${L}]] מטר`;
  const need = Math.sqrt(v * v + w * w);
  if (same(D2(need), L)) return 'כמעט: בדקו שוב את החישוב';
  return `כדי להגיע לגובה [[${th(v)}]] מטר צריך סולם באורך ${about(need)}, אבל הסולם הזה באורך [[${L}]] מטר`;
}
export const check = (it, vals) => onceCheck(it, it.kind, vals, (x) => checkBoxes([it.answer], x, (i, v) => wrongMsg(it, v), [TEXT.row[it.kind]]));
/** what the drawing shows after a wrong distance: the same ladder, its feet where the student put them */
export function standing(it, x) {
  const fig = ladderFig({ x, L: it.L, h: it.h, flip: it.flip, foot: { value: String(x).length < 7 ? String(x) : th(x) }, side: { value: String(it.h) }, len: { value: String(it.L) } });
  return { fig, under: scene(fig, it.h) };
}
/** the student's own equation (components/eqbox/PythSteps.jsx, fixes board #209): the ladder is the hypotenuse */
export const eqSpec = (it) => ({ kind: 'leg', known: [it.given, it.L], what: it.kind === 'foot' ? 'המרחק של הסולם מהקיר' : 'הגובה שהסולם מגיע אליו' });
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'lw');
