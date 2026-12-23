/* qtype tri-2-1-f "ציד משולשים": one drawing, a strip cut into 5 or 6 triangles; three times "tap a triangle that is … and …" (kind by angles and by
   sides). Exact points: a zigzag between two parallel lines, so no two or three neighbours ever make a bigger triangle. Marks: equal sides and right
   angles only. A triangle is right-angled, or its biggest angle is ≥ 105° or ≤ 78°; it is isosceles, or its sides differ by 8% or more; never close to
   equilateral. "אין כאן כזה" stands in every round. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { angleDeg } from '../../../components/geo/geo-core.js';

export const TEXT = {
  title: 'ציד משולשים', labels: ['1. הסיבוב הראשון', '2. הסיבוב השני', '3. הסיבוב השלישי'], none: 'אין כאן כזה',
  note: 'בכל משולש מסומנות הצלעות השוות והזווית הישרה, אם יש כאלה',
  hint: 'לחצו על משולש בציור, ואחר כך על "בדיקה"', empty: 'קודם לחצו על משולש בציור',
  lesson: 'לכל משולש יש שני שמות: אחד לפי הזווית הגדולה שלו ואחד לפי הצלעות',
  exists: 'יש בציור משולש כזה. בדקו כל משולש לפי שני התנאים',
};
export const ANGLE = { right: 'ישר זווית', wide: 'קהה זווית', sharp: 'חד זווית' };
export const SIDES = { iso: 'שווה שוקיים', diff: 'שונה צלעות' };
export const nameOf = (k) => { const [a, s] = k.split('-'); return `${ANGLE[a]} ו${SIDES[s]}`; };
export const PAD = 18;   // nothing stands outside the strip but a tick
const KINDS = Object.keys(ANGLE).flatMap((a) => Object.keys(SIDES).map((s) => `${a}-${s}`));

const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), gap = (x, y) => Math.abs(x - y) / Math.max(x, y);
const area2 = (p, q, t) => Math.abs((q[0] - p[0]) * (t[1] - p[1]) - (t[0] - p[0]) * (q[1] - p[1]));
/** the kind of a triangle ('wide-iso' …), or null when it may not be drawn */
export function kindOf([p, q, t]) {
  const an = [angleDeg(q, p, t), angleDeg(p, q, t), angleDeg(p, t, q)], sd = [d(q, t), d(p, t), d(p, q)], big = Math.max(...an);
  if (Math.min(...an) < 27 || big < 66 || area2(p, q, t) / (sd[0] + sd[1] + sd[2]) < 0.175) return null;   // room for a finger; not like an equilateral one
  const a = Math.abs(big - 90) < 1e-7 ? 'right' : big >= 105 ? 'wide' : big <= 78 ? 'sharp' : null;
  if (!a) return null;
  const h = an.indexOf(big), pairs = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => a !== 'right' || (i !== h && j !== h)), eq = pairs.filter(([i, j]) => gap(sd[i], sd[j]) < 1e-9);
  if (pairs.some(([i, j]) => gap(sd[i], sd[j]) >= 1e-9 && gap(sd[i], sd[j]) < 0.08) || eq.length > 1) return null;
  return `${a}-${eq.length ? 'iso' : 'diff'}`;
}
/** where the next point of the line of l can stand (o = the last point of the other line, height 1) */
function next(r, l, o) {
  const c = o - l, s = Math.hypot(c, 1), at = r() < 0.4 ? [l + 0.55 + Math.floor(r() * 23) * 0.05]
    : [l + s, 2 * o - l, l + (c * c + 1) / (2 * c), o, o + 1 / c];   // isosceles (three ways) · a right angle at the new point / at o
  const ok = at.filter((x) => Number.isFinite(x) && x - l >= 0.55 && x - l <= 1.8);
  return ok.length ? pick(r, ok) : null;
}
/** a strip: { tris: [[p, q, t], …] from left to right, kinds } or null */
export function strip(r) {
  const n = r() < 0.6 ? 5 : 6, xs = [0, pick(r, [0, 0, -0.5, -0.35, 0.3, 0.45, 0.5, 0.58, 0.75])], last = [xs[0], xs[1]], tris = [], kinds = [];
  for (let i = 0; i < n; i++) {
    const w = i % 2, x = next(r, last[w], last[1 - w]);
    if (x === null) return null;
    const t = [[last[w], w], [x, w], [last[1 - w], 1 - w]], k = kindOf(t);
    if (!k) return null;
    tris.push(t); kinds.push(k); last[w] = x;
  }
  const all = tris.flat().map((p) => p[0]), W = Math.max(...all) - Math.min(...all);
  return W <= 2.8 ? { tris, kinds, W } : null;
}
export const nearMiss = (kinds, k) => { const [a, s] = k.split('-'); return !kinds.includes(k) && kinds.some((x) => x.startsWith(a)) && kinds.some((x) => x.endsWith(s)); };
/** the three questions of a strip. must = the kind this card is about: `gone` = it is not in the strip (its angles are there, its sides are there, not
    together), else it is there once or twice. The others are kinds that are there */
