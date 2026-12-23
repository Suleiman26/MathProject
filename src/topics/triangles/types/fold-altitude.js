/* qtype tri-3-8-e "מקפלים לאורך הגובה": an isosceles triangle is folded along the altitude to its base until B lies on C (looking, not graded). Then: which
   equalities does the fold show, and one value from them. The false equalities are false in every drawn triangle (no base angle near 45° or 60°).
   Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { BASES } from './iso.js';
import { DIM, ISO_LETTERS, POSITIVE, aid, clean, drawCev, isoPoints, legTicks, sid } from './cev.js';

export const W = 288;
export const TEXT = {
  title: 'מקפלים לאורך הגובה', slider: 'הקיפול', done: 'קיפלתי',
  label2: '1. מה רואים בקיפול?', ask2: 'סמנו את כל השוויונות שהקיפול מראה',
  more1: 'מה שסימנתם נכון, ויש עוד שוויון אחד', more: 'מה שסימנתם נכון, ויש עוד שוויונות',
  why: 'חלקים שנופלים זה על זה בקיפול שווים',
  lesson: 'הגובה לבסיס מחלק משולש שווה שוקיים לשני חלקים שנופלים זה על זה, ולכן הוא גם תיכון וגם חוצה זווית הראש',
};
export { BASES };
/** half of the base on the side of x, and the whole base: the same names everywhere (BM, MC, BC), also in a mirrored line */
const bit = (x, l) => (x === [l[1], l[2]].sort()[0] ? `${x}${l[3]}` : `${l[3]}${x}`), all = (l) => [l[1], l[2]].sort().join('');
/** the equalities; l = [v, b, c, f] = apex, the two ends of the base, the foot. The mirrored line = the same with b and c changed */
export const TRUE = {
  base: ([, b, c]) => `∢${b} = ∢${c}`, half: (l) => `${bit(l[1], l)} = ${bit(l[2], l)}`, apex: ([v, b, c, f]) => `∢${b}${v}${f} = ∢${c}${v}${f}`,
  legs: ([v, b, c]) => `${v}${b} = ${v}${c}`, foot: ([v, b, c, f]) => `∢${v}${f}${b} = ∢${v}${f}${c}`,
};
export const FALSE = {
  legBase: (l) => `${l[0]}${l[1]} = ${all(l)}`, altHalf: (l) => `${l[0]}${l[3]} = ${bit(l[1], l)}`, baseApex: ([v, b, , f]) => `∢${b} = ∢${b}${v}${f}`, cross: ([v, b, c, f]) => `∢${b} = ∢${c}${v}${f}`,
};
/** why a marked equality is not there; a reason never names an equality that is right */
export const WHY = {
  legBase: (l) => `בקיפול [[${l[0]}${l[1]}]] לא נופל על [[${all(l)}]], כי [[${all(l)}]] מתקפל על עצמו`,
  altHalf: (l) => `[[${l[0]}${l[3]}]] הוא קו הקיפול: הוא נשאר במקומו ולא נופל על [[${bit(l[1], l)}]]`,
  baseApex: ([v, b, , f]) => `[[∢${b}]] ו-[[∢${b}${v}${f}]] נמצאות באותו חצי, ולכן הן לא נופלות זו על זו`,
  cross: ([v, b, c, f]) => `[[∢${b}]] ו-[[∢${c}${v}${f}]] לא נופלות זו על זו: האחת ליד הבסיס, השנייה ליד הראש`,
};
/** of(k) = the letters of line k as it was written */
export function message(of, picked, right) {
  const bad = Object.keys(FALSE).find((k) => picked.includes(k));
  if (bad) return WHY[bad](of(bad));
  return right.length - picked.length === 1 ? TEXT.more1 : TEXT.more;
}
/** the fold on the screen (px), b on the left. u = 0 open … 1 folded. H = the height of the drawing, the same all along. The flap is the half with b, squashed towards the altitude
    exactly as a fold looks from above; its letter runs under the letter of the foot, never over a line or another letter */
