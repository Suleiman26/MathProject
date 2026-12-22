/* "בנו את הפרבולה" (qtypes ineq-4-1-d), chapter "4. אי-שוויון ריבועי" (plan-graph.md G4 + Fable): from the solution back to the parabola.
     1 the solution of f(x) < 0 is given: mark the two roots on the x axis and choose ישרה / הפוכה (shared graph step: `rail`, `toggle`). After a wrong
       check the student's OWN range is coloured and named   2 the same two roots with a NEW solution: which formula? (so it cannot be read off step 1)
   Roots: whole, −5..5, never 0, never opposite, at least 2 apart. "<" ">" "≤" "≥" and inside / outside equally often. The y axis has no numbers: a sketch.
   Pure logic, no React. Tests: node --test src/topics/inequalities/build-parabola.test.mjs */
import { pick, shuffle, bag, deckOf, withFixed } from './iq-kit.js';
import { factor } from '../new/core.js';

export const TEXT = {
  title: 'בנו את הפרבולה', label1: 'בניית הפרבולה', label2: 'אותם שורשים, פתרון אחר', up: 'ישרה', down: 'הפוכה',
  ask1: 'סמנו את שתי נקודות החיתוך עם ציר ה-[[x]], ובחרו: ישרה או הפוכה',
  lesson: 'השורשים הם הקצוות של הפתרון. הסימן של אי-השוויון, יחד עם מקום הפתרון (בין השורשים או משני צדיהם), קובע אם הפרבולה ישרה או הפוכה',
};
const OPS = ['<', '<=', '>', '>='], WINS = [[-5, 6], [-6, 5]];
/** a parabola that opens up is below the axis between its roots */
export const upFor = (op, inside) => op.startsWith('<') === inside;
export const range = (r1, r2, op, inside) => { const s = op.length > 1 ? '<=' : '<', g = op.length > 1 ? '>=' : '>'; return inside ? `[[${r1} ${s} x ${s} ${r2}]]` : `[[x ${s} ${r1}]] או [[x ${g} ${r2}]]`; };
const product = (r1, r2) => factor(-r1) + factor(-r2);

export function card(roots, X, op, inside, op2, inside2, r, key) {
  const [r1, r2] = roots, opts = [['right', upFor(op2, inside2), r1, r2], ['dir', !upFor(op2, inside2), r1, r2], ['sign', upFor(op2, inside2), -r1, -r2], ['both', !upFor(op2, inside2), -r1, -r2]];
  return {
    key, roots, win: [X, [-4, 4]], op, inside, up: upFor(op, inside), op2, inside2, up2: upFor(op2, inside2), still: r1 + r2 > 0 ? 'left' : 'right',
    opts: shuffle(r, opts.map(([k, up, a, b]) => ({ key: k, up, a, b, text: `[[${up ? '' : '-'}${product(a, b)}]]` }))), sig: `${roots}|${op}|${inside}|${op2}|${inside2}`,
  };
}
const okRoots = (r1, r2, [x0, x1]) => r1 && r2 && r1 + r2 && r2 - r1 >= 2 && r1 > x0 && r2 < x1 && r1 + r2 !== x0 + x1;
export function make(r = Math.random, kind = 'in', key = 'b1') {
  for (;;) {
    const X = pick(r, WINS), r1 = pick(r, [-5, -4, -3, -2, -1, 1, 2, 3]), r2 = pick(r, [-3, -2, -1, 1, 2, 3, 4, 5]), op = pick(r, OPS), inside = kind === 'in';
    /* a coin: does step 2 turn the parabola over? The same shape again needs another sign, else it is the same goal */
    const turn = r() < 0.5, op2 = pick(r, turn ? OPS : OPS.filter((o) => o !== op)), inside2 = upFor(op2, true) === (upFor(op, inside) !== turn);
    if (okRoots(r1, r2, X)) return card([r1, r2], X, op, inside, op2, inside2, r, key);
  }
}
/** his two goals: f(x) < 0 between −2 and 3, then f(x) < 0 on both sides of the same roots */
export const FIXED = (r) => (key) => card([-2, 3], WINS[0], '<', true, '<', false, r, key);
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, ['in', 'out'], [5, 5]), make, 'b'), [FIXED(r)]);

