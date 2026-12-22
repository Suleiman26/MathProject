/* What every geoTap type runs in its own test (qtypes batch B1).
     tapsClear(fig, targets, { h, pad, from, to, off }) → problems: a finger on a segment must MEAN that segment. Taps on the part of
       every 's:' target between `from` and `to` of its length (0 = its first named end in the id's `name`), and `off` px beside it, are
       read by the kit's own tapMeaning: anything but that one part is a problem.
     blind(cards, right(card) → id, targets(card) → ids): how often "always the first / middle / last / longest" is right. */
import { layout } from './geo-core.js';
import { tapMeaning } from './interact-core.js';

export function tapsClear(fig, targets, { h = 240, pad, from = 0.5, to = 0.95, off: far = 4 } = {}) {
  const L = layout(fig, { H: h, pad }), ids = targets.map((t) => t.id), out = [];
  for (const t of targets) {
    if (!t.id.startsWith('s:')) continue;
    const [p, q] = [L.pts[t.name[0]], L.pts[t.name[1]]], n = Math.hypot(q[0] - p[0], q[1] - p[1]), side = [-(q[1] - p[1]) / n, (q[0] - p[0]) / n];
    for (let k = 0; k <= 6; k++) for (const off of [-far, 0, far]) {
      const f = from + ((to - from) * k) / 6, at = [p[0] + (q[0] - p[0]) * f + side[0] * off, p[1] + (q[1] - p[1]) * f + side[1] * off];
      const m = tapMeaning(L, at, ids);
      if (m.pick !== t.id) out.push(`${t.name} at ${f.toFixed(2)} (${off}px): ${m.choose ? `asks between ${m.choose}` : m.pick || 'nothing'}`);
    }
  }
  return out;
}
export function blind(cards, right, targets) {
  const n = {}; let max = 0;
  for (const c of cards) { const i = targets(c).indexOf(right(c)); n[i] = (n[i] || 0) + 1; }
  for (const k of Object.keys(n)) { n[k] = Number((n[k] / cards.length).toFixed(3)); max = Math.max(max, n[k]); }
  return { place: n, max };
}
