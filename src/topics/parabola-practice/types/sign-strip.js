/* "פלוס ומינוס" (qtypes pp-10-1-d "פס הסימנים"), chapter "10. חיוביות/שליליות" (plan-numline.md NL2 + Fable review).
   A function without a graph. Step 1: the points where it is 0, on the line (1 or 2). Step 2: + or − above every part of the line.
   Then the graph appears with his green and red ranges.
   Bag of 12 (∪ / ∩ even in each form): 6 factored, a(x − p)(x − q) · 4 expanded · 2 with one root, a(x − p)^2. Roots −6…6, 2 to 6 apart
   for a = ±1 and 2 to 4 for a = ±2 (the graph of a wider one runs far off the picture), no 0 inside brackets. The axis is −8…8, so
   the outer parts always have room and a whole number for the message.
   "The signs always change" is wrong on the one-root cards. First card: his −(x − 1)(x − 5).
   Pure logic, no React. Tests: ./sign-strip.test.mjs */
import { fq, fv, pick } from './pp-kit.js';
import { bag, deckOf } from '../../equations-advanced/more-kit.js';
import { num, factor } from '../../new/core.js';
import { points } from '../../../components/line/line-core.js';

export const TEXT = {
  title: 'פלוס ומינוס', line: 'בלי גרף:', labels: ['1. איפה הפונקציה שווה 0?', '2. פלוס או מינוס?'],
  ask1: 'סמנו על הציר את כל המקומות שבהם [[y = 0]]', ask2: 'בחרו לכל חלק של הציר: [[y]] חיובי (פלוס) או שלילי (מינוס)',
  more1: 'יש עוד מקום שבו הפונקציה שווה 0', more2: 'ויש עוד חלק שלא מתאים',
  lesson: 'בשורשים הפונקציה שווה 0. בכל חלק של הציר הסימן קבוע, ומספיק להציב מספר אחד כדי לגלות אותו',
};
export const MIN = -8, MAX = 8;
const lead = (a) => (a === 1 ? '' : a === -1 ? '-' : num(a));
export function build(key, form, a, p, q = p) {
  const b = -a * (p + q), c = a * p * q;
  const right = form === 'one' ? fv(a, p, 0) : form === 'open' ? fq(a, b, c) : `${lead(a)}${factor(-p)}${factor(-q)}`;
  const roots = p === q ? [p] : [p, q];
  return { key, form, a, b, c, roots, text: `y = ${right}`, signs: p === q ? [Math.sign(a), Math.sign(a)] : [Math.sign(a), -Math.sign(a), Math.sign(a)], sig: `${form}|${a}|${p}|${q}` };
}
export const at = (it, x) => it.a * x * x + it.b * x + it.c + 0;
const PAIRS = [];
for (let p = -6; p <= 6; p++) for (let q = p + 2; q <= Math.min(6, p + 6); q++) PAIRS.push([p, q]);
export function make(r = Math.random, kind = 'mul+', key = 'g1') {
  const form = kind.slice(0, -1), s = kind.endsWith('+') ? 1 : -1;
  if (form === 'one') return build(key, form, s * pick(r, [1, 2]), pick(r, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]));
  for (;;) {
    const a = s * pick(r, [1, 1, 2]), [p, q] = pick(r, PAIRS);
    if (Math.abs(a) === 2 && q - p > 4) continue;
    if (form === 'mul' ? !p || !q : Math.abs(a * p * q) > 40) continue;
    return form === 'mul' && r() < 0.5 ? { ...build(key, form, a, p, q), text: `y = ${lead(a)}${factor(-q)}${factor(-p)}` } : build(key, form, a, p, q);
  }
}
export const FIXED = [build('first', 'mul', -1, 1, 5)];
/** the first card is his own numbers; it does not come back */
export function makeDeck(r = Math.random) {
  const again = (q, kind, key) => { let it = make(q, kind, key); while (it.sig === FIXED[0].sig) it = make(q, kind, key); return it; };
  const deck = deckOf(r, bag(r, ['mul+', 'mul-', 'open+', 'open-', 'one+', 'one-'], [3, 3, 2, 2, 1, 1]), again, 'g');
  let n = 0;
  return () => { n += 1; return n === 1 ? FIXED[0] : deck(); };
}

const got = (it, x) => `כש-[[x = ${num(x)}]] מקבלים [[y = ${num(at(it, x))}]]`;
/** step 1: a marked number that is no root first; the count is said only when every mark is right */
export function check1(it, val) {
  const off = val.ends.find((e) => !it.roots.includes(e.v));
  if (off) return { msg: `${got(it, off.v)}, לא [[0]]`, mark: { x: off.v } };
  return val.ends.length === it.roots.length ? { ok: true } : { msg: TEXT.more1 };
}
/** a whole number inside part k: beside a root in the outer parts, the middle one between the roots */
export function inside(it, k) {
  const [p, q] = [it.roots[0], it.roots[it.roots.length - 1]];
  return k === 0 ? p - 1 : k === it.roots.length ? q + 1 : Math.floor((p + q) / 2);
}
export function check2(it, val) {
  const off = it.signs.map((s, k) => (val.sg[k] === s ? -1 : k)).filter((k) => k >= 0);
  if (!off.length) return { ok: true };
  const x = inside(it, off[0]);
  return { msg: `${got(it, x)}${off.length > 1 ? `, ${TEXT.more2}` : ''}`, mark: { x } };
}
const where = (it) => (it.roots.length === 1 ? `[[x = ${num(it.roots[0])}]]` : `[[x = ${num(it.roots[0])}]] וגם [[x = ${num(it.roots[1])}]]`);
const LINE = { min: MIN, max: MAX, dots: 'full', name: 'ציר המספרים של x' };
export const spec1 = (it) => ({ ...LINE, label: TEXT.labels[0], ask: TEXT.ask1, ends: 2, parts: 'none', nudge: true, answer: points(...it.roots), check: (v) => check1(it, v), solved: `${it.roots.length === 1 ? 'השורש' : 'השורשים'}: ${where(it)}` });
export const spec2 = (it) => ({
  ...LINE, label: TEXT.labels[1], ask: TEXT.ask2, ends: it.roots.length, parts: 'sign', given: it.roots, answer: { ...points(...it.roots), sg: it.signs }, check: (v) => check2(it, v),
  solved: it.roots.length === 1 ? (it.a > 0 ? 'משני הצדדים חיובי' : 'משני הצדדים שלילי') : it.a > 0 ? 'חיובי בחוץ, שלילי בין השורשים' : 'שלילי בחוץ, חיובי בין השורשים',
});
/** his graph with his green (above) and red (below) ranges */
export function graph(it) {
  const deep = it.roots.length === 1 ? 0 : (Math.abs(it.a) * (it.roots[1] - it.roots[0]) ** 2) / 4, y = [-Math.ceil(deep) - 1, 4], xs = [MIN, ...it.roots, MAX];
  if (it.roots.length === 1) y[0] = -3;
  return {
    a: it.a, b: it.b, c: it.c, x: [MIN, MAX], y: it.a > 0 ? y : [-y[1], -y[0]], points: it.roots.map((x) => ({ x, y: 0 })),
    bands: it.signs.map((s, k) => ({ from: xs[k], to: xs[k + 1], color: s > 0 ? 'green' : 'red' })), alt: 'גרף הפונקציה: ירוק מעל ציר x, אדום מתחתיו',
  };
}
