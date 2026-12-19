/* "סכום של שני ריבועים" (qtypes ea-6-5-g), chapter "6 — הכל יחד", tab "פתרון עם פיתוח"; UI ./SumSquares.jsx.
   (x + p)^2 ± (x − p)^2 = N: step 1 expand and collect the left side (Slots אx^2 + בx + ג, signed boxes, 0 for a term
   that is gone), step 2 the solutions (order-free "x =" rows).
   Kinds (bag SUM 3 : DIFF 2), p = ±a (the brackets' order is random):
     SUM  (x + p)^2 + (x − p)^2 = N, N = 2a^2 + 2k^2 (a ∈ 1..6, k ∈ 1..9, N ≤ 200: 52 pairs) → 2x^2 + 2a^2, x = ±k.
          x^2 does NOT cancel (the idea's trap).
     DIFF (x + p)^2 − (x − p)^2 = N → 4px, N = 4p·m (m ∈ ±1..9, a·|m| ≤ 50 so |N| ≤ 200, Fable SHOULD) → x = m.
   Sulaiman's own card (x + 1)^2 + (x - 1)^2 = 10 is dealt once among the first 8.
   Shortcuts: "plus → (2, 0, 2a²)" and "minus → א = 0" 100%: the rule itself (the idea: check what is left).
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/sum-squares.test.mjs */
import { num, poly } from '../new/core.js';
import { ri, nz, pick, bag, deckOf, withFixed, plus, noStop, sqStr, sqCoefs, minusSplit, rootBoxes, valAt } from './more-kit.js';
import { checkBoxes, readNum } from '../statistics/num-check.js';

export const TEXT = {
  title: 'סכום של שני ריבועים', head: 'פתרו את המשוואה',
  label1: '1. מפתחים ומכנסים', line1: 'מפתחים את אגף שמאל ומכנסים:', zero: 'איבר שלא נשאר: כותבים בתיבה שלו [[0]]',
  label2: '2. הפתרונות',
  gen: 'פתחו כל ריבוע בנוסחה שלו, ואז כנסו',
  mid: 'האיבר האמצעי הוא פעמיים המכפלה של שני האיברים שבסוגריים',
};

function build(kind, p, v, key) {
  const a = Math.abs(p);
  const expr = `${sqStr(p)} ${kind === 'SUM' ? '+' : '-'} ${sqStr(-p)}`;
  const coefs = kind === 'SUM' ? [2, 0, 2 * a * a] : [0, 4 * p, 0];
  const N = kind === 'SUM' ? 2 * a * a + 2 * v * v : 4 * p * v;
  const roots = kind === 'SUM' ? [-v, v] : [v];
  return { key, kind, p, a, k: v, N, expr, coefs, roots, sig: `${kind}|${p}|${v}`, eq: `${expr} = ${num(N)}`, result: poly(coefs) };
}
export function make(r = Math.random, kind = 'SUM', key = 's1') {
  for (let t = 0; t < 400; t++) {
    const a = ri(r, 1, 6), p = pick(r, [a, -a]);
    if (kind === 'SUM') { const k = ri(r, 1, 9); if (2 * a * a + 2 * k * k > 200) continue; return build('SUM', p, k, key); }
    const m = nz(r, -9, 9); if (a * Math.abs(m) > 50) continue;
    return build('DIFF', p, m, key);
  }
  return build('SUM', 1, 2, key);
}
export const FIXED = [(key) => build('SUM', 1, 2, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['SUM', 'DIFF'], [3, 2]), make, 's'), FIXED); }

/* step 1: אx^2 + בx + ג */
export const PARTS1 = ['א', 'x^2 + ', 'ב', 'x + ', 'ג'];
export function msgs1(it, [va, vb, vc]) {
  const { kind, p, a, coefs: [A, B, C] } = it;
  const sum = kind === 'SUM';
  const out = [];
  const add = (t) => { if (!out.includes(t)) out.push(t); };
  const minus = minusSplit(sqCoefs(-p));
  if (va !== A) {
    if (sum && va === 0) add('בסכום [[x^2]] לא מתבטל, כי [[x^2 + x^2 = 2x^2]]');
    else if (va === 1) add('יש [[x^2]] בכל אחד מהריבועים');
    else if (!sum && va === 2) add(minus);
    else add(TEXT.gen);
  }
  if (vb !== B) {
    if (sum) add(`[[${2 * a}x]] ו-[[-${2 * a}x]] מתבטלים`);
    else if (vb === 0) add(minus);
    else if (Math.abs(vb) === 2 * a) add(minus); // the minus before the second bracket turns −2ax into +2ax (Fable 2026-12-19)
    else add(TEXT.gen);
  }
  if (vc !== C) {
    if (sum && vc === a * a) add(`גם [[${a}^2]] מופיע בשני הריבועים`);
    else if (sum && vc === 0) add('בסכום המספרים החופשיים מתחברים, לא מתבטלים');
    else if (!sum && vc === 2 * a * a) add(minus);
    else add(TEXT.gen);
  }
  return out;
}
export function check1(it, vals) {
  const vs = plus(vals);
  const res = checkBoxes(it.coefs, vs, () => '', ['תיבה א', 'תיבה ב', 'תיבה ג']);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  return { ok: res.ok, msgs: msgs1(it, vs.map(readNum)) };
}
export const solved1 = (it) => `[[${it.expr} = ${it.result}]]`;

/* step 2: the solutions */
export const rows2 = (it) => it.roots.map(() => ({ name: 'x =' }));
const names2 = (it) => (it.roots.length === 1 ? ['פתרון'] : ['פתרון הראשון', 'פתרון השני']);
export const valueAt = (it, x) => valAt(it.coefs, x);
export function extra2(it, v) {
  if (it.kind !== 'SUM') return null;
  if (it.k >= 2 && v === it.k * it.k) return 'זה הערך של [[x^2]], ומחפשים את [[x]]';
  if (v === it.N / 2) return `קודם מחסרים את [[${2 * it.a * it.a}]] משני האגפים`;
  return null;
}
export const check2 = (it, vals) => rootBoxes(it.roots, vals, (x) => valueAt(it, x), it.N, names2(it), (i, v) => extra2(it, v));
export const solved2 = (it) => (it.kind === 'SUM' ? `[[x = ${it.k}]] או [[x = -${it.k}]]` : `[[x = ${num(it.k)}]]`);

export function lesson(it) {
  const { k } = it;
  if (it.kind === 'SUM') {
    return `מפתחים: [[${it.expr} = ${it.result}]], ואז [[2x^2 = ${2 * k * k}]], כלומר [[x^2 = ${k * k}]], ולכן [[x = ${k}]] או [[x = -${k}]]`;
  }
  return `[[${it.expr} = ${it.result}]]: כאן [[x^2]] מתבטל, ולכן יש פתרון אחד, [[x = ${num(k)}]]`;
}
