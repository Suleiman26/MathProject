/* qtype tri-3-7-f "הגובה שבחוץ": an obtuse triangle on dot paper. Step 1: the place where the altitude from A meets the line BC (outside in 2 of 3).
   Step 2: where the altitude from C meets the line AB. Judged in whole numbers. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { WIN, SPOTS, LETTERS, N, across, angleAt, cross, dash, degText, dot, fits, onLine, point, poly, sq, square, vec, within } from './dots.js';

export const TEXT = {
  title: 'הגובה שבחוץ', label1: '1. איפה הגובה נופל?', label2: '2. הגובה מקודקוד אחר',
  head: 'במשולש קהה זווית הגובה יכול ליפול על ההמשך של הצלע',
  lesson: 'במשולש קהה זווית שני גבהים נופלים מחוץ למשולש, ורק הגובה מהזווית הקהה נופל בתוכו',
};
/** the foot of the altitude from p to the line qr (exact fractions of whole numbers) */
export function foot(p, q, r) { const d = vec(q, r), t = dot(vec(q, p), d) / dot(d, d); return { t, at: [q[0] + t * d[0], q[1] + t * d[1]] }; }
const whole = (p) => p.every(Number.isInteger);
/** where the obtuse angle is: 'A' | 'B' | 'C' | null (100° or more, the others 15° or more) */
export function obtuse(T) {
  const g = { A: angleAt(T.A, T.B, T.C), B: angleAt(T.B, T.A, T.C), C: angleAt(T.C, T.A, T.B) }, big = Object.keys(g).find((k) => g[k] >= 100);
  return big && Object.values(g).every((x) => x >= 15) ? big : null;
}
export function okTriangle(A, B, C) {
  if (!cross(vec(A, B), vec(A, C))) return null;
  const T = { A, B, C }, at = obtuse(T); if (!at) return null;
  const h = foot(A, B, C), k = foot(C, A, B), s = [sq(A, B), sq(B, C), sq(A, C)].map(Math.sqrt);
  if (!whole(h.at) || !within(h.at, 1) || !within(k.at, 0.3)) return null;
  if (Math.min(...s) < 2.8 || sq(A, h.at) < 4 || sq(C, k.at) < 2.2 || Math.abs(cross(vec(A, B), vec(A, C))) < 8) return null;   // nothing too small to see
  if (Math.min(sq(k.at, A), sq(k.at, B)) < 0.8) return null;                                      // the second foot is clearly beyond the end, or clearly inside
  return { at, H: h.at, K: k.at, flat: B[1] === C[1] ? 'flat' : B[0] === C[0] ? 'up' : 'tilt' };
}
/** the answer of step 2, from the place of the foot on the line AB */
export const whereK = (A, B, C) => { const { t } = foot(C, A, B); return t < 0 ? 'A' : t > 1 ? 'B' : 'in'; };

