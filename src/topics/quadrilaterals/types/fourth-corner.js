/* qtype qd-4-1-d "הקודקוד הרביעי": A, B, C on dot paper. Step 1: the place of D that makes ABCD, in this order, a parallelogram (both pairs of sides
   parallel; whole numbers). Step 2: ∢B is given (rounded) → ∢D and ∢A. Pure, no React; the paper: src/components/graph/GraphStep.jsx, look 'dots'. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkNums, noAngle } from './qd-kit.js';
import { WIN, SPOTS, N, angleAt, arc, clear90, cross, cuts, dash, fits, onLine, point, poly, sq, plus, vec, walk, within } from './g1-kit.js';

export const TEXT = {
  title: 'הקודקוד הרביעי', label1: '1. איפה הקודקוד הרביעי?', label2: '2. הזוויות של המקבילית',
  lesson: 'במקבילית צלעות נגדיות הן אותו צעד בדיוק: אותו אורך ואותו כיוון. לכן הזוויות הנגדיות שוות',
};
const par = (a, b, c, d) => cross(vec(a, b), vec(c, d)) === 0;
/** ABCD in this order is a parallelogram: both pairs of opposite sides are parallel, and the four points do not stand on one line */
export const isPara = (A, B, C, D) => !onLine(D, A, B) && !onLine(D, B, C) && par(A, B, D, C) && par(B, C, A, D);

/** what is wrong with D, the first that is true → { note } (no quadrilateral at all) or { msg } */
export function fault({ A, B, C }, D) {
  const three = [['A', 'B', A, B], ['B', 'C', B, C], ['A', 'C', A, C]].find(([, , p, q]) => onLine(D, p, q));
  if (three) return { empty: true, note: `${N('D')} על הישר ${N(three[0] + three[1])}, ושלושה קודקודים על ישר אחד לא יוצרים מרובע. הזיזו את ${N('D')}` };
  const bad = { p: D, i: 0 };
  if (isPara(A, B, D, C) || isPara(A, C, B, D)) return { msg: `הנקודות יוצרות מקבילית, אבל בסדר אחר. כאן ${N('D')} מתחברת אל ${N('C')} ואל ${N('A')}, והצלעות נחתכות`, bad };
  const x = cuts(A, B, C, D) ? ['AB', 'CD'] : cuts(B, C, D, A) ? ['BC', 'DA'] : null;
  if (x) return { msg: `הצלעות ${N(x[0])} ו-${N(x[1])} חותכות זו את זו, וזה לא מרובע`, bad };
  const one = par(B, C, A, D) ? ['AD', 'BC'] : par(A, B, D, C) ? ['AB', 'CD'] : null;
  if (one) return { msg: `רק הצלעות ${N(one[0])} ו-${N(one[1])} מקבילות. במקבילית יש שני זוגות של צלעות מקבילות`, bad };
  return { msg: `מ-${N('A')} אל ${N('D')} הולכים ${walk(vec(A, D))}, ומ-${N('B')} אל ${N('C')} הולכים אחרת`, bad };
}
export const check = (it, D) => (isPara(it.A, it.B, it.C, D) ? { ok: true } : fault(it, D));

export const given = (it) => [poly('half', [it.A, it.B, it.C], false), point(it.A, 'A'), point(it.B, 'B'), point(it.C, 'C')];
/** D joined to C and to A: exactly the sides the student's own point gives */
export const own = (it, D) => (D ? [poly('own2', [it.C, D, it.A], false), point(D, 'D')] : []);
/** the finished parallelogram; the same step twice (dashed, unless a side lies on the rows and would be covered), then the given angle and the asked ones */
export function drawn(it, k) {
  const turn = (p, q) => (it.turn ? [p[0], q[1]] : [q[0], p[1]]), { A, B, C, D } = it;
  return [
    poly('para', [A, B, C, D]), ...(!it.steps ? [] : [dash('walk', [B, turn(B, C), C]), dash('walk', [A, turn(A, D), D])]),
    ...(k ? [arc(B, A, C), ...(k > 1 ? [arc(D, C, A), arc(A, B, D, 0.6)] : [])] : []), point(D, 'D'),
  ];
}
/** k = 0 until step 1 is over, 1 while the angles are asked, 2 at the end */
export const step1 = (it, k = 0) => ({
  label: TEXT.label1, ask: `סמנו את ${N('D')} כך ש-${N('ABCD')}, בסדר הזה, תהיה מקבילית`, look: 'dots', win: WIN, n: 1, clearNote: 'all', given: given(it), own: ([D]) => own(it, D),
  check: ([D]) => check(it, D), answer: [it.D], after: () => drawn(it, k), solved: `מ-${N('A')} אל ${N('D')} הולכים ${walk(vec(it.B, it.C))}, בדיוק כמו מ-${N('B')} אל ${N('C')}`,
});

