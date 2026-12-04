/* Proofs v3: claims. Pure (no React, no window): `node --test` runs it.
   A claim is plain data built by the helpers below; its text, its key (for comparing two claims) and the drawing
   parts it talks about all come from its structure, so content authors never write "AO = OB" by hand.

   Terms:  seg('AB') · ang('ABC') (vertex = the middle letter) or ang('A') when the figure makes it unambiguous · tri('ABC')
           area('ABC') (a triangle's area, "S△ABC"; 4+ letters = a polygon in order, give it a label: area('DBCE', 'שטח הטרפז'))
   Claims: eq(x, y) · cong('ABC','DEF') (vertex order = the matching) · sim('ABC','DEF') · par('AB','CD') · perp('AD','BC')
           mid('M','AB') · bis('AD','BAC') · median('AD','ABC') · alt('AD','ABC') · on('D','BC') · val(x, 40, '°')
           gt(x, y) · half(x, y) (x = ½y) · ratio([['AB','DE'],['BC','EF']]) · shape(kind, 'ABCD', apex?)
   Shorthand: a bare string is a term: 'AB' → seg, '∢ABC' / '∢A' → ang, '△ABC' → tri. */
import { angKey, segKey, triKey } from '../../proofs/core.js';

/* ── terms ─────────────────────────────────────────────────────────────── */
export const seg = (p) => ({ t: 'seg', p });
export const ang = (p) => ({ t: 'ang', p: p.replace(/^∢/, '') });
export const tri = (p) => ({ t: 'tri', p: p.replace(/^△/, '') });
/** An area: area('ABC') = S△ABC; a polygon (letters in order) with a label for its text: area('DBCE', 'שטח הטרפז'). */
export const area = (p, label) => ({ t: 'area', p: p.replace(/^S?△/, ''), ...(label ? { label } : {}) });
/** A term from a shorthand string (or the term itself). */
export function term(x) {
  if (x && typeof x === 'object') return x;
  const s = String(x);
  if (s.startsWith('∢')) return ang(s);
  if (s.startsWith('△')) return tri(s);
  return seg(s);
}

/* ── claims ────────────────────────────────────────────────────────────── */
/** x = y; `v` adds a value both are equal to: eq('∢ADB', '∢ADC', 90) → "∢ADB = ∢ADC = 90°". */
export const eq = (x, y, v) => ({ k: 'eq', x: term(x), y: term(y), ...(v != null ? { v } : {}) });
export const cong = (a, b) => ({ k: 'cong', a: a.replace(/^△/, ''), b: b.replace(/^△/, '') });
export const sim = (a, b) => ({ k: 'sim', a: a.replace(/^△/, ''), b: b.replace(/^△/, '') });
export const par = (x, y) => ({ k: 'par', x, y });
export const perp = (x, y) => ({ k: 'perp', x, y });
export const mid = (p, s) => ({ k: 'mid', p, s });
export const bis = (s, a) => ({ k: 'bis', s, a: a.replace(/^∢/, '') });
export const median = (s, t) => ({ k: 'median', s, t: t.replace(/^△/, '') });
export const alt = (s, t) => ({ k: 'alt', s, t: t.replace(/^△/, '') });
export const on = (p, s) => ({ k: 'on', p, s });
export const val = (x, v, u = '') => ({ k: 'val', x: term(x), v, u });
export const gt = (x, y) => ({ k: 'gt', x: term(x), y: term(y) });
export const half = (x, y) => ({ k: 'half', x: term(x), y: term(y) });
export const ratio = (pairs) => ({ k: 'ratio', pairs });
export const shape = (kind, p, apex) => ({ k: 'shape', kind, p, ...(apex ? { apex } : {}) });

export const SHAPES = {
  isosceles: 'שווה שוקיים', kite: 'דלתון', trapezoid: 'טרפז', 'iso-trapezoid': 'טרפז שווה שוקיים',
  parallelogram: 'מקבילית', rectangle: 'מלבן', rhombus: 'מעוין', square: 'ריבוע', 'right-tri': 'ישר זווית',
};
export const KINDS = ['eq', 'cong', 'sim', 'par', 'perp', 'mid', 'bis', 'median', 'alt', 'on', 'val', 'gt', 'half', 'ratio', 'shape'];

