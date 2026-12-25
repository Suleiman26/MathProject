/* qtype tri-4-1-f "הנתון שמקבלים בחינם": two triangles in one drawing, two equalities given. Step 1: tap the third one, that nobody wrote (a common side,
   vertical angles, a common angle). Step 2: the congruence theorem. The figures are exact: the two triangles really are congruent. Pure, no React. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { cornersOf, heightFor, plain, turned } from './b3-kit.js';
import { side } from './right.js';

export const TEXT = {
  title: 'הנתון שמקבלים בחינם', goal: 'רוצים להוכיח', labels: ['1. השוויון החסר', '2. משפט החפיפה'],
  ask1: 'יש עוד שוויון בין המשולשים, שלא כתוב בנתון. לחצו על הצלע או על הזווית שלו',
  hint: 'לחצו על צלע או על זווית, ואחר כך על "בדיקה"', empty: 'קודם לחצו על צלע או על זווית בציור',
  lesson: 'צלע משותפת, זווית משותפת וזוויות קודקודיות נותנות שוויון גם כשהוא לא כתוב בנתון',
};
export const THEOREMS = ['צ.צ.צ', 'צ.ז.צ', 'ז.צ.ז', 'צ.צ.ז', 'ז.ז.צ'];
export const LETTERS = ['ABCDE', 'KLMNP', 'PQRST', 'DEFGH'];
const DEG = Math.PI / 180, off = (list) => list.every((x) => x < 84 || x > 96);
/** shapes: numbers that make an honest drawing (nothing unmarked looks equal or right) */
export const SHAPES = { kite: [], para: [], bow: [], over: [] };
for (let a = 46; a <= 84; a += 1) for (let c = 46; c <= 84; c += 2) if (plain([a, c, 180 - a - c]) && a + c <= 134 && off([2 * a, 2 * c]) && Math.abs(a - c) >= 6) SHAPES.kite.push([a, c]);
for (let a = 46; a <= 88; a += 2) for (let c = 46; c <= 88; c += 2) if (a + c <= 134 && plain([a, c, 180 - a - c]) && off([a + c]) && Math.abs(a - c) >= 6) SHAPES.para.push([a, c]);
for (let e = 56; e <= 124; e += 2) for (const q of [0.74, 0.8, 0.86, 0.92, 1.1, 1.2]) {
  const x = Math.sqrt(1 + q * q - 2 * q * Math.cos(e * DEG)), A = Math.acos((1 + x * x - q * q) / (2 * x)) / DEG;
  if (plain([e, A, 180 - e - A]) && A >= 45) SHAPES.bow.push([e, q]);
}
for (let e = 54; e <= 80; e += 1) for (const t of [0.56, 0.58, 0.6, 0.62, 0.64]) {
  const x = Math.sqrt(1 + t * t - 2 * t * Math.cos(e * DEG)), at = Math.acos((t * t + x * x - 1) / (2 * t * x)) / DEG;
  if (plain([e, at, 180 - e - at])) SHAPES.over.push([e, t]);
}
/** the diagonal is the longest line in one half of the cards, and not in the other */
const cut = (list) => [list.filter(([a, c]) => 180 - a - c > Math.max(a, c)), list.filter(([a, c]) => 180 - a - c < Math.max(a, c))];
const HALVES = { kite: cut(SHAPES.kite), para: cut(SHAPES.para), bow: [SHAPES.bow], over: [SHAPES.over] };
/* a figure: pts (letters by place), lines, tri = the two triangles in matching order, free = the ids that are right, why */
const FIGS = {
  kite: ([a, c]) => { const [P, Q, R] = cornersOf(a, c); return { pts: [P, R, Q, [R[0], -R[1]]], lines: ['01', '12', '23', '30', '02'], tri: ['012', '032'], free: ['s02'] }; },
  para: ([a, c]) => { const [P, Q, R] = cornersOf(a, c); return { pts: [P, R, Q, [1 - R[0], -R[1]]], lines: ['01', '12', '23', '30', '02'], tri: ['012', '230'], free: ['s02'] }; },
  bow: ([e, q]) => { const B = [q * Math.cos(e * DEG), q * Math.sin(e * DEG)]; return { pts: [[1, 0], B, [-1, 0], [-B[0], -B[1]], [0, 0]], lines: ['01', '23', '04', '14', '24', '34'], tri: ['014', '234'], free: ['a041', 'a243'] }; },
  over: ([e, t]) => { const u = [1, 0], v = [Math.cos(e * DEG), Math.sin(e * DEG)]; return { pts: [[0, 0], u, v, [t * u[0], t * u[1]], [t * v[0], t * v[1]]], lines: ['03', '31', '04', '42', '14', '23'], tri: ['014', '023'], free: ['a102'] }; },
};
/** the eight cards of the plan. given: pairs of parts, 's' a side / 'a' an angle (its corner in the middle), by place */
export const CASES = {
  k1: { fig: 'kite', given: [['s01', 's03'], ['s12', 's23']], th: 0 },
  k2: { fig: 'kite', given: [['s01', 's03'], ['a102', 'a302']], th: 1 },
  k3: { fig: 'kite', given: [['a102', 'a302'], ['a120', 'a320']], th: 2 },
  p1: { fig: 'para', given: [['s01', 's23'], ['s12', 's03']], th: 0 },
  p2: { fig: 'para', given: [['s01', 's23'], ['a102', 'a320']], th: 1 },
  b1: { fig: 'bow', given: [['s04', 's24'], ['s14', 's34']], th: 1 },
  b2: { fig: 'bow', given: [['s04', 's24'], ['a104', 'a324']], th: 2 },
  o1: { fig: 'over', given: [['s01', 's02'], ['s04', 's03']], th: 1 },
};
/** each of the three theorems is right in a third of the cards */
export const KINDS = Object.keys(CASES), WEIGHTS = KINDS.map((k) => ({ 0: 2, 1: 1, 2: 2 })[CASES[k].th]);
const HAVE = ['שלוש צלעות', 'שתי צלעות והזווית הכלואה', 'שתי זוויות והצלע הכלואה'];
const NEED = ['שלוש צלעות', 'זווית כלואה בין שתי צלעות', 'צלע כלואה בין שתי זוויות', 'זווית מול הצלע הגדולה מבין שתיים', 'צלע לא כלואה'];
const TURNS = Array.from({ length: 12 }, (_, i) => i * 30);