const given = (it) => { const [a, b, c] = it.l; return [dash('ext', across(it.B, it.C)), poly('tri', [it.A, it.B, it.C]), point(it.A, a), point(it.B, b), point(it.C, c)]; };
export function drawn(it, H, over, second) {
  if (!H) return [];
  const same = (p, q) => p[0] === q[0] && p[1] === q[1], far = sq(H, it.B) > sq(H, it.C) ? it.B : it.C;
  return [
    ...(second ? [...(whereK(it.A, it.B, it.C) === 'in' ? [] : [dash('ext', [whereK(it.A, it.B, it.C) === 'A' ? it.A : it.B, it.K])]), poly('alt2', [it.C, it.K], false), square(it.K, it.C, sq(it.K, it.A) > sq(it.K, it.B) ? it.A : it.B)] : []),
    ...(same(H, it.A) ? [] : [poly('alt', [it.A, H], false)]), ...(over ? [square(H, it.A, far)] : []), point(H, 'H'),
  ];
}
export function check(it, H) {
  const [a, b, c] = it.l, bc = N(b + c), d = vec(it.B, it.C), up = vec(it.A, H);
  if (!onLine(H, it.B, it.C)) return { msg: `${N('H')} צריכה להיות על הישר ${bc}, כי הגובה מגיע אל הישר הזה`, bad: { p: H, i: 0 } };
  if (dot(up, d) === 0) return { ok: true };
  const far = sq(H, it.B) > sq(H, it.C) ? it.B : it.C;   // the angle the student sees at H, on the longer side
  return { msg: `${N(`${a}H`)} לא מאונך לישר ${bc}, כי ${N(`∢${a}H${far === it.B ? b : c} = ${degText(angleAt(H, it.A, far))}`)}`, bad: { p: H, i: 0 } };
}
export const step1 = (it, second) => ({
  label: TEXT.label1, ask: it.ask1, look: 'dots', win: WIN, n: 1, clearNote: 'all', given: given(it), own: ([H]) => drawn(it, H), check: ([H]) => check(it, H), answer: [it.H],
  after: ([H]) => drawn(it, H, true, second), solved: it.solved1,
});
export function card(r, key, T, l) {
  const { at, H, K, flat } = okTriangle(...T), [A, B, C] = T, [a, b, c] = l, ab = N(a + b), L = { A: a, B: b, C: c }, right = whereK(A, B, C);
  const opts = [{ key: 'in', text: 'על הצלע עצמה' }, { key: 'A', text: `מעבר ל-${N(a)}` }, { key: 'B', text: `מעבר ל-${N(b)}` }];
  const why = right === 'in' ? `הזוויות ליד ${N(a)} וליד ${N(b)} חדות, ולכן הגובה נופל על הצלע` : `הזווית ליד ${N(L[right])} קהה, ולכן הגובה נופל מעבר ל-${N(L[right])}`;
  return {
    key, at, A, B, C, H, K, l, flat, sig: `${A}-${B}-${C}`,
    ask1: `סמנו את ${N('H')}: הנקודה שבה הגובה מ-${N(a)} פוגש את הישר ${N(b + c)}`,
    solved1: at === 'A' ? `הזוויות ליד ${N(b)} וליד ${N(c)} חדות, ולכן ${N('H')} על הצלע ${N(b + c)}` : `הזווית ליד ${N(L[at])} קהה, ולכן ${N('H')} על ההמשך, מעבר ל-${N(L[at])}`,
    two: { ask: `ואיפה הגובה מ-${N(c)} פוגש את הישר ${ab}?`, opts: shuffle(r, opts), right, wrong: () => why, why },
  };
}
/** a triangle with the obtuse angle where it is wanted: drawn by lot until one fits (368 triangles or more of every kind; its letters have a clear place) */
export function make(r, kind, key) {
  const [at, lie] = kind.split('-');
  for (;;) {
    const T = lie === 'tilt' ? [pick(r, SPOTS), pick(r, SPOTS), pick(r, SPOTS)] : (() => { const B = pick(r, SPOTS), C = pick(r, SPOTS); return [pick(r, SPOTS), B, r() < 0.5 ? [C[0], B[1]] : [B[0], C[1]]]; })();
    if (!T.every((p) => within(p, 0.5))) continue;
    const t = okTriangle(...T); if (!t || t.at !== at || (t.flat === 'tilt') !== (lie === 'tilt')) continue;
    const it = card(r, key, T, pick(r, LETTERS));
    if (fits([...given(it), ...drawn(it, it.H, true, true)], [it.H])) return it;
  }
}
/** the first exercise: a flat side and a foot outside; a tilted side in 1 card of 4 */
export function makeDeck(r = Math.random) {
  const at = bag(r, ['A', 'B', 'C']), lie = bag(r, ['flat', 'flat', 'flat', 'tilt']); let first = true;
  return deckOf(r, () => { const k = `${first ? pick(r, ['B', 'C']) : at()}-${first ? 'flat' : lie()}`; first = false; return k; }, make, 'ho');
}
