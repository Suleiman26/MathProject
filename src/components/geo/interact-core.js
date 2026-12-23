/* The geometry kit's interaction logic (qtypes geometry plan v2 §3, batch K0b; prefix gk-). Pure: no React, no window.
   Used by Handle.jsx, Slider.jsx, TapLayer.jsx, Bins.jsx, NumLine.jsx, Pieces.jsx; tested by interact-core.test.mjs.
     constraints  where a dragged point may go: free (in a box) · line (a segment, optional step in length units) ·
                  lattice (whole points of a box) · circle (centre, radius, optional step in degrees) · path (a polyline)
     magnets      snap points within a radius (maths units): a snap is NEUTRAL, it never grades
     keys         arrows = one step along the constraint, PageUp / PageDown = 5 steps, Home / End = the ends
     live values  whole angles that always sum to 180 / 360 on screen and say 90 ONLY when the angle is exactly right
                  (whole points: dot product 0), exact equal sides (squared whole lengths)
     hit testing  what a tap means (points, sides, angles, regions, numbers): one part, or a short "איזה?" list
     slider / number line / bins / pieces / fold   the small state rules of each primitive
   Maths coordinates are y-up (as in geo-core figures); screen pixels come from geo-core toScreen / toMath. */
import { add, sub, mul, dot, unit, dist, distPointSeg } from '../../topics/new/chapters/geometry/geo.js';
import { interiorAngles, roundToSum, sqLen, inPoly, textBox } from './geo-core.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const near0 = (v, e = 1e-9) => Math.abs(v) < e;
export const HIT_R = 22;                 // every target reaches 22px around its part: ≥ 44px wide on a 1:1 stage
export const SNAP_PX = 12;               // a magnet catches within 12px (plan: pieces "within 12px")
export const AMBIG_PX = 10;
export const POINT_PX = 12;             // a tap this close to a point target means the point              // two parts closer than this to a tap → the "איזה?" chooser

