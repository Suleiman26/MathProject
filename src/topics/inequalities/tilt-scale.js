/* "מאזניים נוטים" (qtypes ineq-1-1-f), chapter "1. אי-שוויון פשוט" (plan-data-grid.md + Fable review); UI ./TiltScale.jsx.
   A balance that tilts: a·x + b < c·x + d (or >), bags of x kg and 1 kg weights. Step 1 mark the same things on both pans
   until bags stay on one pan and weights on the other (the tilt stays). Step 2 what is true about one bag. Step 3 the
   largest (smallest) whole weight.
   a 2..4 bags, c 0..2, k = a − c ≥ 2 bags remain; b 1..5 weights; d = k·x + b ≤ 12; x 2..6, x ≠ b: 54 cards, "<" and ">"
   equally. The angle is fixed: the picture never says how much.
   Step 2: six options = three numbers × two directions, written as Sulaiman writes a final answer (x < 3 / 3 < x). Beside
   x: k·x (all the bags together) or k (how many bags), and x + 1 or x − 1 (never k). So neither "the smallest", "the middle",
   "the largest" nor "the number that is not printed in 2x < 6" is right on more than about half of the cards. Fixed card (his example): 2x + 1 < 7 → 2x < 6 → x < 3 → 2.
   Pure logic. Tests: node --test src/topics/inequalities/tilt-scale.test.mjs */
import { bag, deckOf, withFixed, pick, boxes, holdsOp } from './iq-kit.js';

const KG = '\u00A0ק"ג';   // the unit never drops to a line of its own
export const TEXT = {
  title: 'מאזניים נוטים',
  label1: '1. מורידים משתי הכפות', label2: '2. מה נכון על שקית אחת?', label3: '3. משקל שהוא מספר שלם',
  story: `כל השקיות באותו משקל, [[x]]${KG}, וכל משקולת שוקלת [[1]]${KG}. המאזניים נוטים לצד הכבד:`,
  ask1: 'לחצו על מה שמורידים משתי הכפות, עד שיישארו רק שקיות בכף אחת ורק משקולות בכף השנייה',
  ask2: `מה נכון על המשקל של שקית אחת, [[x]]${KG}?`,
  row3: 'המשקל', undo: 'ביטול',
  none: 'סמנו מה מורידים: לחצו על השקיות או על המשקולות',
  more: 'אפשר להוריד עוד משתי הכפות',
  diff: 'סימנתם דברים שונים בשתי הכפות. מורידים אותו דבר משני הצדדים',
};

export const CARDS = [];
for (let a = 2; a <= 4; a++) for (let c = 0; c <= 2 && a - c >= 2; c++) for (let x = 2; x <= 6; x++) for (let b = 1; b <= 5; b++) {
  const d = (a - c) * x + b;
  if (d <= 12 && x !== b) CARDS.push({ a, b, c, d, k: a - c, x });
}
export const card = (key, q, op, other, near) => ({ key, ...q, op, m: q.k * q.x, other, near, sig: `${q.a}|${q.b}|${q.c}|${q.d}` });
/** kind = [bags on the right pan too?, "<" / ">", the other number is 'all' (k·x) or 'count' (k), the near one is x + 1?] */
const KINDS = [];
for (const both of [true, false]) for (const op of ['<', '>']) for (const o of ['all', 'count']) for (const up of [true, false]) KINDS.push([both, op, o, up]);
const nearOf = (q, up) => (up ? q.x + 1 : q.x - 1);
export const poolOf = (both, o, up) => CARDS.filter((q) => (q.c > 0) === both && (o === 'all' || q.k < q.x) && nearOf(q, up) !== q.k);
export const make = (r, [both, op, o, up], key) => { const q = pick(r, poolOf(both, o, up)); return card(key, q, op, o === 'all' ? q.k * q.x : q.k, nearOf(q, up)); };
export const FIXED = [(key) => card(key, { a: 2, b: 1, c: 0, d: 7, k: 2, x: 3 }, '<', 6, 4)];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, KINDS), make, 'tilt'), FIXED);

const bx = (n) => `${n === 1 ? '' : n}x`;
export const sideText = (b, w) => (b && w ? `${bx(b)} + ${w}` : b ? bx(b) : String(w));
export const given = (it) => `${sideText(it.a, it.b)} ${it.op} ${sideText(it.c, it.d)}`;
export const left = (it) => `${bx(it.k)} ${it.op} ${it.m}`;

