/* "כמה סיבובים עושה הגלגל?" (qtypes cir-6-1-c), chapter "6. הכל יחד" (plan-circle-2.md + Fable review).
   A wheel's diameter in cm. TURNS (weight 3): the distance in metres is given, how many turns; DIST (2): the turns are
   given, how many metres. Step 1: one turn = the circumference (π ≈ 3.14); step 2: the turns / the metres. Turns 50…1000,
   distance ≤ 1600 m with at most one decimal. TURNS takes N ± max(0.5, 0.25%): the calculator's π and 22/7
   pass too, also with the circumference rounded to one digit (62.9: 499.2 of 500).
   Fixed card (his example): 50 cm, 1570 m. Pure logic, no React. Tests: ./wheel-turns.test.mjs */
import { readRows } from '../../parabola-practice/types/pp-kit.js';
import { bag, deckOf, withFixed, pick, boxes, near, dec } from './circ-kit.js';

export const TEXT = {
  title: 'כמה סיבובים עושה הגלגל?',
  labels: { TURNS: ['1. סיבוב אחד', '2. מספר הסיבובים'], DIST: ['1. סיבוב אחד', '2. המרחק'] },
  rows: { TURNS: ['ההיקף', 'סיבובים'], DIST: ['ההיקף', 'המרחק'] },
  lesson: 'סיבוב אחד של הגלגל הוא היקף אחד',
};
/* every sentence written out: verb and gender per vehicle */
export const WHEEL = {
  BIKE: { ds: [50, 60, 70], of: 'של האופניים', went: 'האופניים נסעו', ask: 'עברו האופניים' },
  SCOOT: { ds: [20, 25], of: 'של הקורקינט', went: 'הקורקינט נסע', ask: 'עבר הקורקינט' },
  CART: { ds: [30, 40], of: 'של העגלה', went: 'העגלה נסעה', ask: 'עברה העגלה' },
  TRACTOR: { ds: [100, 120, 150], of: 'של הטרקטור', went: 'הטרקטור נסע', ask: 'עבר הטרקטור' },
};
const NS = [50, 100, 150, 200, 250, 300, 400, 500, 1000];
const fits = (d, n) => 314 * d * n <= 1600 * 1e4 && (314 * d * n) % 1000 === 0;
export const pairs = (veh) => WHEEL[veh].ds.flatMap((d) => NS.filter((n) => fits(d, n)).map((n) => [d, n]));

/** d = the diameter (cm), n = the turns, c = the metres' number before π (d·n/100), dist = the metres with 3.14 */
export const card = (key, veh, kind, d, n) => ({ key, veh, kind, d, n, c: (d * n) / 100, dist: (314 * d * n) / 1e4, sig: `${veh}${kind}${d}|${n}` });
export const FIXED = [(key) => card(key, 'BIKE', 'TURNS', 50, 1000)];
export function makeDeck(r = Math.random) {
  const kinds = bag(r, ['TURNS', 'DIST'], [3, 2]);
  const make = (r2, veh, key) => { const [d, n] = pick(r2, pairs(veh)); return card(key, veh, kinds(), d, n); };
  return withFixed(r, deckOf(r, bag(r, Object.keys(WHEEL), [2, 1, 1, 1]), make, 'wt'), FIXED);
}

export function head(it) {
  const w = WHEEL[it.veh], d = `קוטר הגלגל ${w.of} הוא [[${it.d}]] ס"מ.`;
  return it.kind === 'TURNS' ? `${d} ${w.went} [[${dec(it.dist)}]] מטר. כמה סיבובים עשה הגלגל?` : `${d} הגלגל עשה [[${it.n}]] סיבובים. כמה מטרים ${w.ask}?`;
}

export function msg1(it, v) {
  const { d } = it;
  if (near(v, 2 * d)) return 'הקוטר כבר שווה לשני רדיוסים: לא כופלים שוב ב-[[2]]';
  if (near(v, d / 2)) return 'זה חצי מההיקף';
  if (near(v, (d / 2) ** 2)) return 'זה השטח. בסיבוב אחד הגלגל עובר היקף';
  if (v === 3 * d) return '[[π]] הוא בערך [[3.14]], לא [[3]]';
  if (v === d) return 'שכחתם לכפול ב-[[3.14]]';
  return 'ההיקף הוא הקוטר כפול [[3.14]]';
}
export const turnsOk = (it, v) => Math.abs(v - it.n) <= Math.max(0.5, it.n / 400) + 1e-9;
const about = (v, x) => Math.abs(v - x) <= 0.004 * x + 0.006;
const ONE_UNIT = 'המרחק במטרים וההיקף בס"מ: עברו קודם ליחידה אחת';
const HUNDRED = 'במטר אחד יש [[100]] ס"מ';
export function msg2(it, v) {
  const { d, n, c } = it;
  if (it.kind === 'TURNS') {
    if (about(v, n / 100) || about(v, 0.0314 * n)) return ONE_UNIT;
    if (about(v, 3.14 * n)) return 'בסיבוב אחד הגלגל עובר היקף, לא קוטר';
    if (about(v, n / 10) || about(v, 10 * n)) return HUNDRED;
    return 'כמה היקפים נכנסים במרחק?';
  }
  if (near(v / 100, c)) return `זה בסנטימטרים. ${HUNDRED}`;
  if (v === d * n || v === c) return 'בסיבוב אחד הגלגל עובר היקף, לא קוטר';
  if (near(v / 10, c) || near(v * 10, c)) return HUNDRED;
  return 'כל סיבוב הוא היקף אחד';
}
export const check1 = (it, vals) => boxes([{ dec: it.d }], vals, (i, v) => msg1(it, v), ['ההיקף']);
/** the metres: the kit's rule, and also what an honest circumference rounded to one digit gives (62.9 · 400 : 100 = 251.6) */
export const distOk = (it, v) => { const k = Math.max(0.1, it.n / 2000 + 0.05) + 1e-9; return v >= 3.14 * it.c - k && v <= 3.1429 * it.c + k; };
export function check2(it, vals) {
  const turns = it.kind === 'TURNS';
  const r = readRows(vals, [turns ? 'מספר הסיבובים' : 'המרחק']);
  if (!r.nums) return r;
  const [v] = r.nums;
  if ((turns ? turnsOk : distOk)(it, v)) return { ok: [true], msgs: [], nums: r.nums };
  return turns ? { ok: [false], msgs: [msg2(it, v)], nums: r.nums } : boxes([{ dec: it.c }], vals, (i, x) => msg2(it, x), ['המרחק']);
}
const C = (it) => dec(3.14 * it.d);
export const solved1 = (it) => `ההיקף הוא [[${C(it)}]] ס"מ, וזו הדרך בסיבוב אחד`;
/* the calculation and its result as two pieces joined by a word: one piece would be too wide at 320 */
export const solved2 = (it) => (it.kind === 'TURNS'
  ? `[[${dec(it.dist)}]] מטר הם [[${dec(it.dist * 100)}]] ס"מ. מחלקים בהיקף: [[${dec(it.dist * 100)} : ${C(it)}]], כלומר [[${it.n}]] סיבובים`
  : `[[${it.n} * ${C(it)}]] הם [[${dec(it.dist * 100)}]] ס"מ, כלומר [[${dec(it.dist)}]] מטר`);
