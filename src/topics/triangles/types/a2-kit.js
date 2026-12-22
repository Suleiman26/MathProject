/* Shared by batch A2 (isosceles basics: qtypes tri-3-4-a, 3-4-b, 3-4-g, 2-1-c, 3-5-g, 3-5-h): ONE exact triangle from its three angles,
   any letters, any turn; which side is opposite which angle; the words of the "third angle" step. Pure, no React.
   The figure kit: src/components/geo/geo-core.js. Tests: ./tri-testkit.mjs */
import { pick } from '../../equations-advanced/more-kit.js';
import { deg, looksHonest, notAngle } from './iso.js';
import { side } from './right.js';

const RAD = Math.PI / 180, r9 = (v) => Math.round(v * 1e9) / 1e9;
export const r2 = (v) => Math.round(v * 100) / 100;
/** the three sides of the triangle 'KLM', in order: KL, KM, LM */
export const sidesOf = (names) => [side(names[0], names[1]), side(names[0], names[2]), side(names[1], names[2])];
/** the corner opposite a side · the side opposite a corner */
export const facing = (names, s) => names.find((x) => !s.includes(x));
export const across = (names, v) => side(...names.filter((x) => x !== v));
export const ang = (v) => `∢${v}`;

/** base angles of the isosceles triangles of this batch: they may be drawn (iso.js), and never too thin; 45 = an exact right angle on top */
export const ISO = Array.from({ length: 57 }, (_, i) => 22 + i).filter((b) => b === 45 || looksHonest(b));
/** one of them: the apex is the biggest angle as often as the smallest */
export const isoBase = (r) => { const wide = r() < 0.5; return pick(r, ISO.filter((b) => (b < 60) === wide)); };
/** three different angles whose drawing does not look isosceles or right-angled */
export function plain(t) {
  const s = t.map((a) => Math.sin(a * RAD));
  return t.every((a) => a >= 20 && (a === 90 || a < 84 || a > 96)) && [[0, 1], [0, 2], [1, 2]].every(([i, j]) => Math.abs(s[i] - s[j]) / Math.max(s[i], s[j]) >= 0.08);
}

const at = (names, angs) => { const [a, b, c] = names.map((n) => angs[n] * RAD); return [[0, 0], [Math.sin(c), 0], [Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a)]]; };
const spin = ([x, y], t) => { const c = Math.cos(t * RAD), s = Math.sin(t * RAD); return [r9(x * c - y * s), r9(x * s + y * c)]; };
/** the turns (degrees) in which a side lies flat, below or above, and the triangle is drawn large on a 288 × 200 stage.
    notBelow = a side that must not be the bottom one (the base is not "the side below") */
export function turnsOf(names, angs, notBelow = null) {
  const P = at(names, angs), all = [];
  for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) for (const up of [0, 180]) {
    const turn = up - Math.atan2(P[j][1] - P[i][1], P[j][0] - P[i][0]) / RAD, Q = P.map((p) => spin(p, turn));
    const w = (k) => Math.max(...Q.map((p) => p[k])) - Math.min(...Q.map((p) => p[k]));
    const below = Q[3 - i - j][1] > Q[i][1];
    all.push({ turn, s: Math.min(216 / w(0), 128 / w(1)), bottom: below ? side(names[i], names[j]) : null });
  }
  const ok = all.filter((x) => !notBelow || x.bottom !== notBelow), best = Math.max(...ok.map((x) => x.s));
  return ok.filter((x) => x.s >= 0.75 * best).map((x) => x.turn);
}
/** names: 'KLM' split · angs: { K: 40, … } · equal: sides with a tick, ['KL', 'LM'] · show: corners whose size is printed ·
    arcs: corners with the mark of equal angles · lens: { KL: 8 } → printed on the side. id 't' = the triangle */
export function triFig({ names, angs, turn = 0, equal = [], show = [], arcs = [], lens = {} }) {
  const P = at(names, angs).map((p) => spin(p, turn));
  const sides = sidesOf(names).filter((s) => equal.includes(s) || lens[s] !== undefined);
  return {
    points: Object.fromEntries(names.map((n, i) => [n, P[i]])), polys: [{ id: 't', pts: [...names] }], segs: [],
    sides: sides.map((s) => ({ a: s[0], b: s[1], ...(equal.includes(s) ? { ticks: 1 } : {}), ...(lens[s] !== undefined ? { value: String(lens[s]) } : {}) })),
    angles: names.filter((v) => show.includes(v) || arcs.includes(v)).map((v) => {
      const [a, b] = names.filter((x) => x !== v);
      return { v, a, b, ...(arcs.includes(v) ? { arcs: 1 } : {}), ...(show.includes(v) ? (angs[v] === 90 ? { right: true, value: '90°' } : { value: deg(angs[v]) }) : {}) };
    }),
  };
}

/** the third angle of a triangle (its name, the two given ones): the text for a wrong v */
export function thirdMsg(name, a, b, v) {
  const no = notAngle(v);
  if (no) return no;
  if (v === a + b) return 'זה הסכום של שתי הזוויות הנתונות. הזווית השלישית משלימה אותו ל-[[180°]]';
  return `עם [[${ang(name)} = ${deg(r2(v))}]] הסכום הוא [[${deg(r2(a + b + v))}]] ולא [[180°]]`;
}
/** typed "50°" = 50 */
export const noDeg = (vals) => vals.map((x) => String(x ?? '').replace(/°\s*$/, ''));
export const THIRD = { label: '1. הזווית השלישית', row: 'גודל הזווית', box: ['גודל'] };