/* ── constraints ─────────────────────────────────────────────────────────── */
const roundTo = (v, step) => (step ? Math.round(v / step) * step : v);
/** a computed point lands on exact numbers: 8 stays 8, never 7.999999999999999 (what is shown is what is checked) */
const clean = (v) => Math.round(v * 1e9) / 1e9;
const cleanP = (q) => [clean(q[0]), clean(q[1])];
function inBox(p, box) {
  if (!box) return p;
  return [clamp(p[0], box[0][0], box[1][0]), clamp(p[1], box[0][1], box[1][1])];
}
/** the nearest allowed point to p; also the parameter t (line / path: 0..1 along it, circle: degrees) */
export function constrain(p, c) {
  if (!c || c.kind === 'free') { const q = inBox(c && c.step ? [roundTo(p[0], c.step), roundTo(p[1], c.step)] : p, c && c.box); return { p: q }; }
  if (c.kind === 'lattice') {
    const st = c.step || 1, b = c.box;
    const lo = b ? [Math.ceil(b[0][0] / st) * st, Math.ceil(b[0][1] / st) * st] : null, hi = b ? [Math.floor(b[1][0] / st) * st, Math.floor(b[1][1] / st) * st] : null;
    let q = [roundTo(p[0], st), roundTo(p[1], st)];
    if (b) q = [clamp(q[0], lo[0], hi[0]), clamp(q[1], lo[1], hi[1])];
    return { p: q.map((v) => Math.round(v * 1e9) / 1e9) };
  }
  if (c.kind === 'line') {
    const d = sub(c.b, c.a), len = Math.hypot(d[0], d[1]);
    let t = len ? dot(sub(p, c.a), d) / (len * len) : 0;
    t = clamp(t, 0, 1);
    if (c.step) {
      const s = clean(clamp(Math.round((t * len) / c.step) * c.step, 0, len));   // a whole number of steps from a
      return { p: cleanP(add(c.a, mul(d, len ? s / len : 0))), t: len ? s / len : 0, s };
    }
    return { p: add(c.a, mul(d, t)), t, s: t * len };
  }
  if (c.kind === 'circle') {
    let deg = Math.atan2(p[1] - c.c[1], p[0] - c.c[0]) * 180 / Math.PI;
    if (c.stepDeg) deg = roundTo(deg, c.stepDeg);
    if (c.range) deg = clamp(((deg - c.range[0]) % 360 + 360) % 360 + c.range[0], c.range[0], c.range[1]);
    const t = deg * Math.PI / 180, q = [c.c[0] + c.r * Math.cos(t), c.c[1] + c.r * Math.sin(t)];
    return { p: c.stepDeg ? cleanP(q) : q, t: deg };
  }
  if (c.kind === 'path') {
    const P = c.pts, lens = P.slice(1).map((q, i) => dist(P[i], q)), total = lens.reduce((s, v) => s + v, 0);
    let best = null, acc = 0;
    for (let i = 0; i < lens.length; i++) {
      const a = P[i], b = P[i + 1], d = sub(b, a);
      const u = lens[i] ? clamp(dot(sub(p, a), d) / (lens[i] ** 2), 0, 1) : 0;
      const q = add(a, mul(d, u)), e = dist(p, q);
      if (!best || e < best.e - 1e-12) best = { e, s: acc + u * lens[i] };
      acc += lens[i];
    }
    let s = best.s;
    if (c.step) { s = clean(clamp(Math.round(s / c.step) * c.step, 0, total)); return { p: cleanP(pathAt(P, s)), t: total ? s / total : 0, s }; }
    return { p: pathAt(P, s), t: total ? s / total : 0, s };
  }
  return { p };
}
function pathAt(P, s) {
  for (let i = 0; i < P.length - 1; i++) {
    const l = dist(P[i], P[i + 1]);
    if (s <= l + 1e-12 || i === P.length - 2) return add(P[i], mul(sub(P[i + 1], P[i]), l ? clamp(s / l, 0, 1) : 0));
    s -= l;
  }
  return P[0];
}
/** a magnet within r (maths units) of p, nearest first: { p, id } or null */
export function nearMagnet(p, magnets, r) {
  let best = null;
  for (const m of magnets || []) { const d = dist(p, m.p); if (d <= r + 1e-9 && (!best || d < best.d)) best = { d, p: m.p, id: m.id }; }
  return best && { p: best.p, id: best.id };
}
/** finger → where the point goes: the constraint, then a magnet (neutral), then `accept` (keep the last good one) */
/** one step of a stepped constraint, in maths units (0 = no step) */
export function stepLen(c) {
  if (!c) return 0;
  if (c.kind === 'lattice') return c.step || 1;
  if (c.kind === 'circle') return c.stepDeg ? 2 * c.r * Math.sin((c.stepDeg * Math.PI / 180) / 2) : 0;   // the chord of one step
  return c.step || 0;
}
/** a magnet never swallows a neighbouring step: on a stepped constraint it catches only inside less than half a step,
    so every step stays reachable by finger (on-grid magnets then only add the neutral snap look) */
export function magnetR(snapR, c) { const st = stepLen(c); return st ? Math.min(snapR, st / 2 - 1e-6) : snapR; }
export function dragTo(raw, c, { magnets, snapR = 0, accept, last } = {}) {
  let { p, t } = constrain(raw, c), snapped = null;
  const m = nearMagnet(p, magnets, magnetR(snapR, c));
  if (m) { p = m.p; snapped = m.id; }
  if (accept && !accept(p)) return { p: last || p, t, snapped: null, refused: true };
  return { p, t, snapped };
}