export function foldAt(base, u) {
  const k = Math.tan(base * Math.PI / 180), half = Math.min(104, 128 / k), x = W / 2, top = 27, floor = top + half * k, c = 1 - 2 * u;
  const bx = x - half * c, low = Math.min(1, u * 2.6);
  return {
    H: Math.ceil(floor + 45), A: [x, top], M: [x, floor], C: [x + half, floor], B0: [x - half, floor], B: [bx, floor], back: c < 0,
    letters: { A: [x, top - 13], M: [x, floor + 15], C: [x + half, floor + 15], B: [bx, floor + 15 + 19 * low] },
  };
}
export const ASKS = ['half', 'whole', 'apexHalf', 'apexWhole'];
const near = (x, y) => Math.abs(x - y) < 1e-9;
/** step 3: one value from the fold */
export function valueOf(r, what, l, base) {
  const [v, b, c, f] = l, CM = 'ס"מ', long = what === 'half' || what === 'whole';
  const small = long ? pick(r, [3, 4, 5, 6, 7, 8, 9, 11, 12]) : 90 - base, big = 2 * small, up = what === 'whole' || what === 'apexWhole';
  const part = long ? [`${b}${f}`, `${f}${c}`] : [`∢${b}${v}${f}`, `∢${c}${v}${f}`], all = long ? `${b}${c}` : `∢${b}${v}${c}`, dg = long ? '' : '°';
  const mine = pick(r, [0, 1]), given = up ? part[mine] : all, asked = up ? all : part[mine], G = up ? small : big, X = up ? big : small;
  const msg = (n) => {
    if (n <= 0) return long ? POSITIVE : 'גודל של זווית הוא מספר גדול מ-[[0°]]';
    if (up && near(n, G)) return `[[${asked}]] מורכבת משני חלקים שווים`.replace('מורכבת', long ? 'מורכב' : 'מורכבת');
    if (!up && near(n, G)) return long ? `[[${all}]] הוא כל הבסיס, ו-[[${asked}]] הוא רק חלק ממנו` : `[[${all}]] היא כל זווית הראש, ו-[[${asked}]] היא רק חלק ממנה`;
    if (!up && near(n, 2 * G)) return `[[${asked}]] ${long ? 'הוא חלק' : 'היא חלק'} מ-[[${all}]], ולכן ${long ? 'הוא קטן ממנו' : 'היא קטנה ממנה'}`;
    if (up && near(n, G / 2)) return `[[${given}]] ${long ? 'הוא חלק' : 'היא חלק'} מ-[[${all}]], ולכן ${long ? 'הוא קטן ממנו' : 'היא קטנה ממנה'}`;
    if (!long && near(n, 90)) return `[[90°]] זו הזווית ליד [[${f}]], לא ליד [[${v}]]`;
    return long ? `בקיפול [[${part[0]}]] נופל על [[${part[1]}]]` : `בקיפול [[${part[0]}]] נופלת על [[${part[1]}]]`;
  };
  return {
    what, given, asked, G, X, long,
    text: `${long ? 'מה האורך של' : 'מה הגודל של'} [[${asked}]], אם נתון [[${given} = ${G}${dg}]]${long ? ` ${CM}` : ''}?`,
    row: { name: long ? 'האורך' : 'הזווית', unit: long ? CM : 'מעלות' },
    check: (vals) => checkBoxes([X], vals, (i, n) => msg(n), [long ? 'אורך' : 'זווית']),
    solved: long ? `[[${asked} = ${up ? `2 * ${G}` : `${G} : 2`} = ${X}]] ${CM}` : `[[${asked}]] היא [[${up ? `2 * ${G}°` : `${G}° : 2`} = ${X}°]]`,
  };
}
/** the drawing of step 3: a given part is printed, an asked part of the base or half of the angle carries a "?".
    The whole apex angle lies on the half that is printed, so it stands only in the text */
export function valueFig(l, base, q) {
  const [v, b, c, f] = l, half = q.what === 'half' || q.what === 'apexHalf' ? q.asked : q.given, x = half.slice(half[0] === '∢' ? 1 : 0).includes(b) ? b : c;
  const P = isoPoints({ base }, l), sq = { id: 'sq', v: f, a: v, b: x, right: true }, ask = half === q.asked;
  if (q.long) return { fig: drawCev(P, l, { sides: [...legTicks(l), { a: x, b: f, ...(ask ? { ask: String(q.X) } : { value: String(q.G) }) }], angles: [sq], dim: ask ? { value: String(q.G) } : { ask: String(q.X) } }), part: ask ? sid(x, f) : DIM };
  const id = aid(x, v, f);
  return { fig: drawCev(P, l, { sides: legTicks(l), angles: [sq, { id, v, a: x, b: f, arcs: 1, ...(ask ? { ask: `${q.X}°` } : { value: `${q.G}°` }) }] }), part: ask ? id : null };
}
/** an angle at the apex is written close to its arc only where half of the apex is 33° or more */
export const WIDE = BASES.filter((b) => b <= 57);
export const KINDS = [2, 3, 4].flatMap((n) => ASKS.map((q) => `${n}-${q}`));
export function makeCard(r, kind, key) {
  const [n, what] = [Number(kind[0]), kind.slice(2)], l = pick(r, ISO_LETTERS);
  let base, q, d;
  do { base = pick(r, what.startsWith('apex') ? WIDE : BASES); q = valueOf(r, what, l, base); d = valueFig(l, base, q); } while (!clean(d.fig));
  const right = shuffle(r, Object.keys(TRUE)).slice(0, n), wrong = shuffle(r, Object.keys(FALSE)).slice(0, 6 - n);
  const [v, b, c, f] = l, flips = Object.fromEntries([...right, ...wrong].map((k) => [k, r() < 0.5])), of = (k) => (flips[k] ? [v, c, b, f] : l);
  const opts = shuffle(r, [...right, ...wrong]).map((k) => ({ key: k, text: `[[${(TRUE[k] || FALSE[k])(of(k))}]]` }));
  return {
    key, kind, base, l, right, flips, opts, q, ...d, sig: `${base}${l[0]}${opts.map((o) => o.text)}${what}${q.G}`,
    given: `במשולש [[${v}${b}${c}]] נתון [[${v}${b} = ${v}${c}]], ו-[[${v}${f}]] הוא הגובה לבסיס`,
    ask1: `קפלו את המשולש לאורך [[${v}${f}]], עד שהקודקוד [[${b}]] נופל על הקודקוד [[${c}]]`, early: `המשיכו לקפל: הקודקוד [[${b}]] עוד לא הגיע ל-[[${c}]]`,
    msg: (picked) => message(of, picked, right),
    figLabel: `משולש שווה שוקיים ${v}${b}${c} והגובה ${v}${f} לבסיס`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'fo');
