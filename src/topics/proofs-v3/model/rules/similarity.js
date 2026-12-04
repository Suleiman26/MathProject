/* Proofs v3 · checking rules for grade 8 chapter 5 "דמיון משולשים" (content/g8/similarity.js).
   Grade 8 learns ONE similarity theorem: ז.ז (docs/proofs/ministry-theorems.md N2; no צ.ז.צ / צ.צ.צ similarity in
   middle school). Each rule proves its claim from `known` (the given + the lines written so far); the drawing only
   names which angle is which (∢DAE is ∢BAC when D lies on AB and E on AC).

   aa         two pairs of matching angles known equal  →  △ABC ∼ △DEF (in that vertex order)
              (an equality, or two given values: ∢A = 40° and ∢D = 40°)
   sim-def    △ABC ∼ △DEF known  →  two matching angles are equal (∢B = ∢E), or the side ratio (as sim-ratio)
   sim-ratio  △ABC ∼ △DEF known  →  AB/DE = BC/EF (= CA/FD): every pair is a side of one triangle over its matching
              side in the other, all in the same direction, at least two different pairs */
import { eq, val } from '../claims.js';
import { segKey } from '../../../proofs/core.js';

/* two angles known equal: written as an equality, or as two given values that are the same number */
function angEqKnown(known, x, y, fig, h) {
  if (h.isKnown(known, eq(x, y), fig)) return true;
  return known.some((k) => k.k === 'val' && k.x.t === 'ang' && h.same(val(x, k.v, k.u), k, fig) && h.isKnown(known, val(y, k.v, k.u), fig));
}

/* the side pairs of a similarity △abc ∼ △def: [[side of the first, its matching side of the second]…] (segment keys) */
function sidePairs(g) {
  const a = [...g.a], b = [...g.b], out = [];
  for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; out.push([segKey(a[i] + a[j]), segKey(b[i] + b[j])]); }
  return out;
}
/* the ratio claim talks about matching sides of the similarity g, every pair in the same direction */
function ratioOf(g, c) {
  if (!c.pairs || c.pairs.length < 2) return false;
  const S = sidePairs(g);
  const P = c.pairs.map(([x, y]) => [segKey(x), segKey(y)]);
  if (new Set(P.map((p) => p.join('/'))).size !== P.length) return false;           // the same pair twice says nothing
  const fwd = P.every(([x, y]) => S.some(([s, t]) => s === x && t === y));
  const back = P.every(([x, y]) => S.some(([s, t]) => t === x && s === y));
  return fwd || back;
}
const sims = (known) => known.filter((k) => k.k === 'sim');

export default {
  aa: (c, known, fig, facts, h) => {
    if (c.k !== 'sim') return false;
    const { angles } = h.pairsOf(c);
    return angles.filter((x) => angEqKnown(known, x.x, x.y, fig, h)).length >= 2;
  },
  'sim-def': (c, known, fig, facts, h) => {
    if (c.k === 'ratio') return sims(known).some((g) => ratioOf(g, c));
    if (c.k !== 'eq' || c.x.t !== 'ang' || c.y.t !== 'ang') return false;
    return sims(known).some((g) => h.pairsOf(g).angles.some((x) => h.same(x, c, fig)));
  },
  'sim-ratio': (c, known) => c.k === 'ratio' && sims(known).some((g) => ratioOf(g, c)),
};