/* ── keys ────────────────────────────────────────────────────────────────── */
const ARROW = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
export const HANDLE_KEYS = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'];
/** one key press on a dragged point → its new place (null = the key does nothing here) */
export function keyStep(p, c, key, opt = {}) {
  const n = key === 'PageUp' || key === 'PageDown' ? 5 : 1;
  const kind = c ? c.kind : 'free';
  if (kind === 'line' || kind === 'path') {
    const total = kind === 'line' ? dist(c.a, c.b) : c.pts.slice(1).reduce((s, q, i) => s + dist(c.pts[i], q), 0);
    const step = c.step || opt.step || total / 20;
    const cur = constrain(p, c).t * total;
    let s;
    if (key === 'Home') s = 0;
    else if (key === 'End') s = total;
    else {
      const dir = kind === 'line' ? unit(sub(c.b, c.a)) : unit(sub(c.pts[c.pts.length - 1], c.pts[0]));
      let sign = 0;
      if (ARROW[key]) { const a = ARROW[key], k = dot(a, dir); sign = Math.abs(k) > 0.2 ? Math.sign(k) : (key === 'ArrowRight' || key === 'ArrowUp' ? 1 : -1); }
      else if (key === 'PageUp') sign = 1; else if (key === 'PageDown') sign = -1;
      if (!sign) return null;
      s = clamp(cur + sign * n * step, 0, total);
    }
    return kind === 'line' ? constrain(add(c.a, mul(sub(c.b, c.a), total ? s / total : 0)), c).p : constrain(pathAt(c.pts, s), c).p;
  }
  if (kind === 'circle') {
    const st = c.stepDeg || opt.stepDeg || 5, cur = Math.atan2(p[1] - c.c[1], p[0] - c.c[0]) * 180 / Math.PI;
    let deg;
    if (key === 'Home' && c.range) deg = c.range[0];
    else if (key === 'End' && c.range) deg = c.range[1];
    else if (key === 'PageUp') deg = cur + n * st;
    else if (key === 'PageDown') deg = cur - n * st;
    else if (ARROW[key]) {
      // the arrow's screen direction decides: along the tangent at the point (counter-clockwise = more degrees)
      const th = cur * Math.PI / 180, k = dot(ARROW[key], [-Math.sin(th), Math.cos(th)]);
      const sign = Math.abs(k) > 0.2 ? Math.sign(k) : (key === 'ArrowRight' || key === 'ArrowUp' ? 1 : -1);
      deg = cur + sign * st;
    } else return null;
    const t = deg * Math.PI / 180;
    return constrain([c.c[0] + c.r * Math.cos(t), c.c[1] + c.r * Math.sin(t)], c).p;
  }
  const st = (c && c.step) || opt.step || 1, box = c && c.box;
  if (key === 'Home' && box) return constrain([box[0][0], p[1]], c).p;
  if (key === 'End' && box) return constrain([box[1][0], p[1]], c).p;
  if (key === 'PageUp') return constrain(add(p, [0, 5 * st]), c).p;
  if (key === 'PageDown') return constrain(add(p, [0, -5 * st]), c).p;
  if (!ARROW[key]) return null;
  return constrain(add(p, mul(ARROW[key], st)), c).p;
}
/** a key press with `accept`: try the step, then further steps the same way (a refused spot is skipped, never landed on) */
export function keyMove(p, c, key, { accept, step, tries = 6 } = {}) {
  let q = p;
  for (let i = 0; i < tries; i++) {
    const nx = keyStep(q, c, key, { step });
    if (!nx || (Math.abs(nx[0] - q[0]) < 1e-12 && Math.abs(nx[1] - q[1]) < 1e-12)) return null;
    if (!accept || accept(nx)) return nx;
    if (key === 'Home' || key === 'End') return null;
    q = nx;
  }
  return null;
}

/* ── live values: what the read-out prints is what is true ───────────────── */
/** whole angles of a polygon, summing to 180·(n−2); one says 90 only when it IS 90 (`right[i]`, exact on whole
    points: dot product 0) and every shown value is within 1° of the true one */