/* ── text ──────────────────────────────────────────────────────────────── */
export const termText = (x) => (x.t === 'seg' ? x.p : x.t === 'ang' ? `∢${x.p}` : x.t === 'area' ? x.label || (x.p.length === 3 ? `S△${x.p}` : `S${x.p}`) : `△${x.p}`);
/** The side of triangle t opposite the vertex the segment s starts from (median / altitude: "AD תיכון לצלע BC"). */
export const opposite = (s, t) => [...t].filter((q) => q !== s[0]).join('');

/** The claim as one line ("AO = OB", "△AOC ≅ △BOD", "O אמצע AB"). Math runs are isolated when rendered. */
export function text(c) {
  switch (c.k) {
    case 'eq': return `${termText(c.x)} = ${termText(c.y)}${c.v != null ? ` = ${c.v}${c.x.t === 'ang' ? '°' : ''}` : ''}`;
    case 'cong': return `△${c.a} ≅ △${c.b}`;
    case 'sim': return `△${c.a} ∼ △${c.b}`;
    case 'par': return `${c.x} ∥ ${c.y}`;
    case 'perp': return `${c.x} ⊥ ${c.y}`;
    case 'mid': return `${c.p} אמצע ${c.s}`;
    case 'bis': return `${c.s} חוצה את ∢${c.a}`;
    case 'median': return `${c.s} תיכון לצלע ${opposite(c.s, c.t)}`;
    case 'alt': return `${c.s} גובה לצלע ${opposite(c.s, c.t)}`;
    case 'on': return `${c.p} על ${c.s}`;
    case 'val': return `${termText(c.x)} = ${c.v}${c.u}`;
    case 'gt': return `${termText(c.x)} > ${termText(c.y)}`;
    case 'half': return `${termText(c.x)} = ½${termText(c.y)}`;
    case 'ratio': return c.pairs.map(([a, b]) => `${a}/${b}`).join(' = ');
    // an isosceles triangle names its apex: "△ABC שווה שוקיים" alone is the same text for apex A, B or C
    // no-break spaces in "(הראש A)": the apex never wraps alone to the next line
    case 'shape': return c.kind === 'isosceles' || c.kind === 'right-tri' ? `△${c.p} ${SHAPES[c.kind]}${c.kind === 'isosceles' && c.apex ? `\u00a0(הראש\u00a0${c.apex})` : ''}` : `${c.p} ${SHAPES[c.kind]}`;
    default: throw new Error(`claims: unknown kind ${c && c.k}`);
  }
}

/* ── angles on a figure ─────────────────────────────────────────────────── */
/** An angle term as { v, r:[p, q] }. A one-letter angle is resolved on the figure (the corner of its triangles);
    it throws when the figure leaves it ambiguous (the content test reports that). */
export function angPart(fig, p) {
  const s = p.replace(/^∢/, '');
  if (s.length === 3) return { v: s[1], r: [s[0], s[2]] };
  if (s.length !== 1) throw new Error(`claims: bad angle name "${p}"`);
  const tris = ((fig && fig.tris) || []).map((t) => (Array.isArray(t) ? t.join('') : t)).filter((t) => t.includes(s));
  if (!tris.length) throw new Error(`claims: the angle "∢${s}" is not a corner of a triangle in the figure`);
  const cands = tris.map((t) => ({ v: s, r: [...t].filter((q) => q !== s) }));
  const keys = new Set(cands.map((a) => angKey(fig, a)));
  if (keys.size > 1) throw new Error(`claims: "∢${s}" is ambiguous in the figure (write three letters)`);
  return cands[0];
}
/** The three-letter name of an angle term on a figure ("A" → "BAC"). */
export const angName = (fig, p) => { const a = angPart(fig, p); return `${a.r[0]}${a.v}${a.r[1]}`; };

