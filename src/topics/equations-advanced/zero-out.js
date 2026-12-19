/* "אפס נפסל" (qtypes ea-7-2-a), chapter "6 — הכל יחד", unit "מכנה x"; UI ./ZeroOut.jsx.
   {(x + a)^2|x} = {b|x} + m. × x: (x + a)^2 = b + mx → x^2 + (2a − m)x + (a^2 − b) = 0.
   Step 1 the quadratic (Slots x^2 + אx + ב = 0, signed boxes), step 2 its two solutions (order-free "x =" rows),
   step 3 which solutions are kept (the denominator is x).
   Kinds (bag ZERO 3 : KEEP 2), built from the roots, a ∈ ±1..5:
     ZERO roots 0 and r (r ∈ ±1..8): b = a², m = 2a + r (m ≠ 0, |m| ≤ 15) → x = 0 is rejected. 144 cards.
     KEEP roots r1 < r2 (both ∈ ±1..8, r1 + r2 ≠ 0): m = 2a + r1 + r2 ≠ 0, b = a² − r1·r2 ≠ 0, |m| ≤ 15, |b| ≤ 40 →
          nothing is rejected. 786 cards.
   Sulaiman's own card {(x + 2)^2|x} = {4|x} + 5 (ZERO, r = 1) is dealt once among the first 8.
   Shortcuts (test): "0 among the roots → drop it" 100% = the rule itself; blind "שני הפתרונות" 40%; "ב = 0" right on
   60% of step-1 cards. Pure logic, no React. Tests: node --test src/topics/equations-advanced/zero-out.test.mjs */
import { num, poly, factor, term } from '../new/core.js';
import { nz, bag, deckOf, withFixed, plus, noStop, sqStr, MOVE_SIGN, rootBoxes, valAt } from './more-kit.js';
import { checkBoxes, readNum } from '../statistics/num-check.js';

export const TEXT = {
  title: 'אפס נפסל', head: 'פתרו את המשוואה',
  label1: '1. בלי מכנים', line1: 'כופלים את שני האגפים ב-[[x]] ומעבירים הכול לאגף שמאל:',
  label2: '2. פותרים', label3: '3. מה מתקבל?', ask3: 'המכנה הוא [[x]]: אילו פתרונות מתקבלים?',
  mid: 'האיבר האמצעי הוא פעמיים המכפלה של שני האיברים שבסוגריים',
  common: 'אפשר להוציא [[x]] גורם משותף',
};
export const KINDS = ['ZERO', 'KEEP'];
export const WEIGHTS = [3, 2];

/** the right side {b|x} + m: a negative b as "-{4|x}", a negative m as "- 5" (Fable 2026-12-19) */
const rhs = (b, m) => `${b < 0 ? '-' : ''}{${Math.abs(b)}|x} ${m < 0 ? '-' : '+'} ${Math.abs(m)}`;

function build(a, b, m, key) {
  const A = 2 * a - m, B = a * a - b;
  const D = Math.sqrt(A * A - 4 * B), roots = [Math.round((-A - D) / 2), Math.round((-A + D) / 2)];
  const kind = roots.includes(0) ? 'ZERO' : 'KEEP';
  return {
    key, kind, a, b, m, A, B, roots, sig: `${a}|${b}|${m}`,
    eq: `{${sqStr(a)}|x} = ${rhs(b, m)}`,
    quad: poly([1, A, B]),
    kept: roots.filter((v) => v !== 0),
  };
}
export function make(r = Math.random, kind = 'ZERO', key = 'z1') {
  for (let t = 0; t < 400; t++) {
    const a = nz(r, -5, 5);
    if (kind === 'ZERO') {
      const q = nz(r, -8, 8), m = 2 * a + q;
      if (m === 0 || Math.abs(m) > 15) continue;
      return build(a, a * a, m, key);
    }
    const r1 = nz(r, -8, 8), r2 = nz(r, -8, 8, [r1, -r1]);
    const m = 2 * a + r1 + r2, b = a * a - r1 * r2;
    if (m === 0 || b === 0 || Math.abs(m) > 15 || Math.abs(b) > 40) continue;
    return build(a, b, m, key);
  }
  return build(2, 4, 5, key);
}
export const FIXED = [(key) => build(2, 4, 5, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 'z'), FIXED); }