export function liveAngles(pts, { whole = true } = {}) {
  const n = pts.length, raw = interiorAngles(pts), total = 180 * (n - 2);
  const right = pts.map((v, i) => {
    const a = sub(pts[(i + n - 1) % n], v), b = sub(pts[(i + 1) % n], v), d = a[0] * b[0] + a[1] * b[1];
    return (whole ? d === 0 : near0(d, 1e-9)) && raw[i] < 180;   // dot 0 at a reflex corner is 270°, not right
  });
  const deg = roundToSum(raw.map((v, i) => (right[i] ? 90 : v)), total);
  // a shown 90 that is not a right angle moves to 89 / 91 (towards its true value); the 1° goes to the angle whose
  // rounding lost the most, so the sum stays exact and every value stays within 1° of the truth
  for (let i = 0; i < n; i++) {
    if (deg[i] !== 90 || right[i]) continue;
    const dir = raw[i] < 90 ? -1 : 1;
    deg[i] += dir;
    let j = -1, best = -Infinity;
    for (let k = 0; k < n; k++) {
      if (k === i || right[k]) continue;
      const gain = -dir * (raw[k] - deg[k]);              // how much k wants to move the other way
      if (deg[k] - dir === 90) continue;
      if (gain > best) { best = gain; j = k; }
    }
    if (j >= 0) deg[j] -= dir; else deg[i] -= dir;
  }
  return { deg, right, raw };
}
/** side marks a live polygon may carry: equal ticks only for EXACTLY equal sides (squared whole lengths) */
export function liveTicks(names, P) {
  const n = names.length, sides = names.map((a, i) => ({ a, b: names[(i + 1) % n], q: sqLen(P[a], P[names[(i + 1) % n]]) }));
  const groups = {};
  for (const s of sides) (groups[s.q] = groups[s.q] || []).push(s);
  const out = [];
  let k = 0;
  for (const g of Object.values(groups).sort((x, y) => x[0].q - y[0].q)) if (g.length > 1) { k += 1; for (const s of g) out.push({ a: s.a, b: s.b, ticks: k }); }
  return out;
}
/** a lattice length for a read-out: "5" when whole, else 2 decimals (√26 → 5.10); compare with sqLen, never this */
export function latLen(q) { const r = Math.round(Math.sqrt(q)); return r * r === q ? String(r) : Math.sqrt(q).toFixed(2); }

/* ── taps: what a tap means ──────────────────────────────────────────────── */
/** targets: ids — 'p:A' (a point), 's:AB' (a side / segment), an angle id, a region / polygon id, 't:<for>' (a number
    or text in the figure). Returns the parts a tap at screen point q could mean, nearest first: [{ id, d }].
    Every part reaches HIT_R around itself (a 44px band), a region only when nothing else is near. */
export function hitParts(L, q, targets, r = HIT_R) {
  const want = new Set(targets), out = [];
  for (const id of want) {
    // a point wins within POINT_PX of itself (a tap ON a corner means the corner, not the sides through it)
    if (id.startsWith('p:')) { const P = L.pts[id.slice(2)]; if (P) { const d = dist(q, P); if (d <= r) out.push({ id, d: Math.max(0, d - POINT_PX) - POINT_PX }); } continue; }
    if (id.startsWith('t:')) {
      const t = L.texts.find((x) => `t:${x.for}` === id);
      if (t) {
        const w = Math.max(t.w, 44) / 2, h = Math.max(t.h, 44) / 2;
        const dx = Math.max(Math.abs(q[0] - t.x) - t.w / 2, 0), dy = Math.max(Math.abs(q[1] - t.y) - t.h / 2, 0);
        if (Math.abs(q[0] - t.x) <= w && Math.abs(q[1] - t.y) <= h) out.push({ id, d: Math.hypot(dx, dy) });
      }
      continue;
    }
    const ln = L.lines.find((g) => g.id === id);
    if (ln) { const d = distPointSeg(q, ln.a, ln.b); if (d <= r) out.push({ id, d }); continue; }
    const an = L.angles.find((a) => a.id === id);
    if (an) {
      const dv = dist(q, an.v), R = Math.max(an.outer + r, 2 * r);
      if (dv > R) continue;
      if (dv < 1e-6) { out.push({ id, d: 0 }); continue; }
      const w = unit(sub(q, an.v)), ang = (u, v) => Math.acos(clamp(dot(u, v), -1, 1));
      const inSmall = ang(an.u1, w) + ang(w, an.u2) <= ang(an.u1, an.u2) + 0.02;
      if (inSmall !== an.big) out.push({ id, d: Math.abs(dv - an.outer) * 0.5 });
      continue;
    }
    const pg = [...L.regions, ...L.polys].find((g) => g.id === id);
    if (pg && inPoly(q, pg.pts)) out.push({ id, d: Infinity, region: true });
  }
  const parts = out.filter((x) => !x.region).sort((a, b) => a.d - b.d);
  if (parts.length) return parts;
  return out.filter((x) => x.region).map((x) => ({ id: x.id, d: 0 }));
}
/** a tap → { pick: id } (one clear part), { choose: [ids] } (the "איזה?" list, at most 4) or { none: true };
    amb: parts whose distances from the tap differ by no more than this are too close to tell */