/* ── keys ──────────────────────────────────────────────────────────────── */
const NOFIG = { points: {}, lines: [], tris: [] };
function termKey(x, fig) {
  if (x.t === 'seg') return `s${segKey(x.p)}`;
  if (x.t === 'tri') return `t${triKey(x.p)}`;
  if (x.t === 'area') return `r${x.p.length === 3 ? triKey(x.p) : cyc(x.p)}`;
  if (!fig) { const s = x.p; return s.length === 3 ? `a${s[1]}:${[s[0], s[2]].sort().join('')}` : `a${s}`; }
  return `a${angKey(fig, angPart(fig, x.p))}`;
}
/* a matching (△ABC ≅ △DEF): the same matching whatever the corner order or the side the triangles are on */
function mapKey(a, b) {
  const one = (x, y) => [...x].map((q, i) => `${q}>${y[i]}`).sort().join(',');
  const u = one(a, b), v = one(b, a);
  return u < v ? u : v;
}
const cyc = (p) => {                       // a polygon's name, the same for every start corner and both directions
  const L = [...p], out = [];
  for (let i = 0; i < L.length; i++) { const r = [...L.slice(i), ...L.slice(0, i)]; out.push(r.join(''), [r[0], ...r.slice(1).reverse()].join('')); }
  return out.sort()[0];
};
/** The key of a claim: two claims with the same key say the same thing. Pass the figure to merge angle names
    that are one angle (∢OAC = ∢BAC when B lies on AO beyond O) and to resolve one-letter angles. */
export function key(c, fig) {
  const f = fig || null;
  switch (c.k) {
    case 'eq': return `eq:${[termKey(c.x, f), termKey(c.y, f)].sort().join('=')}`;
    case 'cong': return `cong:${mapKey(c.a, c.b)}`;
    case 'sim': return `sim:${mapKey(c.a, c.b)}`;
    case 'par': return `par:${[segKey(c.x), segKey(c.y)].sort().join('|')}`;
    case 'perp': return `perp:${[segKey(c.x), segKey(c.y)].sort().join('|')}`;
    case 'mid': return `mid:${c.p}:${segKey(c.s)}`;
    case 'bis': return `bis:${segKey(c.s)}:${termKey(ang(c.a), f)}`;
    case 'median': return `median:${segKey(c.s)}:${triKey(c.t)}`;
    case 'alt': return `alt:${segKey(c.s)}:${triKey(c.t)}`;
    case 'on': return `on:${c.p}:${segKey(c.s)}`;
    case 'val': return `val:${termKey(c.x, f)}=${c.v}${c.u}`;
    case 'gt': return `gt:${termKey(c.x, f)}>${termKey(c.y, f)}`;
    case 'half': return `half:${termKey(c.x, f)}<${termKey(c.y, f)}`;
    case 'ratio': {
      const one = (flip) => c.pairs.map(([a, b]) => (flip ? `${segKey(b)}/${segKey(a)}` : `${segKey(a)}/${segKey(b)}`)).sort().join(',');
      const u = one(false), v = one(true);
      return `ratio:${u < v ? u : v}`;
    }
    case 'shape': return `shape:${c.kind}:${c.kind === 'isosceles' ? `${triKey(c.p)}@${c.apex || ''}` : cyc(c.p)}`;
    default: throw new Error(`claims: unknown kind ${c && c.k}`);
  }
}
/** Do two claims say the same thing? (eq is order-free; a congruence keeps its matching, in any of its spellings) */
export const same = (a, b, fig) => !!a && !!b && key(a, fig) === key(b, fig);

/** The same two triangles as a congruence, but another matching (the vertex-order mistake). */
export function sameTrisOtherOrder(a, b) {
  if (!a || !b || a.k !== b.k || (a.k !== 'cong' && a.k !== 'sim')) return false;
  const tk = (c) => [triKey(c.a), triKey(c.b)].sort().join('|');
  return tk(a) === tk(b) && mapKey(a.a, a.b) !== mapKey(b.a, b.b);
}

/* ── parts (what the drawing marks / highlights) ───────────────────────── */
const T = (s) => [...s];
/** Where two segments meet (perpendicular): their shared letter, else a figure point on both lines. */
export function meetOf(fig, x, y) {
  const c = [...x].find((q) => y.includes(q));
  if (c) return c;
  const P = (fig && fig.points) || {};
  const onLine = (q, s) => { const [a, b] = [P[s[0]], P[s[1]]], p = P[q]; if (!a || !b || !p) return false; return Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < 1e-6 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.max(1, Math.hypot(p[0] - a[0], p[1] - a[1])); };
  return Object.keys(P).find((q) => onLine(q, x) && onLine(q, y)) || null;
}
/** The marks a claim puts on the drawing, as groups: { type:'seg'|'ang'|'right'|'par'|'tri', parts:[…] }.
    Segments are names ('AO'), angles { v, r }, triangles ['A','O','C']. */