export function makeCard(r, kind, key) {
  const C = CASES[kind], set = pick(r, LETTERS).split(''), k0 = C.fig === 'over' ? 0 : Math.floor(r() * 4), l = [...[0, 1, 2, 3].map((i) => set[(i + k0) % 4]), set[4]];   // the letters go around the figure
  let F, shape, fig, turn, h = null;
  const N = (s) => side(l[+s[1]], l[+s[2]]), tri3 = (s) => [...s].map((i) => l[+i]).join('');
  const bare = (s) => ({ a: [l[+s[1]], l[+s[3]]].sort(), v: l[+s[2]] });
  const single = (v) => (C.fig === 'bow' ? v !== l[4] : C.fig === 'over' ? v === l[0] : v === l[1] || v === l[3]);     // one angle at that corner: a one-letter name
  const id = (s) => (s[0] === 's' ? `s:${N(s)}` : `a:${bare(s).a[0]}${bare(s).v}${bare(s).a[1]}`);
  const name = (s) => { if (s[0] === 's') return N(s); const { a, v } = bare(s); return single(v) ? `∢${v}` : `∢${a[0]}${v}${a[1]}`; };
  const given = C.given.map((g) => shuffle(r, g)), gParts = C.given.flat();
  // two angles given (k3): the third ones are equal too (180°), so they are not there to be tapped and refused
  const more = { kite: kind === 'k3' ? [] : ['a012', 'a032'], para: ['a012', 'a230'], bow: ['a041', 'a243', 'a142', 'a340'], over: ['a102'] }[C.fig];
  for (let t = 0; t < 80 && !h; t++) {
    shape = pick(r, pick(r, HALVES[C.fig])); turn = pick(r, TURNS); F = FIGS[C.fig](shape);
    const angs = [...new Set([...gParts.filter((s) => s[0] === 'a'), ...more])].map((s) => { const g = C.given.findIndex((x) => x.includes(s)), { a, v } = bare(s); return { id: id(s), v, a: a[0], b: a[1], ...(g >= 0 ? { arcs: g + 1 } : { wide: true }) }; });
    fig = {
      points: turned(Object.fromEntries(F.pts.map((p, i) => [l[i], p])), turn),
      // lines, not polygons: a ✓ stays beside its line, also inside the figure
      segs: F.lines.map((s) => ({ a: l[+s[0]], b: l[+s[1]], kind: 'main' })),
      // the overlapping figure: the given sides lie on one another, so they are written, not marked
      sides: C.fig === 'over' ? [] : C.given.flatMap((g, i) => g.filter((s) => s[0] === 's').map((s) => ({ a: l[+s[1]], b: l[+s[2]], ticks: i + 1 }))),
      angles: angs,
    };
    h = heightFor([fig], { hs: [200, 240], parts: F.lines.map((s) => l[+s[0]] + l[+s[1]]), min: 52 });
  }
  const parts = [...F.lines.map((s) => `s${s}`), ...new Set([...gParts.filter((s) => s[0] === 'a'), ...more])];
  const targets = parts.map((s) => ({ id: id(s), name: name(s) })).sort((x, y) => (x.name < y.name ? -1 : 1)), free = F.free.map(id);
  const inTri = (s) => F.tri.some((t) => [...s.slice(1)].every((x) => t.includes(x)));
  const T = F.tri.map(tri3), eqs = given.map((g) => `${name(g[0])} = ${name(g[1])}`);
  const msg = ([x]) => {
    const s = parts.find((y) => id(y) === x), g = given.findIndex((y) => y.some((z) => id(z) === x));
    if (g >= 0) return `השוויון [[${eqs[g]}]] כבר כתוב בנתון`;
    if (!inTri(s)) return s[0] === 's' ? `[[${name(s)}]] היא לא צלע שלמה של אחד המשולשים` : `[[${name(s)}]] היא לא זווית של אחד משני המשולשים`;
    return `על [[${name(s)}]] לא נתון כלום`;
  };
  const what = C.fig === 'bow' ? `[[${name(F.free[0])} = ${name(F.free[1])}]] כי אלה זוויות קודקודיות` : C.fig === 'over' ? `[[${name(F.free[0])}]] היא זווית משותפת לשני המשולשים` : `[[${name(F.free[0])}]] היא צלע משותפת לשני המשולשים`;
  return {
    key, kind, shape, turn, fig, h, tris: T, eqs, th: C.th, letters: l,
    intro: `נתון: [[${eqs[0]}]] ו-[[${eqs[1]}]]`, goal: `[[△${T[0]} ≅ △${T[1]}]]`,
    tap: { label: TEXT.labels[0], ask: TEXT.ask1, targets, right: free, msg, solved: what, hint: TEXT.hint, empty: TEXT.empty },
    choice: {
      label: TEXT.labels[1], ask: `לפי איזה משפט [[△${T[0]} ≅ △${T[1]}]]?`, opts: shuffle(r, THEOREMS).map((t) => ({ key: t, text: t })), right: THEOREMS[C.th],
      why: `יש ${HAVE[C.th]}, ולכן [[△${T[0]} ≅ △${T[1]}]] לפי ${THEOREMS[C.th]}`, wrong: (k) => `${k} דורש ${NEED[THEOREMS.indexOf(k)]}, וכאן יש ${HAVE[C.th]}`,
    },
    figLabel: `שני המשולשים ${T[0]} ו-${T[1]} בציור אחד. נתון: ${eqs.map((e) => e.replace(/∢/g, 'זווית ').replace('=', 'שווה ל-')).join(', ')}`,
    sig: `${kind}${shape}${turn}${l.join('')}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, WEIGHTS), makeCard, 'fp');