export function tapMeaning(L, q, targets, r = HIT_R, amb = AMBIG_PX) {
  const c = hitParts(L, q, targets, r);
  if (!c.length) return { none: true };
  if (c.length === 1 || c[1].d - c[0].d > amb) return { pick: c[0].id };
  return { choose: c.filter((x) => x.d - c[0].d <= amb).slice(0, 4).map((x) => x.id) };
}
/** a spot where a tap means this part alone (the sheet's tests prove every target has one) */
export function clearSpot(L, id, targets, r = HIT_R) {
  const cands = [];
  const ln = L.lines.find((g) => g.id === id), an = L.angles.find((a) => a.id === id);
  if (id.startsWith('p:')) { const P = L.pts[id.slice(2)]; for (const d of [0, 6, 12]) for (let i = 0; i < 8; i++) cands.push(add(P, [d * Math.cos(i * Math.PI / 4), d * Math.sin(i * Math.PI / 4)])); }
  else if (id.startsWith('t:')) { const t = L.texts.find((x) => `t:${x.for}` === id); if (t) cands.push([t.x, t.y]); }
  else if (ln) { for (const f of [0.5, 0.4, 0.6, 0.3, 0.7]) { const m = add(ln.a, mul(sub(ln.b, ln.a), f)), n = unit([-(ln.b[1] - ln.a[1]), ln.b[0] - ln.a[0]]); for (const o of [0, 6, -6, 12, -12]) cands.push(add(m, mul(n, o))); } }
  else if (an) { for (const k of [an.outer, an.outer + 8, an.outer - 6, an.outer + 16]) cands.push(add(an.v, mul(an.bis, k))); }
  else { const pg = [...L.regions, ...L.polys].find((g) => g.id === id); if (pg) { const c = mul(pg.pts.reduce(add, [0, 0]), 1 / pg.pts.length); cands.push(c); } }
  return cands.find((q) => { const m = tapMeaning(L, q, targets, r); return m.pick === id; }) || null;
}

/* ── slider ──────────────────────────────────────────────────────────────── */
export function quantize(v, { min = 0, max = 100, step = 1 } = {}) {
  const k = Math.round((clamp(v, min, max) - min) / step);
  const out = min + k * step;
  const dec = (String(step).split('.')[1] || '').length;
  return Number(clamp(out, min, max).toFixed(dec));
}
export const nudge = (v, dir, o) => quantize(v + dir * (o.step || 1), o);
/** number line: raw value → { v, snapped }. A drag may catch a magnet, but only inside less than half a step (in
    screen px), so every step stays reachable by finger; keys give exact steps (drag false) */
export function nlValue(raw, nl, { min = 0, max = 10, step = 1, magnets = [], drag = false } = {}) {
  const v = quantize(raw, { min, max, step });
  if (!drag) return { v, snapped: false };
  const snapPx = Math.min(SNAP_PX, Math.abs(nl.toX(min + step) - nl.toX(min)) / 2 - 0.01);
  for (const m of magnets) if (Math.abs(nl.toX(m) - nl.toX(v)) <= snapPx) return { v: m, snapped: true };
  return { v, snapped: false };
}

