/* qtype qd-3-2-b "חלון בצורת מעוין": a rhombus window, the price of a square metre of glass → the area in cm², in m², the price. Pure.
   How many square centimetres a square metre has is not written before a wrong answer: that is the point of step 2. */
import { deckOf } from '../../equations-advanced/more-kit.js';
import { ctx, frame } from '../../../components/geo/ctx.js';
import { honestyIssues } from '../../../components/geo/geo-core.js';
import { rhomb, checkNums } from './qd-kit.js';
import { CM, NB, near, mistake, turns, withDiags } from './story-kit.js';

export const TEXT = {
  title: 'חלון בצורת מעוין', label1: '1. השטח', label2: '2. במטר רבוע', label3: '3. המחיר',
  lesson: 'במטר אחד יש [[100]] סנטימטרים, אבל במטר רבוע אחד יש [[100 * 100 = 10000]] סנטימטרים רבועים',
};
export const MAX = 200, PRICES = [150, 200, 250, 300, 400];
/** the window always lies: p = the long diagonal, across */
export const figOf = (p, q) => { const f = rhomb({ p: q / 2, q: p / 2 }, { diag: ['AC', 'BD'], marks: 'none' }); return { ...f, hide: ['A', 'B', 'C', 'D'] }; };
const m2 = (S) => S / 10000;
/** long, short, price: "80,60,200" */
export const WINDOWS = [];
for (let p = 40; p <= 160; p += 10) for (let q = 30; q < p; q += 10) {
  const S = (p * q) / 2;
  if (S % 100 || p / q < 1.15 || p / q > 2.7 || honestyIssues(figOf(p, q), { allow: figOf(p, q).allow }).length) continue;
  for (const c of PRICES) if ((S * c) % 10000 === 0) WINDOWS.push(`${p},${q},${c}`);
}
// the long number over its bar, the short one under it, beside its own: never both under the long bar
const LONG = [[0.55, 0.8, 'over'], [0.6, 0.76, 'over'], [0.62, 0.72, 'over'], [0.55, 0.8], [0.58, 0.76], [0.6, 0.72], [0.62, 0.86]], SHORT = [[0.5, 0.9], [0.52, 0.82], [0.55, 0.78], [0.5, 0.75], [0.1, 0.5], [0.2, 0.48]];
const UNDER = new Map();
export const drawing = (p, q) => {
  if (!UNDER.has(`${p},${q}`)) UNDER.set(`${p},${q}`, ctx(frame(['A', 'B', 'C', 'D'])));
  const under = UNDER.get(`${p},${q}`);
  return { under, ...withDiags(`w${p},${q}`, figOf(p, q), under, [[['D', 'B'], p, LONG], [['A', 'C'], q, SHORT]], MAX) };
};

export function makeCard(r, kind, key) {
  const [p, q, c] = kind.split(',').map(Number), S = (p * q) / 2, S2 = m2(S), cost = (S * c) / 10000, said = r() < 0.5 ? [p, q] : [q, p];
  const it = { key, kind, p, q, c, S, S2, cost, ...drawing(p, q), sig: `${p},${q}` };
  it.text = `חלון זכוכית בצורת מעוין, והאלכסונים שלו [[${said[0]}]]${NB}${CM} ו-[[${said[1]}]]${NB}${CM}. מטר רבוע של זכוכית עולה [[${c}]]${NB}שקלים. כמה עולה הזכוכית לחלון?`;
  it.figLabel = `חלון בצורת מעוין, האלכסונים ${p} ו-${q} סנטימטר`;
  it.check1 = checkNums(it, 1, { answers: [S], names: [{ t: 'שטח', m: true }], msg: (i, v) => {
    if (v <= 0) return 'שטח גדול מ-[[0]]';
    return mistake(v, [[p * q, 'זו מכפלת האלכסונים. השטח הוא חצי ממנה'], [S / 2, 'זה השטח של חצי חלון'], [p + q, 'חיברתם את האלכסונים. לשטח צריך לכפול אותם'], [(p + q) / 2, 'חיברתם את האלכסונים. לשטח צריך לכפול אותם'],
      [S2, 'כאן התשובה בסנטימטר רבוע, כי האלכסונים נתונים בסנטימטרים']], 'שטח המעוין הוא מכפלת האלכסונים חלקי\u00a0[[2]]');
  } });
  it.check2 = checkNums(it, 2, { answers: [S2], names: [{ t: 'שטח', m: true }], msg: (i, v) => {
    if (v <= 0) return 'שטח גדול מ-[[0]]';
    if (v > S - 0.006) return 'מטר רבוע גדול מסנטימטר רבוע, ולכן צריך פחות מטרים רבועים: המספר קטן יותר';
    return mistake(v, [[S / 100, 'מטר אחד הוא [[100]] סנטימטר. מטר רבוע הוא [[100]] שורות, ובכל שורה [[100]] ריבועים של סנטימטר']],
      'במטר רבוע אחד יש [[100 * 100]] סנטימטרים רבועים. מחלקים את השטח במספר הזה');
  } });
  it.check3 = checkNums(it, 3, { answers: [cost], names: [{ t: 'מחיר', m: true }], msg: (i, v) => {
    if (v <= 0) return 'מחיר גדול מ-[[0]]';
    if (near(v, c / S2)) return 'המחיר הוא לכל מטר רבוע: כופלים בשטח';
    return mistake(v, [[S * c, 'כפלתם בשטח בסנטימטר רבוע. המחיר נתון למטר רבוע'], [c, 'זה המחיר של מטר רבוע אחד. כמה מטרים רבועים יש בחלון?']],
      `השטח הוא [[${S2}]] מטר רבוע, וכל מטר רבוע עולה [[${c}]]${NB}שקלים`);
  } });
  it.solved = [[`${p} * ${q} : 2 = ${S}`], [`${S} : 10000 = ${S2}`], [`${S2} * ${c} = ${cost}`]];
  return it;
}
export function makeDeck(r = Math.random) {
  return deckOf(r, turns(r, WINDOWS, '80,60,200', (k) => k.slice(0, k.lastIndexOf(','))), makeCard, 'rw');
}
