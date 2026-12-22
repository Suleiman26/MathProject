/* qtype qd-2-1-f "שטח או היקף?": six short situations with rectangles, two boxes. Step 2 (added): both sizes in numbers, for one object of the round.
   Every round holds the two cards of one object (a garden: its fence, its grass), so knowing the object decides nothing; and at least two cards
   on which the word "סביב / לאורך / שולי" would send you to the wrong box: a length without such a word, or a surface with one.
   (The circle's twin cir-4-1-f has its own pool.) Pure, no React. Screen: ./AreaOrPerimeter.jsx */
import { deckOf, pick, shuffle, ri } from '../../equations-advanced/more-kit.js';
import { firstThen } from '../../../components/sort/sort-core.js';
import { mistake } from '../../../components/geo/story-core.js';
import { para, withSides, withAngles, checkNums, fitH } from './qd-kit.js';

export const TEXT = {
  title: 'שטח או היקף?', label1: '1. מיון הכרטיסים', label2: '2. ועכשיו במספרים',
  ask: 'מה צריך לחשב בכל כרטיס? כל הצורות הן מלבנים',
  lesson: 'היקף הוא אורך הקו שמסביב, ושטח הוא כל מה שבפנים',
};
export const BOXES = [{ id: 'S', title: 'צריך שטח' }, { id: 'P', title: 'צריך היקף' }];
/** [text, object, why] */
export const POOL = {
  P: [
    ['גדר לגינה', 'garden', 'הגדר עומדת רק על הקו שמסביב לגינה'],
    ['גדר למגרש', 'pitch', 'הגדר עומדת רק על הקו שמסביב למגרש'],
    ['ריצה אחת סביב המגרש', 'pitch', 'רצים לאורך הקו שמסביב למגרש, ולא על כל המגרש'],
    ['קו לבן על גבולות המגרש', 'pitch', 'הקו עובר רק על הגבולות, מסביב למגרש'],
    ['מסגרת לתמונה', 'picture', 'המסגרת עוברת רק מסביב לתמונה'],
    ['מסגרת לחלון', 'window', 'המסגרת עוברת רק מסביב לחלון'],
    ['שרשרת נורות סביב החלון', 'window', 'הנורות תלויות רק לאורך הקו שמסביב לחלון'],
    ['סרט לשולי המפה', 'cloth', 'הסרט תפור רק לאורך השוליים, מסביב למפה'],
    ['קישוט לאורך כל קירות החדר', 'room', 'הקישוט הולך לאורך הקירות, מסביב לחדר'],
    ['פס לד סביב התקרה', 'ceiling', 'הפס עובר רק לאורך הקצה של התקרה'],
    ['חבל שמקיף את הבריכה', 'pool', 'החבל עובר רק לאורך הקו שמסביב לבריכה'],
  ],
  S: [
    ['דשא לגינה', 'garden', 'הדשא מכסה את כל מה שבתוך הגינה'],
    ['דשא למגרש', 'pitch', 'הדשא מכסה את כל מה שבתוך המגרש'],
    ['זכוכית לחלון', 'window', 'הזכוכית ממלאת את כל מה שבתוך המסגרת'],
    ['בד למפה', 'cloth', 'הבד הוא כל המפה, לא רק השוליים שלה'],
    ['צבע לרצפת החדר', 'room', 'הצבע מכסה את כל הרצפה'],
    ['שטיח שמכסה את כל החדר', 'room', 'השטיח מכסה את כל הרצפה'],
    ['צבע לתקרה', 'ceiling', 'הצבע מכסה את כל התקרה'],
    ['יריעה שמכסה את הבריכה', 'pool', 'היריעה מכסה את כל מה שבתוך הבריכה'],
    ['אריחים לרצפת המטבח', 'kitchen', 'האריחים מכסים את כל הרצפה'],
    ['נייר שמכסה את לוח המודעות', 'board', 'הנייר מכסה את כל הלוח'],
    ['אריחים לרחבה שסביב הבריכה', 'deck', 'האריחים מכסים את כל הרחבה, לא רק קו אחד'],
    ['טפט לכל קירות החדר', 'walls', 'הטפט מכסה את כל הקירות'],
  ],
};
export const AROUND = /סביב|לאורך|שולי|גבולות|מקיף|קירות/;
const M = ['מטרים', 'מטר', 'מ"ר'], C = ['ס"מ', 'ס"מ', 'סמ"ר'], tens = (a, b) => Array.from({ length: (b - a) / 10 + 1 }, (_, i) => a + 10 * i);
/** step 2: the object of the round's pair. of = its name, p / s = the length and the surface, u = units, l and w = its sides */
export const OBJ = {
  garden: { of: 'הגינה היא', p: 'הגדר', s: 'הדשא', q: ['גדר', 'דשא'], u: M, l: [7, 8, 9, 10, 11, 12], w: [4, 5, 6, 7, 8] },
  pitch: { of: 'המגרש הוא', p: 'הגדר', s: 'הדשא', q: ['גדר', 'דשא'], u: M, l: tens(30, 60), w: tens(20, 40) },
  window: { of: 'החלון הוא', p: 'המסגרת', s: 'הזכוכית', q: ['מסגרת', 'זכוכית'], u: C, l: tens(80, 120), w: tens(50, 90) },
  cloth: { of: 'המפה היא', p: 'הסרט', s: 'הבד', q: ['סרט', 'בד'], u: C, l: tens(100, 150), w: tens(60, 90) },
  ceiling: { of: 'התקרה היא', p: 'הפס', s: 'הצבע', q: ['מטרים של פס לד', 'מטרים מרובעים של צבע'], u: M, l: [5, 6, 7, 8, 9], w: [3, 4, 5, 6] },
  pool: { of: 'הבריכה היא', p: 'החבל', s: 'היריעה', q: ['חבל', 'יריעה'], u: M, l: [8, 9, 10, 12, 15, 20], w: [4, 5, 6, 7, 8, 10] },
};
const at = (box, x) => ({ text: x[0], obj: x[1], w: x[2], box });
/** the cards the word "around" sends to the wrong box */
export const trapped = (c) => (c.box === 'P') !== AROUND.test(c.text);