/* step 1: x^2 + אx + ב = 0 */
export const PARTS1 = ['x^2 + ', 'א', 'x + ', 'ב', ' = 0'];
const NAMES1 = ['תיבה א', 'תיבה ב'];
export function msgs1(it, va, vb) {
  const { a, b, m, A, B } = it;
  const out = [];
  const add = (t) => { if (t && !out.includes(t)) out.push(t); };
  if (va !== A && vb !== B && va === 2 * a && vb === a * a - b - m) { add(`גם [[${num(m)}]] נכפל ב-[[x]], כלומר [[${num(m)} * x = ${term(m, 'x')}]]`); return out; }
  if (va !== A) {
    if (va === 2 * a + m) add(MOVE_SIGN);
    else if (va === a - m) add(TEXT.mid);
    else add(`פתחו את [[${sqStr(a)}]], ואז העבירו הכול לאגף שמאל`);
  }
  if (vb !== B) {
    if (vb === a * a + b) add(MOVE_SIGN);
    else if (vb === 2 * a) add(`בפיתוח של [[${sqStr(a)}]] המספר האחרון הוא [[${Math.abs(a)}^2]]`);
    else add(`פתחו את [[${sqStr(a)}]], ואז העבירו הכול לאגף שמאל`);
  }
  return out;
}
export function check1(it, vals) {
  const vs = plus(vals);
  const res = checkBoxes([it.A, it.B], vs, () => '', NAMES1);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  const [va, vb] = vs.map(readNum);
  return { ok: res.ok, msgs: msgs1(it, va, vb) };
}
export const solved1 = (it) => `[[${it.quad} = 0]]`;

/* step 2: the two solutions of the quadratic (order-free) */
export const NAMES2 = ['פתרון הראשון', 'פתרון השני'];
export const rows2 = () => [{ name: 'x =' }, { name: 'x =' }];
export const Q = (it, x) => valAt([1, it.A, it.B], x);
export function check2(it, vals) {
  const res = rootBoxes(it.roots, vals, (x) => Q(it, x), 0, NAMES2);
  if (it.kind === 'ZERO' && res.ok && !res.ok.every(Boolean)) return { ...res, msgs: [TEXT.common, ...res.msgs] };
  return res;
}
export const solved2 = (it) => `[[x = ${num(it.roots[0])}]] או [[x = ${num(it.roots[1])}]]`;

/* step 3: which solutions are kept */
export const opts3 = (it) => [
  { key: 'both', text: 'שני הפתרונות' },
  { key: 's1', text: `רק [[x = ${num(it.roots[0])}]]` },
  { key: 's2', text: `רק [[x = ${num(it.roots[1])}]]` },
];
export const right3 = (it) => (it.kind === 'KEEP' ? 'both' : it.roots[0] === 0 ? 's2' : 's1');
export const why3 = (it) => (it.kind === 'ZERO' ? '[[x = 0]] מאפס את המכנה, ולכן נפסל' : 'אף פתרון לא מאפס את המכנה [[x]]');
export function wrong3(it, said) {
  if (it.kind === 'ZERO') {
    if (said === 'both') return 'בהצבה של [[x = 0]] המכנה [[x]] שווה [[0]], ואסור לחלק ב-[[0]]';
    return '[[x = 0]] הוא בדיוק הערך שמאפס את המכנה';
  }
  const other = it.roots[said === 's1' ? 1 : 0];
  return `גם [[x = ${num(other)}]] לא מאפס את המכנה, ולכן גם הוא פתרון`;
}

const factored = (it) => (it.kind === 'ZERO' ? `x${factor(-it.kept[0])}` : `${factor(-it.roots[0])}${factor(-it.roots[1])}`);
export function lesson(it) {
  const [s1, s2] = it.roots.map(num);
  const head = `כופלים ב-[[x]] ומקבלים [[${it.quad} = 0]], כלומר [[${factored(it)} = 0]], ולכן [[x = ${s1}]] או [[x = ${s2}]]`;
  if (it.kind === 'ZERO') return `${head}, אבל [[x = 0]] מאפס את המכנה ונפסל: נשאר רק [[x = ${num(it.kept[0])}]]`;
  return `${head}, ושני הפתרונות מתקבלים: אף אחד מהם לא מאפס את המכנה`;
}