/* ── step 1: marks = what the student marked, in order: [{ s: 'L' | 'R', k: 'b' | 'w' }] ── */
export const pans = (it) => ({ L: { b: it.a, w: it.b }, R: { b: it.c, w: it.d } });
export const countOf = (marks) => { const n = { L: { b: 0, w: 0 }, R: { b: 0, w: 0 } }; for (const m of marks) n[m.s][m.k] += 1; return n; };
export function check1(it, marks) {
  if (!marks.length) return { empty: true, note: TEXT.none };
  const { L, R } = countOf(marks);
  if (L.b !== R.b || L.w !== R.w) return { ok: false, msg: TEXT.diff };
  return L.b === it.c && L.w === it.b ? { ok: true } : { empty: true, note: TEXT.more };
}
export const answer1 = (it) => ['L', 'R'].flatMap((s) => [...Array(it.c).fill({ s, k: 'b' }), ...Array(it.b).fill({ s, k: 'w' })]);
export const solved1 = (it) => `נשאר [[${left(it)}]], והמאזניים עדיין נוטים לאותו צד`;

/* ── step 2 ── */
const opt = (n, lt) => ({ key: `${lt ? 'lt' : 'gt'}${n}`, n, lt, text: lt ? `[[x < ${n}]]` : `[[${n} < x]]` });
export const opts = (it) => [it.x, it.other, it.near].sort((p, q) => p - q).flatMap((n) => [opt(n, true), opt(n, false)]);
export const right = (it) => opt(it.x, it.op === '<').key;
export const final = (it) => (it.op === '<' ? `x < ${it.x}` : `${it.x} < x`);
const side = (it) => `הכף עם השקיות היא ה${it.op === '<' ? 'קלה' : 'כבדה'}`;
export const why2 = (it) => `[[{${it.m}|${it.k}} = ${it.x}]], ו${side(it)}`;
export function wrong2(it, said) {
  const o = opts(it).find((q) => q.key === said), out = [];
  if (o.n === it.near) out.push(`[[${it.k} * ${o.n} = ${it.k * o.n}]], ולא [[${it.m}]], לכן מחלקים את [[${it.m}]] ב-[[${it.k}]]`);
  else if (o.n !== it.x) {
    out.push(it.other === it.m ? `[[${it.m}]] שייך ${it.k === 2 ? 'לשתי השקיות' : `ל-[[${it.k}]] השקיות`} יחד, לא לשקית אחת`
      : `[[${it.k}]] הוא מספר השקיות. כדי למצוא שקית אחת מחלקים את [[${it.m}]] ב-[[${it.k}]]`);
  }
  if (o.lt !== (it.op === '<')) out.push(`${side(it)}, ולכן שקית אחת שוקלת ${it.op === '<' ? 'פחות' : 'יותר'} מ-[[${it.x}]]${KG}`);
  return out.join('\n');
}

/* ── step 3 ── */
export const ans3 = (it) => (it.op === '<' ? it.x - 1 : it.x + 1);
const big = (it) => (it.op === '<' ? 'הגדול' : 'הקטן');
export const ask3 = (it) => `ידוע ש-[[${final(it)}]], ושקית שוקלת מספר שלם של ק"ג. מה המשקל ${big(it)} ביותר האפשרי?`;
export function msg3(it, v) {
  if (v === it.x) return `אם [[x = ${it.x}]], המאזניים מאוזנים`;
  if (v <= 0) return 'משקל של שקית הוא מספר חיובי';
  if (!holdsOp(v, it.op, it.x)) return `המשקל צריך לקיים [[${final(it)}]]`;
  if (!Number.isInteger(v)) return 'כאן המשקל הוא מספר שלם';
  return `זה משקל אפשרי, אבל יש משקל שלם ${it.op === '<' ? 'גדול' : 'קטן'} ממנו שמתאים`;
}
export const check3 = (it, vals) => boxes([ans3(it)], vals, (i, v) => msg3(it, v), ['משקל']);
export const solved3 = (it) => `המשקל ${big(it)} ביותר: [[${ans3(it)}]]${KG}`;
export const lesson = 'כשמורידים אותו דבר משתי הכפות, המאזניים נוטים לאותו צד. כך גם באי-שוויון';