export const goal = (it) => `בנו פרבולה שבה הפתרון של [[f(x) ${it.op} 0]] הוא ${range(...it.roots, it.op, it.inside)}`;
/* step 1. The height of the sketch says nothing: every parabola is drawn 3 units deep */
export const shape = ([r1, r2], up) => ({ kind: 'para', h: (r1 + r2) / 2, k: up ? -3 : 3, a: ((up ? 1 : -1) * 12) / (r2 - r1) ** 2 });
const rootsOf = (pts) => pts.map((p) => p[0]).sort((a, b) => a - b);
/** where f(x) op 0 for these roots: the piece(s) of the parabola, and under them the thick band(s) on the axis */
export function parts([r1, r2], up, op, [x0, x1], tone) {
  const s = shape([r1, r2], up), on = upFor(op, true) === up ? [[r1, r2]] : [[x0, r1], [r2, x1]];
  return on.flatMap(([from, to]) => [{ ...s, from, to, tone }, { kind: 'poly', tone: tone.replace('part', 'band'), pts: [[from, 0], [to, 0]] }]);
}
export const mine = (it, roots, up) => range(...roots, it.op, upFor(it.op, true) === up);
export const step1 = (it) => ({
  label: TEXT.label1, ask: TEXT.ask1, look: 'mini', still: it.still, win: it.win, n: 2, rail: true, toggle: [TEXT.up, TEXT.down], up: it.up, hollow: it.op.length === 1, answer: it.roots.map((x) => [x, 0]),
  own: (pts, up) => { const l = pts.filter(Boolean); return l.length === 2 && typeof up === 'boolean' ? [{ ...shape(rootsOf(l), up), tone: 'own' }] : []; },
  check: (pts, up) => { const l = rootsOf(pts); return up === it.up && l.join() === it.roots.join() ? { ok: true } : { msg: `בפרבולה שבדקתם [[f(x) ${it.op} 0]] כאשר ${mine(it, l, up)}`, bad: { line: true } }; },
  missed: (pts, up) => parts(rootsOf(pts), up, it.op, it.win[0], 'part-bad'),
  after: (pts, up) => [{ ...shape(it.roots, up ?? it.up), tone: 'given' }, ...parts(it.roots, it.up, it.op, it.win[0], 'part')],
  solved: `הפרבולה ${it.up ? 'ישרה' : 'הפוכה'}, ו-[[f(x) ${it.op} 0]] ${it.inside ? 'בין השורשים' : 'משני צדי השורשים'}`,
});
/* step 2 */
export const intro2 = (it) => `עכשיו רוצים שהפתרון של [[f(x) ${it.op2} 0]] יהיה ${range(...it.roots, it.op2, it.inside2)}`;
export const ask2 = 'איזו פונקציה [[f(x)]] מתאימה?';
export function wrong2(it, said) {
  const o = it.opts.find((q) => q.key === said);
  if (said !== 'dir') return `הביטוי ${o.text} מתאפס כאשר [[x = ${o.a}]] או [[x = ${o.b}]]`;
  return `הפרבולה של ${o.text} ${o.up ? 'ישרה' : 'הפוכה'}, ושם [[f(x) ${it.op2} 0]] ${it.inside2 ? 'משני צדי השורשים' : 'בין השורשים'}`;
}
export const why2 = (it) => `השורשים הם [[${it.roots.join(', ')}]], והפרבולה ${it.up2 ? 'ישרה' : 'הפוכה'}: לפני הסוגריים ${it.up2 ? 'אין מינוס' : 'יש מינוס'}`;