export function marksOf(c, fig) {
  switch (c.k) {
    case 'eq': {
      const kind = c.x.t;
      if (kind === 'seg') return [{ type: 'seg', parts: [c.x.p, c.y.p] }];
      if (kind === 'ang' && c.v === 90) return [{ type: 'right', parts: [angPart(fig, c.x.p), angPart(fig, c.y.p)] }];
      if (kind === 'ang') return [{ type: 'ang', parts: [angPart(fig, c.x.p), angPart(fig, c.y.p)] }];
      return [];
    }
    case 'cong': case 'sim': return [{ type: 'tri', parts: [T(c.a), T(c.b)] }];
    case 'par': return [{ type: 'par', parts: [c.x, c.y] }];
    case 'perp': { const v = meetOf(fig, c.x, c.y); if (!v) return []; const r1 = [...c.x].find((q) => q !== v), r2 = [...c.y].find((q) => q !== v); return r1 && r2 ? [{ type: 'right', parts: [{ v, r: [r1, r2] }] }] : []; }
    case 'mid': return [{ type: 'seg', parts: [`${c.s[0]}${c.p}`, `${c.p}${c.s[1]}`] }];
    case 'bis': { const a = angPart(fig, c.a), d = c.s[0] === a.v ? c.s[1] : c.s[0]; return [{ type: 'ang', parts: [{ v: a.v, r: [a.r[0], d] }, { v: a.v, r: [d, a.r[1]] }] }]; }
    case 'median': { const [b, cc] = T(opposite(c.s, c.t)), d = c.s[1]; return [{ type: 'seg', parts: [`${b}${d}`, `${d}${cc}`] }]; }
    case 'alt': { const [b] = T(opposite(c.s, c.t)), d = c.s[1]; return [{ type: 'right', parts: [{ v: d, r: [c.s[0], b] }] }]; }
    case 'val': return c.x.t === 'ang' && c.v === 90 ? [{ type: 'right', parts: [angPart(fig, c.x.p)] }] : [];
    default: return [];
  }
}
/** Every drawing part a claim talks about, flat ({ kind, part }) — the active line's highlight. */
export function partsOf(c, fig) {
  const out = [];
  const add = (kind, part) => out.push({ kind, part });
  const termPart = (x) => (x.t === 'seg' ? add('seg', x.p) : x.t === 'ang' ? add('ang', angPart(fig, x.p)) : x.t === 'area' ? (x.p.length === 3 ? add('tri', T(x.p)) : null) : add('tri', T(x.p)));
  switch (c.k) {
    case 'eq': case 'gt': case 'half': termPart(c.x); termPart(c.y); break;
    case 'val': termPart(c.x); break;
    case 'ratio': c.pairs.flat().forEach((s) => add('seg', s)); break;
    case 'shape': break;
    case 'on': add('seg', c.s); break;
    default: for (const g of marksOf(c, fig)) for (const p of g.parts) add(g.type === 'right' ? 'ang' : g.type === 'par' ? 'seg' : g.type, p);
  }
  return out;
}

/** Replace every point letter of a claim (relabelling a drawing). */
export function relabel(c, map) {
  const r = (s) => [...s].map((q) => map[q] || q).join('');
  const rt = (x) => ({ ...x, p: r(x.p) });
  const out = { ...c };
  for (const f of ['a', 'b', 'p', 's', 't', 'apex']) if (typeof c[f] === 'string') out[f] = r(c[f]);
  if (c.k === 'par' || c.k === 'perp') { out.x = r(c.x); out.y = r(c.y); }
  else { if (c.x && typeof c.x === 'object') out.x = rt(c.x); if (c.y && typeof c.y === 'object') out.y = rt(c.y); }
  if (c.pairs) out.pairs = c.pairs.map(([a, b]) => [r(a), r(b)]);
  return out;
}
