/* Proofs v3 · checking rules for grade 9 chapter 10 "התיכון ליתר במשולש ישר זווית" (content/g9/median-hyp.js).
   Wording: docs/proofs/ministry-theorems.md F4 / F5 [ת]. Each rule proves its claim from `known` (the given + the lines
   so far); the drawing only says where a point lies (M on AB) and which angle is which (∢KCL is ∢ACB when K lies on CA).

   med-hyp       F4: in the triangle X A B, the right angle at X known, and M known to be the middle of AB (M אמצע AB,
                 AM = MB, or XM a known median) → XM = ½AB, XM = AM (= MB), XM = YM when Y also sees AB at a known right
                 angle, or XM = v when AB = 2v / AM = v is known. A segment known equal to XM (KL = CM) may stand in its
                 place: "KL = CM = ½AB" is the theorem used once on a known equality.
   med-hyp-conv  F5 (משפט הפוך): M known to be the middle of AB, and the median XM known to be half of AB (XM = ½AB,
                 XM = AM / MB, or the lengths) → the angle at X is right: ∢AXB = 90°, or △XAB ישר זווית.

   "Right angle known at X" = a known value 90° of ∢AXB (under any name), or a known ⊥ of the lines XA and XB. */
import { eq, seg, mid, half } from '../claims.js';
import { inside, onLine, along, angOf, aKey, corner, valOf, near, segKey } from './trapezoid.js';
import { segClasses, lenKnown } from './rectangle.js';

const pts = (fig) => Object.keys(fig.points);
const segEq = (a, b) => eq(seg(a), seg(b));

/** X, A, B make a real triangle (X off the line AB). */
const triOk = (fig, X, A, B) => new Set([X, A, B]).size === 3 && fig.points[X] && fig.points[A] && fig.points[B] && !onLine(fig, X, A + B);

/** M is known to be the middle of the segment AB: "M אמצע AB", the two halves known equal, or a known median ending at M. */
export function midKnown(known, fig, M, s, h) {
  if (!inside(fig, M, s)) return false;
  if (h.isKnown(known, mid(M, s), fig) || h.isKnown(known, segEq(s[0] + M, M + s[1]), fig)) return true;
  return known.some((k) => k.k === 'median' && k.s[1] === M && k.t.includes(s[0]) && k.t.includes(s[1]) && k.t.includes(k.s[0]));
}
/** The angle AXB is known to be right: a known 90° (any name of it), or a known ⊥ along its two arms. */
export function rightAt(known, fig, X, A, B) {
  const a = corner(A, X, B), v = valOf(known, fig, a);
  if (v != null) return near(v, 90);
  return known.some((k) => k.k === 'perp' && ((along(fig, k.x, X + A) && along(fig, k.y, X + B)) || (along(fig, k.x, X + B) && along(fig, k.y, X + A))));
}
/** Every segment AB with a known middle M: [{ A, B, M }]. */
function hyps(known, fig, h) {
  const P = pts(fig), out = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (const M of P) {
    const s = P[i] + P[j];
    if (M !== P[i] && M !== P[j] && midKnown(known, fig, M, s, h)) out.push({ A: P[i], B: P[j], M });
  }
  return out;
}
/** The medians the theorem makes half of AB: XM with the right angle at X known. */
const medians = (known, fig, { A, B, M }) => pts(fig).filter((X) => triOk(fig, X, A, B) && rightAt(known, fig, X, A, B)).map((X) => X + M);

export default {
  'med-hyp': (c, known, fig, facts, h) => {
    const same = segClasses(known);
    const isSeg = (x) => x && x.t === 'seg';
    for (const H of hyps(known, fig, h)) {
      const meds = medians(known, fig, H);
      if (!meds.length) continue;
      const hyp = H.A + H.B, halves = [H.A + H.M, H.M + H.B];
      const medLike = (s) => meds.some((m) => segKey(m) === segKey(s) || same(m, s));
      const halfLike = (s) => medLike(s) || halves.some((x) => segKey(x) === segKey(s) || same(x, s));
      if (c.k === 'half' && isSeg(c.x) && isSeg(c.y)) { if (segKey(c.y.p) === segKey(hyp) && medLike(c.x.p)) return true; continue; }
      if (c.k === 'eq' && isSeg(c.x) && isSeg(c.y) && c.v == null) {
        const [u, w] = [c.x.p, c.y.p];
        if (segKey(u) === segKey(w)) continue;
        if ((medLike(u) && halfLike(w)) || (medLike(w) && halfLike(u))) return true;
        continue;
      }
      if (c.k === 'val' && isSeg(c.x) && medLike(c.x.p)) {
        const ab = lenKnown(known, hyp);
        if (ab != null && near(ab, 2 * c.v)) return true;
        if (halves.some((x) => { const v = lenKnown(known, x); return v != null && near(v, c.v); })) return true;
      }
    }
    return false;
  },
  'med-hyp-conv': (c, known, fig, facts, h) => {
    const same = segClasses(known);
    /** The median XM to AB is known to be half of AB. */
    const halfKnown = (X, { A, B, M }) => {
      const xm = X + M, hyp = A + B;
      if (h.isKnown(known, half(seg(xm), seg(hyp)), fig)) return true;
      if (known.some((k) => k.k === 'half' && k.x.t === 'seg' && k.y.t === 'seg' && segKey(k.y.p) === segKey(hyp) && same(k.x.p, xm))) return true;
      if (same(xm, A + M) || same(xm, M + B)) return true;
      const v = lenKnown(known, xm), ab = lenKnown(known, hyp);
      return v != null && ab != null && near(2 * v, ab);
    };
    const works = (X, A, B) => triOk(fig, X, A, B) && hyps(known, fig, h).some((H) => ((H.A === A && H.B === B) || (H.A === B && H.B === A)) && halfKnown(X, H));
    if (c.k === 'val' && c.x.t === 'ang' && near(c.v, 90) && c.u === '°') {
      const a = angOf(fig, c.x), k0 = a && aKey(fig, a);
      if (!k0) return false;
      const X = a.v, P = pts(fig).filter((q) => q !== X);
      for (const A of P) for (const B of P) if (A < B && aKey(fig, corner(A, X, B)) === k0 && works(X, A, B)) return true;
      return false;
    }
    if (c.k === 'shape' && c.kind === 'right-tri' && c.p.length === 3) {
      const p = [...c.p];
      return [0, 1, 2].some((i) => works(p[i], p[(i + 1) % 3], p[(i + 2) % 3]));
    }
    return false;
  },
};