function questions(r, kinds, must, gone) {
  const few = (k) => kinds.filter((x) => x === k).length <= 2;
  if (new Set(kinds).size < 3 || (gone ? !nearMiss(kinds, must) : !kinds.includes(must) || !few(must))) return null;
  const rest = shuffle(r, [...new Set(kinds)].filter((k) => k !== must && few(k)));
  if (rest.length < 2) return null;
  const q = [must, rest[0], rest[1]];
  return new Set(q.map((k) => k.split('-')[0])).size < 2 || new Set(q.map((k) => k.split('-')[1])).size < 2 ? null : shuffle(r, q);
}
/** the drawing: exact points (unnamed), one region per triangle, one tick count per length of equal sides */
export function figOf(tris, kinds, [fx, fy]) {
  const points = {}, id = ([x, y]) => { const k = `_${y ? 't' : 'b'}${Math.round(x * 1e6)}`.replace('-', 'm'); points[k] = [fx ? -x : x, fy ? 1 - y : y]; return k; };
  const tri = tris.map((t) => t.map(id)), segs = new Map(), sides = [], angles = [], lens = [];
  const key = (p, q) => [p, q].sort().join('|');
  tri.forEach((t, i) => {
    const e = [[0, 1], [1, 2], [0, 2]].map(([a, b]) => [t[a], t[b]]);
    e.forEach(([p, q]) => segs.set(key(p, q), { a: p, b: q, kind: 'main' }));
    if (kinds[i].endsWith('iso')) {
      const L = e.map(([p, q]) => d(points[p], points[q])), x = L.find((v, j) => L.some((w, m) => m !== j && gap(v, w) < 1e-9));
      let c = lens.findIndex((v) => gap(v, x) < 1e-9); if (c < 0) { lens.push(x); c = lens.length - 1; }
      e.forEach(([p, q], j) => { if (gap(L[j], x) < 1e-9 && !sides.some((s) => key(s.a, s.b) === key(p, q))) sides.push({ a: p, b: q, ticks: c + 1 }); });
    }
    if (kinds[i].startsWith('right')) { const v = t.find((x) => { const [p, q] = t.filter((y) => y !== x); return Math.abs(angleDeg(points[p], points[x], points[q]) - 90) < 1e-7; }), [a, b] = t.filter((x) => x !== v); angles.push({ v, a, b, right: true, id: `sq${i}` }); }
  });
  return { points, polys: [], segs: [...segs.values()], sides, angles, regions: tri.map((pts, i) => ({ id: `t${i + 1}`, pts })), hide: Object.keys(points), classes: lens.length };
}
/** what the tapped triangle IS: the first of the two conditions that it breaks */
export function whyNot(kind, asked) {
  const [a, s] = kind.split('-'), [wa, ws] = asked.split('-');
  if (a !== wa) return wa === 'right' ? 'במשולש הזה אין סימן של זווית ישרה' : a === 'right' ? 'במשולש הזה יש סימן של זווית ישרה' : `הזווית הגדולה במשולש הזה ${a === 'sharp' ? 'קטנה' : 'גדולה'} מ-[[90°]]`;
  return s === ws ? '' : ws === 'iso' ? 'במשולש הזה אין שתי צלעות עם אותו סימן' : 'במשולש הזה שתי צלעות מסומנות כשוות';
}
/** every kind is asked equally often; in one card of three the kind is not there ('!') */
export const DECK = KINDS.flatMap((k) => [k, k, `${k}!`]);

export function makeCard(r, kind, key) {
  for (;;) {
    const s = strip(r); if (!s) continue;
    const q = questions(r, s.kinds, kind.replace('!', ''), kind.endsWith('!')); if (!q) continue;
    const flip = [r() < 0.5, r() < 0.5], fig = figOf(s.tris, s.kinds, flip); if (fig.classes > 3) continue;
    const order = s.kinds.map((_, i) => i); if (flip[0]) order.reverse();   // t1 = the left one on the screen
    const kinds = order.map((i) => s.kinds[i]); fig.regions = order.map((i, k) => ({ id: `t${k + 1}`, pts: fig.regions[i].pts }));
    const targets = kinds.map((_, i) => ({ id: `t${i + 1}`, name: `משולש ${i + 1} משמאל` }));
    return {
      key, kind, kinds, fig, targets, asked: q, sig: `${s.tris.map((t) => t.map((p) => p[0].toFixed(2))).join()}${flip}${q}`,
      figLabel: `ציור של ${kinds.length} משולשים זה ליד זה, עם סימונים של צלעות שוות וזוויות ישרות`,
      rounds: q.map((k, i) => {
        const right = targets.filter((_, j) => kinds[j] === k).map((t) => t.id);
        return {
          label: TEXT.labels[i], ask: `לחצו על משולש ${nameOf(k)}`, none: TEXT.none, right: right.length ? right : ['none'],
          msg: ([id]) => (id === 'none' ? TEXT.exists : whyNot(kinds[Number(id.slice(1)) - 1], k)),
          solved: right.length ? `משולש ${nameOf(k)}` : `אין בציור משולש ${nameOf(k)}`,
        };
      }),
    };
  }
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, DECK), makeCard, 'th');