/* ── number line ─────────────────────────────────────────────────────────── */
/** the line [min, max] drawn from x0 to x1 (px): value ↔ x, ticks, and labels that never touch (every kth) */
export function numLine({ min, max, step = 1, label = 1, x0 = 22, x1 = 266, size = 14, fmt = String }) {
  const toX = (v) => x0 + ((v - min) / (max - min)) * (x1 - x0);
  const fromX = (x) => min + ((x - x0) / (x1 - x0)) * (max - min);
  const n = Math.round((max - min) / step), ticks = [];
  for (let i = 0; i <= n; i++) { const v = Number((min + i * step).toFixed(6)); ticks.push({ v, x: toX(v), major: Math.abs(v / label - Math.round(v / label)) < 1e-9 }); }
  const majors = ticks.filter((t) => t.major);
  // every kth major gets its number, k the smallest that keeps 6px between neighbouring labels (and the ends kept)
  let every = 1;
  for (; every < majors.length; every++) {
    const shown = majors.filter((_, i) => i % every === 0);
    const ok = shown.every((t, i) => i === 0 || (t.x - textBox(fmt(t.v), size).w / 2) - (shown[i - 1].x + textBox(fmt(shown[i - 1].v), size).w / 2) >= 6);
    if (ok) break;
  }
  majors.forEach((t, i) => { if (i % every === 0) t.text = fmt(t.v); });
  return { toX, fromX, ticks, every, x0, x1 };
}

/* ── bins (cards → bins; tap a card, then a bin; drag is extra) ──────────── */
/** place: { card: bin | null }; bins: [{ id, cap? }]. Moving onto a full bin swaps its last card back to the tray. */
export function binsMove(place, card, bin, bins = []) {
  const out = { ...place, [card]: bin };
  const b = bins.find((x) => x.id === bin);
  if (bin && b && b.cap) {
    const inside = Object.keys(out).filter((k) => out[k] === bin && k !== card);
    while (inside.length >= b.cap) out[inside.shift()] = place[card] ?? null;
  }
  return out;
}
/** Bins `auto`: what a tap on a card does. hand = the card in the hand (null: none), byHand = the student took it themselves.
    A full hand: a placed card is a part of its box, so the held card goes in there. An empty hand takes the card.
    → { put: box } | { down: true } (the taken card, tapped again) | { take: card } */
export function binsTap(place, card, hand = null, byHand = false) {
  if (hand !== null && hand === card) return byHand ? { down: true } : { take: card };
  const box = place[card] ?? null;
  return hand !== null && box !== null ? { put: box } : { take: card };
}
/** Bins `auto`: the way back. trail = [{ card, before, after }], the moves into a box while cards still wait in the tray;
    it is dropped once the tray is empty (then a tap takes any card) and when a card goes back to the tray. */
export function binsTrail(trail, before, after, card) {
  if ((before[card] ?? null) === (after[card] ?? null)) return trail;
  if ((after[card] ?? null) === null || Object.values(after).every((b) => (b ?? null) !== null)) return [];
  return [...(binsBack(trail, before) ? trail : []), { card, before, after }];
}
/** the move that can be taken back now: the last one, as long as nothing else changed the places since */
export const binsBack = (trail, place) => { const t = trail[trail.length - 1]; return t && t.after === place ? t : null; };
/** answer: { card: bin }. → { ok, done (all placed), per: { card: 'ok' | 'bad' | 'empty' } } */
export function binsCheck(place, answer) {
  const per = {};
  for (const c of Object.keys(answer)) per[c] = place[c] == null ? 'empty' : place[c] === answer[c] ? 'ok' : 'bad';
  const v = Object.values(per);
  return { ok: v.every((x) => x === 'ok'), done: !v.includes('empty'), per };
}

/* ── pieces (rigid shapes into slots; turn / flip) ───────────────────────── */
export const centroid = (P) => mul(P.reduce(add, [0, 0]), 1 / P.length);
/** a piece's corners after its pose { d:[dx,dy], turn: degrees, flip: bool } (flip = mirror across the vertical
    through the piece's own centre, then turn about that centre, then move by d) */
export function poseApply(pts, pose = {}) {
  const c = centroid(pts), t = ((pose.turn || 0) * Math.PI) / 180, co = Math.cos(t), si = Math.sin(t), d = pose.d || [0, 0];
  return pts.map((p) => {
    let v = sub(p, c);
    if (pose.flip) v = [-v[0], v[1]];
    v = [v[0] * co - v[1] * si, v[0] * si + v[1] * co];
    return [c[0] + v[0] + d[0], c[1] + v[1] + d[1]];
  });
}
/** a piece fits a slot when its corners ARE the slot's corners after one move d (any order: a symmetric piece fits
    several ways), and |d| ≤ tol: → { slot, d } or null */