export function angles(it) {
  const { b } = it, a = 180 - b;
  return checkNums(it, 2, {
    answers: [b, a], names: ['זווית [[D]]', 'זווית [[A]]'],
    msg: (i, v) => {
      const no = noAngle(v); if (no) return 'במקבילית כל זווית גדולה מ-[[0°]] וקטנה מ-[[180°]]';
      if (i === 0) return v === a ? '[[∢D]] ו-[[∢B]] הן זוויות נגדיות, לא סמוכות' : 'במקבילית זוויות נגדיות שוות, ו-[[∢D]] נמצאת מול [[∢B]]';
      return v === b ? '[[∢A]] ו-[[∢B]] הן זוויות סמוכות, לא נגדיות' : 'זוויות סמוכות במקבילית משלימות זו את זו ל-[[180°]]';
    },
  });
}
export function card(key, kind, A, B, C, turn = false) {
  const D = plus(A, vec(B, C)), b = Math.round(angleAt(B, A, C)), v = vec(B, C);
  const w = vec(A, B), it = { key, kind, A, B, C, D, b, turn, flat: !v[0] || !v[1], steps: !!(v[0] && v[1] && w[0] && w[1]), sig: `${A}-${B}-${C}` };
  it.ask2 = `במקבילית הזאת [[∢B ≈ ${b}°]] (מעוגל למעלות שלמות). מצאו את [[∢D]] ואת [[∢A]]`;
  it.check2 = angles(it);
  it.solved2 = `[[∢D ≈ ${b}°]] כי היא נגדית ל-[[∢B]], והזווית הסמוכה היא [[∢A ≈ ${180 - b}°]]`;
  return it;
}
/** a parallelogram that is easy to read, with every letter in a clear place; no exact 45° / 135°, because the text says "≈" */
export function okCard(it) {
  const { A, B, C, D } = it, ab = sq(A, B), bc = sq(B, C), t = Math.sqrt(ab / bc), g = angleAt(B, A, C);
  if (![A, B, C, D].every((p) => within(p, 1)) || Math.min(ab, bc) < 4 || Math.abs(cross(vec(B, A), vec(B, C))) < 6) return false;
  if (g < 32 || g > 148 || !clear90(g) || Math.abs(g - 45) < 1e-6 || Math.abs(g - 135) < 1e-6 || (ab !== bc && Math.abs(t - 1) < 0.06)) return false;
  return fits(given(it)) && [0, 1, 2].every((k) => fits([...given(it), ...drawn(it, k)], [D])) && fits([...given(it), ...own(it, D)], [D]);
}
export const HIS = [[1, 3], [4, 1], [8, 4]];                       // from B to C: 4 to the right and 3 up
const near = Array.from({ length: 81 }, (_, i) => [(i % 9) - 4, Math.floor(i / 9) - 4]).filter(([x, y]) => x || y);
const FLAT = near.filter(([x, y]) => !x || !y), TILT = near.filter(([x, y]) => x && y);
export function make(r, kind, key) {
  if (kind === 'his') { for (const t of [false, true]) { const it = card(key, kind, ...HIS, t); if (okCard(it)) return it; } }
  for (;;) {
    const B = pick(r, SPOTS), it = card(key, kind, plus(B, pick(r, near)), B, plus(B, pick(r, kind === 'flat' ? FLAT : TILT)), r() < 0.5);
    if (okCard(it)) return it;
  }
}
/** his own example first; BC lies flat or upright in 1 card of 5 */
export function makeDeck(r = Math.random) {
  const next = bag(r, ['tilt', 'flat'], [4, 1]); let first = true;
  return deckOf(r, () => { const k = first ? 'his' : next(); first = false; return k; }, make, 'fc');
}
