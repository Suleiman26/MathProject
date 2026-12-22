/* What every geoTap type runs in its own test (qtypes batch B1).
     tapsClear(fig, targets, { h, pad, from, to, off }) → problems: a finger on a segment must MEAN that segment. Taps on the part of
       every 's:' target between `from` and `to` of its length (0 = its first named end in the id's `name`; one-letter points only), and `off` px beside it, are
       read by the kit's own tapMeaning: anything but that one part is a problem.
     tapOk(props) → problems of a geoTap({…}) or geoTaps({ …, rounds }): "הצגת התשובה" has an answer, that answer is right by the step's
       own check, every target is a part of the drawing with a name, no id twice, and a right set names only parts that can be tapped.
     blind(cards, right(card) → id, targets(card) → ids): how often "always the first / middle / last / longest" is right. */
import { layout, snugH } from './geo-core.js';
import { tapMeaning } from './interact-core.js';
import { NONE, ambigOf, rightSets, tapCheck } from './geotap-core.js';

export function tapsClear(fig, targets, { h = 240, pad, from = 0.5, to = 0.95, off: far = 4, need = 1 } = {}) {
  const L = layout(fig, { H: h, pad }), ids = targets.map((t) => t.id), out = [];
  for (const t of targets) {
    if (!t.id.startsWith('s:')) continue;
    const [p, q] = [L.pts[t.name[0]], L.pts[t.name[1]]], n = Math.hypot(q[0] - p[0], q[1] - p[1]), side = [-(q[1] - p[1]) / n, (q[0] - p[0]) / n];
    for (let k = 0; k <= 6; k++) for (const off of [-far, 0, far]) {
      const f = from + ((to - from) * k) / 6, at = [p[0] + (q[0] - p[0]) * f + side[0] * off, p[1] + (q[1] - p[1]) * f + side[1] * off];
      const m = tapMeaning(L, at, ids, undefined, ambigOf(need));
      if (m.pick !== t.id) out.push(`${t.name} at ${f.toFixed(2)} (${off}px): ${m.choose ? `asks between ${m.choose}` : m.pick || 'nothing'}`);
    }
  }
  return out;
}
const partOf = (L, id) => (id.startsWith('p:') ? !!L.pts[id.slice(2)] : id.startsWith('t:') ? L.texts.some((t) => `t:${t.for}` === id)
  : [...L.lines, ...L.angles, ...L.regions, ...L.polys].some((x) => x.id === id));
export function tapOk({ rounds, ...props }) {
  if (rounds) return rounds.flatMap((r) => tapOk({ ...props, ...r }).map((x) => `${r.label}: ${x}`));
  const { fig, h = 240, pad, targets, need = 1, right, check, answer, none } = props, L = layout(fig, { H: h === 'snug' ? snugH(fig, undefined, { pad }) : h, pad }), out = [];
  const ids = targets.map((t) => t.id), may = new Set([...ids, ...(none ? [NONE] : [])]);
  if (new Set(ids).size < ids.length) out.push('a target twice');
  for (const t of targets) { if (!partOf(L, t.id)) out.push(`${t.id} is not in the drawing`); if (!t.name) out.push(`${t.id} has no name`); }
  if (check && right !== undefined) out.push('right and check together: only check is asked');
  const sets = rightSets(right, need), a = answer || sets[0];
  for (const s of [...sets, ...(a ? [a] : [])]) {
    for (const id of s) if (!may.has(id)) out.push(`${id} is right but cannot be tapped`);
    if (s[0] !== NONE && s.length !== need) out.push(`need ${need}, but a right set has ${s.length}`);
  }
  if (!a || !a.length) out.push('no answer to show'); else if (!tapCheck(a, { need, right, check }).ok) out.push(`the shown answer ${a} is not right`);
  return [...new Set(out)];
}
export function blind(cards, right, targets) {
  const n = {}; let max = 0;
  for (const c of cards) { const i = targets(c).indexOf(right(c)); n[i] = (n[i] || 0) + 1; }
  for (const k of Object.keys(n)) { n[k] = Number((n[k] / cards.length).toFixed(3)); max = Math.max(max, n[k]); }
  return { place: n, max };
}
