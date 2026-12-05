/* Proofs v3: the logic of one proof line. Pure.
   `justifies(reason, claim, known, fig)` says whether a reason really proves a claim from what is already known
   (the given facts + the lines written so far). The screens use it to accept a line in any honest order (לבד, exam)
   and to name a mistake; the content test uses it to prove every line of every chapter. */
import { key, same, marksOf, angPart, eq, seg, ang } from './claims.js';
import { angKey, segKey } from '../../proofs/core.js';
import { holds, measure as holdsAngle } from './geo-check.js';
import { sub, dot } from '../../new/chapters/geometry/geo.js';
import { RULES } from './rules/index.js';
import { pairKind } from './rules/trapezoid.js';

const angNameOf = (a) => `${a.r[0]}${a.v}${a.r[1]}`;
const isKnown = (known, c, fig) => known.some((k) => same(k, c, fig));

/** The matching of a congruence as the equal parts: sides [[AB, DE]…] and angles [[∢A, ∢D]…] (as claims). */
export function pairsOf(c) {
  const a = [...c.a], b = [...c.b], sides = [], angles = [];
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3, h = (i + 2) % 3;
    sides.push(eq(seg(a[i] + a[j]), seg(b[i] + b[j])));                    // the side from corner i to corner i+1
    angles.push(eq(ang(a[h] + a[i] + a[j]), ang(b[h] + b[i] + b[j])));     // the angle at corner i
  }
  return { sides, angles };
}

/** Which congruence theorems the known lines allow for the congruence c: { sas, asa, sss, sides, angles, … }.
    sides[i] = side i–(i+1) known equal; angles[i] = the angle at corner i known equal. */
export function congConditions(c, known, fig) {
  const { sides, angles } = pairsOf(c);
  const S = sides.map((x) => isKnown(known, x, fig)), A = angles.map((x) => isKnown(known, x, fig));
  const i3 = [0, 1, 2];
  // SAS at corner i: the angle at i and the two sides touching i (side i-1→i is index i-1, side i→i+1 is index i)
  const sas = i3.some((i) => A[i] && S[i] && S[(i + 2) % 3]);
  // ASA on side i (corners i and i+1)
  const asa = i3.some((i) => S[i] && A[i] && A[(i + 1) % 3]);
  const sss = S.every(Boolean);
  // hypotenuse-leg: the right angles at corner i (known equal, 90° on the drawing), the hypotenuse (opposite i) and one leg
  const right = (i) => { try { return Math.abs(holdsAngle(fig, angles[i].x) - 90) < 1e-6; } catch { return false; } };
  const hl = i3.some((i) => A[i] && right(i) && S[(i + 1) % 3] && (S[i] || S[(i + 2) % 3]));
  const nS = S.filter(Boolean).length, nA = A.filter(Boolean).length;
  return { sas, asa, sss, hl, nS, nA, S, A };
}

/** Is the equality c two matching parts of the congruence g (in either direction)? */
export function corresponds(g, c, fig) {
  if (!g || (g.k !== 'cong') || c.k !== 'eq') return false;
  const { sides, angles } = pairsOf(g);
  return [...sides, ...angles].some((x) => same(x, c, fig));
}

const P = (fig, q) => fig.points[q];
/* two rays from one vertex that point opposite ways (a straight line through the vertex) */
const opposite = (fig, v, p, q) => { const a = sub(P(fig, p), P(fig, v)), b = sub(P(fig, q), P(fig, v)); return dot(a, b) < -0.999999 * Math.hypot(...a) * Math.hypot(...b); };

/** Does `reason` prove `claim` from `known` (claims: the facts + the lines so far) on this figure? `facts` = the given
    alone ("נתון" must be written in the question, not proven on the way). */