/** a piece never leaves the stage: its turned / flipped / moved centre stays inside the frame */
export function clampPose(pts, pose, frame) {
  const d = pose.d || [0, 0], c = centroid(poseApply(pts, pose));
  const k = [clamp(c[0], frame[0][0], frame[1][0]) - c[0], clamp(c[1], frame[0][1], frame[1][1]) - c[1]];
  return k[0] || k[1] ? { ...pose, d: [d[0] + k[0], d[1] + k[1]] } : pose;
}
export function fitSlot(world, slots, tol, eps = 1e-6) {
  let best = null;
  for (const s of slots) {
    if (s.pts.length !== world.length) continue;
    const d = sub(centroid(s.pts), centroid(world));
    if (Math.hypot(d[0], d[1]) > tol + eps) continue;
    const moved = world.map((p) => add(p, d));
    const used = new Set();
    const all = moved.every((p) => { const k = s.pts.findIndex((q, i) => !used.has(i) && dist(p, q) < eps * 1000); if (k < 0) return false; used.add(k); return true; });
    if (all && (!best || Math.hypot(d[0], d[1]) < Math.hypot(best.d[0], best.d[1]))) best = { slot: s.id, d };
  }
  return best;
}
/** after a drop: the snapped pose, or the pose as it is */
export function dropPiece(piece, pose, slots, tolMaths) {
  const f = fitSlot(poseApply(piece.pts, pose), slots, tolMaths);
  return f ? { pose: { ...pose, d: add(pose.d || [0, 0], f.d) }, slot: f.slot } : { pose, slot: null };
}

/* ── fold (region transform that follows the finger) ─────────────────────── */
/** a fold of P across line a–b: the finger moves P straight towards its mirror image; the share u (0..1) of that way
    gives the fold amount t of geo-core transformPt (the image is the shape squashed by cos(πt), so P is at
    foot + (P − foot)·cos(πt) = P + u·(P' − P) when cos(πt) = 1 − 2u) */
export function foldAmount(u) { return Math.acos(clamp(1 - 2 * clamp(u, 0, 1), -1, 1)) / Math.PI; }

/** number-line letters above the axis: two rows; a letter that would touch one already placed goes up a row
    (items: [{ x, w }] in px, the dragged one LAST so the fixed ones never move) → [row 0 | 1] */
export function nlRows(items, air = 4) {
  const rows = [];
  return items.map((it, i) => {
    let row = 0;
    const meets = (r) => items.slice(0, i).some((o, k) => rows[k] === r && Math.abs(o.x - it.x) < (o.w + it.w) / 2 + air);
    if (meets(0)) row = 1;
    rows.push(row);
    return row;
  });
}

/** a live polygon figure on whole points (a dragged vertex): letters, equal ticks ONLY for exactly equal sides, the
    right-angle square ONLY where the angle is exactly 90°, a fixed frame (the drawing never rescales while it moves).
    → { fig, angles: { deg, right }, sides: [{ a, b, q, text }] } — the read-out prints these, the figure marks them. */
export function livePoly(points, names, { frame, id = 'live', grid = false, handles = names } = {}) {
  const P = names.map((n) => points[n]);
  const la = liveAngles(P);
  const n = names.length;
  const fig = {
    points: { ...points }, frame, grid, handles,
    polys: [{ id, pts: names }],
    sides: liveTicks(names, points),
    angles: names.map((v, i) => (la.right[i] ? { id: `a:${v}`, v, a: names[(i + n - 1) % n], b: names[(i + 1) % n], right: true } : null)).filter(Boolean),
  };
  const sides = names.map((a, i) => { const b = names[(i + 1) % n], q = sqLen(points[a], points[b]); return { a, b, q, text: latLen(q) }; });
  return { fig, angles: la, sides };
}
