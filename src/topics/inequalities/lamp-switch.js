/* "איפה הנורה נדלקת?" (qtypes ineq-1-1-e), chapter "1. אי-שוויון פשוט" (slider plan 2026-12-21 + Fable review).
   A slider that only shows facts: x walks over the whole numbers −6…6, and a lamp above it is lit exactly when the inequality is true
   there; every place passed keeps its lit or dark dot. The place where the lamp changes is never a whole number, so the slider cannot
   stand on it. Step 1 (typed): the exact boundary. Step 2 (one tap): the solution; the lamp gives the side, the sign gives "< or ≤".
   Changed from the idea: his 3x − 4 < 8 changes at 4, which the slider gives away: first card 5x + 3 < 10 (1.4).
   Cards: a = ±4, ±5; b = ±1…±9; the boundary between −4 and 4; |c| ≤ 20; the four signs equally often (Fable). The start by chance.
   Pure logic, no React. Tests: ./lamp-switch.test.mjs */
import { bag, deckOf, pick, num, boxes, holdsOp, relOf, relOpts, isLeft, isClosed } from './iq-kit.js';
import { signWrong } from './iq-sign.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'איפה הנורה נדלקת?',
  label1: '1. הגבול המדויק',
  label2: '2. הפתרון',
  slider: 'המספר ⁦x⁩',
  on: 'הנורה דולקת', off: 'הנורה כבויה',
};
export const MIN = -6, MAX = 6;
export const STOPS = Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i);
const OPS = ['<', '<=', '>', '>='];
export const card = (key, a, b, c, op, start) => {
  const q = (c - b) / a;
  return { key, a, b, c, op, q, start, rel: relOf((op[0] === '<') === (a > 0), op.length === 2), sig: `${a}|${b}|${c}` };
};
export const POOL = [4, -4, 5, -5].flatMap((a) => Array.from({ length: 41 }, (_, i) => i - 20).flatMap((c) => [-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((b) => ({ a, b, c }))))
  .filter(({ a, b, c }) => c !== 0 && (c - b) % a !== 0 && Math.abs((c - b) / a) < 4);
export const makeDeck = (r = Math.random) => {
  const A = bag(r, [4, -4, 5, -5], [2, 2, 3, 3]), op = bag(r, OPS);
  const make = (x, a, key) => { const k = pick(x, POOL.filter((p) => p.a === a)); return card(key, a, k.b, k.c, op(), pick(x, STOPS)); };
  return firstThen([card('first', 5, 3, 10, '<', pick(r, STOPS))], deckOf(r, A, make, 'lamp'));
};

const sgn = (b) => (b < 0 ? `- ${-b}` : `+ ${b}`);
export const given = (it) => `${it.a}x ${sgn(it.b)} ${it.op} ${it.c}`;
export const leftAt = (it, x) => Math.round((it.a * x + it.b) * 1e6) / 1e6;
export const lit = (it, x) => holdsOp(leftAt(it, x), it.op, it.c);

/* the head: the slider and the lamp */
export const head = 'הנורה דולקת רק כשאי-השוויון נכון. הזיזו את [[x]] וחפשו איפה היא מתחלפת';
export const sliders = (it) => [{ label: TEXT.slider, min: MIN, max: MAX, start: it.start }];
/** the inequality with the number of the slider in it */
export const line = (it, x) => ({ a: `${it.a} *`, hot: x < 0 ? `(${x})` : String(x), b: `${sgn(it.b)} ${it.op} ${it.c}` });
/** where the slider has been: both ways from the start */
export const walk = (w, it, v) => { const o = w && w.key === it.key ? w : { key: it.key, v: it.start, lo: it.start, hi: it.start }; return v === undefined ? o : { key: it.key, v, lo: Math.min(o.lo, v), hi: Math.max(o.hi, v) }; };
/** what is drawn: a dot for every place passed; the boundary only after step 1, the ray and all the dots after step 2 */
export function pic(it, { v, lo, hi }, known, over) {
  return {
    v, on: lit(it, v), dots: STOPS.filter((x) => over || (x >= lo && x <= hi)).map((x) => ({ x, on: lit(it, x) })), edge: known ? it.q : null,
    ray: over ? { ends: [{ v: it.q, full: isClosed(it.rel) }], on: [isLeft(it.rel), !isLeft(it.rel)] } : null,
  };
}

/* step 1 */
export const ask1 = 'הנורה מתחלפת בין שני מספרים שלמים. המקום המדויק הוא הגבול: מה ה-[[x]] שלו?';
export const rows1 = [{ name: 'x =' }];
/** 7/5 is the same answer as 1.4 */
export function asNumber(s) {
  const m = /^\s*([-−–]?\s*\d+)\s*\/\s*([-−–]?\s*\d+)\s*$/.exec(String(s ?? '')); if (!m) return s;
  const [n, d] = [m[1], m[2]].map((t) => Number(t.replace(/\s/g, '').replace(/[−–]/, '-'))); return d ? String(n / d) : s;
}
const two = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-7;
export function msg1(it, v) {
  const L = leftAt(it, v);
  return two(v) && two(L) ? `עם [[x = ${num(v)}]] אגף שמאל הוא [[${num(L)}]], ובגבול הוא [[${it.c}]]` : `בגבול אגף שמאל הוא בדיוק [[${it.c}]]`;
}
export const check1 = (it, vals) => boxes([it.q], vals.map(asNumber), (i, v) => msg1(it, v), ['תשובה']);
export const solved1 = (it) => `כש-[[x = ${num(it.q)}]] שני האגפים שווים, ושם הנורה מתחלפת`;

/* step 2 */
export const ask2 = 'מה הפתרון של אי-השוויון?';
export const opts2 = (it) => relOpts(it.q);
const strict = (it) => signWrong({ neg: false, op: isClosed(it.rel) ? '<=' : '<', n: it.q }, isClosed(it.rel) ? 'lt' : 'le');
/** the wrong side: the whole number next to the boundary that this answer takes in, although the lamp is dark there */
export function wrong2(it, said) {
  const out = [];
  if (isLeft(said) !== isLeft(it.rel)) { const w = isLeft(said) ? Math.floor(it.q) : Math.ceil(it.q); out.push(`כש-[[x = ${w}]] הנורה כבויה, והתשובה הזאת כוללת את [[${w}]]`); }
  if (isClosed(said) !== isClosed(it.rel)) out.push(strict(it));
  return out.join('\n');
}
export const why2 = (it) => `הנורה דולקת ${isLeft(it.rel) ? 'משמאל לגבול' : 'מימין לגבול'}. ${strict(it).replace(/^כש-/, 'עם ')}`;
export const lesson = (it) => `הגבול הוא הפתרון של המשוואה [[${it.a}x ${sgn(it.b)} = ${it.c}]], והנורה מראה איזה צד מתאים`;