export function justifies(reason, claim, known, fig, facts) {
  const c = claim;
  switch (reason) {
    case 'given': return isKnown(facts || known, c, fig);       // only what the question says
    case 'midpoint': case 'bisector': case 'median': {
      const kind = { midpoint: 'mid', bisector: 'bis', median: 'median' }[reason];
      // the definition used backwards (fix-list 35): the two halves known equal → "AD חוצה את ∢BAC", "AD תיכון לצלע
      // BC", "D אמצע BC" (the drawing only says which parts are the halves)
      if (c.k === kind) return marksOf(c, fig).some((g) => (g.type === 'seg' || g.type === 'ang') && isKnown(known, eq(...g.parts.map((p) => (typeof p === 'string' ? seg(p) : ang(angNameOf(p))))), fig));
      return known.filter((k) => k.k === kind).some((k) => marksOf(k, fig).some((g) => same(eq(...g.parts.map((p) => (typeof p === 'string' ? seg(p) : ang(angNameOf(p))))), c, fig)));
    }
    case 'altitude': {
      if (c.k !== 'eq' || c.x.t !== 'ang' || !known.some((k) => k.k === 'alt')) return false;
      return known.filter((k) => k.k === 'alt').some((k) => {
        const d = k.s[1], foot = (x) => angPart(fig, x.p).v === d;
        return foot(c.x) && foot(c.y) && holds(fig, eq(c.x, c.y, 90));
      });
    }
    case 'common-side': return c.k === 'eq' && c.x.t === 'seg' && c.y.t === 'seg' && segKey(c.x.p) === segKey(c.y.p);
    case 'common-angle': return c.k === 'eq' && c.x.t === 'ang' && c.y.t === 'ang' && angKey(fig, angPart(fig, c.x.p)) === angKey(fig, angPart(fig, c.y.p));
    case 'vertical': {
      if (c.k !== 'eq' || c.x.t !== 'ang' || c.y.t !== 'ang') return false;
      const a = angPart(fig, c.x.p), b = angPart(fig, c.y.p);
      if (a.v !== b.v) return false;
      const [p1, p2] = a.r, [q1, q2] = b.r;
      return (opposite(fig, a.v, p1, q1) && opposite(fig, a.v, p2, q2)) || (opposite(fig, a.v, p1, q2) && opposite(fig, a.v, p2, q1));
    }
    case 'alternate': case 'corresponding': {
      // a real Z / F pair on two lines already KNOWN parallel (final-check B1): the vertices on the two parallels, one
      // arm of each angle along the transversal through both vertices, the other along its parallel; alternate = the
      // transversal arms point toward each other and the angles lie on opposite sides (Z), corresponding = both pairs
      // of arms point the same way (F). Arms may be named by any point further along the same line.
      if (c.k !== 'eq' || c.x.t !== 'ang' || c.y.t !== 'ang') return false;
      let a, b;
      try { a = angPart(fig, c.x.p); b = angPart(fig, c.y.p); } catch { return false; }
      const pairOn = (k) => k.k === 'par' && (pairKind(fig, a, b, k.x, k.y) === reason || pairKind(fig, b, a, k.x, k.y) === reason);
      return known.some(pairOn) && holds(fig, c);
    }
    case 'sas': case 'asa': case 'sss': case 'hl': return c.k === 'cong' && congConditions(c, known, fig)[reason];
    case 'cp-sides': return c.k === 'eq' && c.x.t === 'seg' && known.some((g) => corresponds(g, c, fig));
    case 'cp-angles': return c.k === 'eq' && c.x.t === 'ang' && known.some((g) => corresponds(g, c, fig));
    default: {
      const rule = RULES[reason];
      if (!rule) return false;
      const h = { isKnown, same, holds, measure: holdsAngle, congConditions, corresponds, pairsOf, opposite: (v, p, q) => opposite(fig, v, p, q) };
      return !!rule(c, known, fig, facts, h);
    }
  }
}

/** The key of a claim on a figure (re-exported for the screens). */
export const claimKey = key;