export function numbers(r, obj) {
  const o = OBJ[obj];
  for (;;) { const l = pick(r, o.l), w = pick(r, o.w), P = 2 * (l + w), S = l * w; if (l >= 1.2 * w && l <= 2.6 * w && P !== S) return { l, w, P, S }; }
}
export const FIGS = new Map();
export function figOf(l, w) {
  const k = `${l},${w}`, right = { right: true };
  if (!FIGS.has(k)) { const f = withSides(withAngles(para({ A: 90, ab: w, bc: l }, { marks: 'none' }), { A: right, B: right, C: right, D: right }), { BC: l, AB: w }); FIGS.set(k, { ...f, hide: ['A', 'B', 'C', 'D'] }); }
  return FIGS.get(k);
}
function round(key, obj, x, turn, cards) {
  const o = OBJ[obj], it = { key, obj, ...x, turn, cards: cards.map((c, i) => ({ ...c, id: `k${i}` })), sig: `${obj}|${cards.map((c) => c.text).sort().join('|')}` };
  it.fig = figOf(x.l, x.w); it.h0 = fitH(it.fig, 136);
  const rows = turn ? ['S', 'P'] : ['P', 'S'], name = (k) => (k === 'P' ? o.p : o.s), q = (k) => o.q[k === 'P' ? 0 : 1];
  it.rows = rows.map((k) => ({ k, name: name(k), unit: k === 'P' ? o.u[1] : o.u[2] }));
  it.intro = `${o.of} מלבן שאורכו [[${x.l}]]\u00a0${o.u[0]} ורוחבו [[${x.w}]]\u00a0${o.u[0]}. כמה ${q(rows[0])} צריך, וכמה ${q(rows[1])}?`;
  it.figLabel = `מלבן, האורך ${x.l} והרוחב ${x.w}`;
  it.check = checkNums(it, 2, {
    answers: rows.map((k) => x[k]), names: rows.map((k) => name(k).slice(1)),
    msg: (i, v) => {
      if (v <= 0) return 'המספר צריך להיות גדול מ-[[0]]';
      if (rows[i] === 'P') return mistake(v, [[x.S, 'זה השטח של המלבן. כאן צריך רק את הקו שמסביב'], [x.l + x.w, 'זה רק אורך ועוד רוחב, ובמלבן יש שניים מכל אחד']], 'ההיקף הוא סכום ארבע הצלעות של המלבן');
      return mistake(v, [[x.P, 'זה ההיקף של המלבן. כאן צריך לכסות את כל מה שבפנים'], [x.S / 2, 'השטח של מלבן הוא אורך כפול רוחב, בלי לחלק ב-[[2]]'], [x.l + x.w, 'חיברתם אורך ורוחב, ולשטח כופלים אותם']], 'השטח של מלבן הוא אורך כפול רוחב');
    },
  });
  it.done = rows.map((k) => (k === 'P' ? { cap: `${o.p}: היקף`, line: `2·(${x.l} + ${x.w}) = ${x.P}` } : { cap: `${o.s}: שטח`, line: `${x.l} · ${x.w} = ${x.S}` }));
  return it;
}
export function make(r, _kind, key) {
  const objs = Object.keys(OBJ);
  for (;;) {
    const obj = pick(r, objs), k = ri(r, 2, 4), used = new Set([obj]);
    const of = (box, n) => {
      const all = shuffle(r, POOL[box].map((x) => at(box, x))), out = [all.find((c) => c.obj === obj)];
      for (const c of all) if (out.length < n && !used.has(c.obj)) { used.add(c.obj); out.push(c); }
      return out;
    };
    const cards = [...of('P', k), ...of('S', 6 - k)], bad = cards.filter(trapped);
    if (cards.length !== 6 || bad.length < 2 || !bad.some((c) => c.box === 'P')) continue;
    return round(key, obj, numbers(r, obj), r() < 0.5, shuffle(r, cards));
  }
}
/** Sulaiman's own four (fence, grass, along the walls, paint for the floor) and two more; his garden, 7 by 5 */
const own = (box, t) => at(box, POOL[box].find((x) => x[0] === t));
export const FIRST = [round('first', 'garden', { l: 7, w: 5, P: 24, S: 35 }, false, [
  own('P', 'גדר לגינה'), own('S', 'צבע לרצפת החדר'), own('S', 'דשא לגינה'), own('P', 'קישוט לאורך כל קירות החדר'), own('S', 'אריחים לרצפת המטבח'), own('P', 'מסגרת לתמונה'),
])];
export const makeDeck = (r = Math.random) => firstThen(FIRST, deckOf(r, () => null, make, 'ap'));
export const why = (c) => c.w;
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why });
