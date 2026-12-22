/* Every part of the story layer (./ctx.js) on a real figure: /dev/geoctx and ctx.test.mjs. Built like a type builds it: the numbers
   of an exercise → the figure → the parts. make(r) → { fig, under }, r = a random source 0..1 (r = () => .5: the sheet's picture). */
import { ctx, wall, ground, ladder, stepLadder, pole, block, tufts, tile, door, frame, kiteTail, trees, path, road, screen, mark, diagText } from './ctx.js';

const between = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const one = (r, list) => list[Math.floor(r() * list.length)];
const NAMES = ['A', 'B', 'C', 'D', 'E', 'F'];
const hideAll = (f) => ({ ...f, hide: Object.keys(f.points) });
/* a right triangle: C the right angle, A up, B along; the three texts */
const right = (h, w, t, flip = false) => {
  const k = flip ? -1 : 1;
  return hideAll({ points: { A: [0, h], B: [k * w, 0], C: [0, 0] }, polys: [{ id: 't', pts: ['A', 'C', 'B'] }], angles: [{ v: 'C', a: 'A', b: 'B', right: true }],
    sides: [{ a: 'A', b: 'C', ...t[0] }, { a: 'C', b: 'B', ...t[1] }, { a: 'A', b: 'B', ...t[2] }] });
};
const shape = (pts, sides, more = {}) => {
  const n = NAMES.slice(0, pts.length);
  return { points: Object.fromEntries(n.map((k, i) => [k, pts[i]])), polys: [{ id: 'q', pts: n }], sides: sides.map(([a, b, t]) => ({ a, b, ...t })), ...more };
};
const V = (v) => ({ value: String(v) }), Q = { ask: true };
const TRI = [[4, 3, 5], [12, 5, 13], [8, 6, 10], [7.5, 4, 8.5], [6, 2.5, 6.5], [12, 9, 15]];

export const SAMPLES = [
  { id: 'ladder', name: 'סולם, קיר וחלון', used: 'py-1-1-f', make: (r) => { const [h, w, c] = one(r, TRI); return { fig: { ...right(h, w, [V(h), Q, V(c)], r() < 0.4), frame: [[0, h * 1.08]] }, under: ctx(wall(['C', 'A'], { window: true, floor: { from: 'B' } }), ladder(['B', 'A'])) }; } },
  { id: 'wall', name: 'סולם וקיר בלי חלון', used: '', make: (r) => { const [h, w, c] = one(r, TRI); return { fig: right(h, w, [Q, V(w), V(c)], r() < 0.6), under: ctx(wall(['C', 'A'], { floor: { from: 'B' } }), ladder(['B', 'A'])) }; } },
  { id: 'pole', name: 'עמוד וכבל', used: 'tri-3-1-c', make: (r) => { const [w, h, c] = one(r, TRI); return { fig: right(h, w, [V(h), V(w), Q], r() < 0.4), under: ctx(pole(['C', 'A'], { word: 'עמוד' }), ground(['B', 'C']), mark('line', 'כבל')) }; } },
  { id: 'ramp', name: 'רמפה', used: 'tri-3-1-c', make: (r) => { const h = between(r, 2, 4), w = h * 3 + between(r, 0, 4); return { fig: right(h, w, [V(h), V(w), Q], r() < 0.6), under: ctx(block(['C', 'A']), ground(['B', 'C'], { ends: ['B'] }), mark('line', 'רמפה')) }; } },
  { id: 'step', name: 'סולם מתקפל', used: 'tri-3-8-f', make: (r) => { const a = between(r, 62, 76), h = Math.tan((a * Math.PI) / 180); return { fig: hideAll({ ...shape([[0, h], [-1, 0], [1, 0]], [['A', 'B', { ticks: 1 }], ['A', 'C', { ticks: 1 }]]), angles: [{ v: 'A', a: 'B', b: 'C', ask: true }, { v: 'B', a: 'A', b: 'C', value: `${a}°` }] }), under: ctx(stepLadder(['A', 'B', 'C']), ground(['B', 'C'])) }; } },
  { id: 'garden', name: 'גינה', used: 'tri-3-2-c', make: (r) => { const [w, h, c] = one(r, TRI); return { fig: right(h, w, [V(h), V(w), V(c)], r() < 0.6), under: ctx(tufts(['A', 'B', 'C'], { word: 'גינה' })) }; } },
  { id: 'tile', name: 'ריצוף חדר', used: 'qd-1-1-b', make: (r) => { const s = between(r, 2, 6), t = one(r, [0.25, 0.4, 0.5]); return { fig: shape([[0, 0], [s, 0], [s, s], [0, s]], [['A', 'B', V(s)]], { angles: ['A', 'B', 'C'].map((v, i) => ({ v, a: NAMES[(i + 3) % 4], b: NAMES[i + 1], right: v !== 'A' })).filter((x) => x.right), hide: ['A', 'B', 'C', 'D'] }), under: ctx(tile(['A', 'B', 'D'], { size: t, word: '50 על 50' })) }; } },
  { id: 'room', name: 'חדר עם דלת', used: 'שמור', make: (r) => { const W = between(r, 7, 11), H = between(r, 5, 6), c = between(r, 2, 4), d = 2; return { fig: hideAll(shape([[0, 0], [W, 0], [W, H - d], [W - c, H - d], [W - c, H], [0, H]], [['A', 'B', V(W)], ['A', 'F', V(H)], ['C', 'D', V(c)], ['B', 'C', V(H - d)]])), under: ctx(door(['F', 'E'], { at: 0.5 })) }; } },
  { id: 'window', name: 'חלון בצורת מעוין', used: 'qd-3-2-b', make: (r) => { const a = between(r, 5, 7), b = between(r, 3, 5); return { fig: diagText(diagText(hideAll(shape([[0, b], [a, 0], [0, -b], [-a, 0]], [], { segs: [{ a: 'A', b: 'C', kind: 'helper' }, { a: 'B', b: 'D', kind: 'helper' }] })), ['A', 'C'], 2 * b * 10, { at: [0.5, 0.9] }), ['D', 'B'], 2 * a * 10, { at: [0.53, 0.77] }), under: ctx(frame(['A', 'B', 'C', 'D'])) }; } },
  { id: 'kite', name: 'עפיפון', used: 'qd-6-2-a', make: (r) => { const b = between(r, 3, 4), t = between(r, 2, 3), l = between(r, 5, 7); return { fig: { ...diagText(diagText(hideAll(shape([[0, t], [b, 0], [0, -l], [-b, 0]], [], { segs: [{ a: 'A', b: 'C', kind: 'helper' }, { a: 'B', b: 'D', kind: 'helper' }] })), ['A', 'C'], (t + l) * 10, { at: [t / (t + l), 0.64] }), ['D', 'B'], 2 * b * 10, { at: [0.5, 0.95], side: 'in' }), frame: [[0, -l - (t + l) * 0.14]] }, under: ctx(kiteTail('C')) }; } },
  { id: 'park', name: 'פארק ושביל', used: 'py-2-1-c', make: (r) => { const [w, h, c] = one(r, [[80, 60, 100], [120, 50, 130], [240, 70, 250], [60, 80, 100], [70, 240, 250]]); return { fig: diagText(shape([[0, 0], [w, 0], [w, h], [0, h]], [['A', 'B', V(w)], ['B', 'C', V(h)]], { segs: [{ a: 'A', b: 'C', kind: 'helper' }], hide: ['B', 'D'], angles: [{ v: 'B', a: 'A', b: 'C', right: true }], c }), ['A', 'C'], c, { at: w > h ? [0.25, 0.45] : [0.15, 0.35] }), under: ctx(trees(['A', 'B', 'C', 'D'], ['D', 'B']), path(['A', 'C'], { word: 'שביל' })) }; } },
  { id: 'road', name: 'מגרש ליד הכביש', used: 'qd-5-2-f', make: (r) => { const b = between(r, 9, 12), h = between(r, 4, 6), t = between(r, 4, 6), o = between(r, 1, 2); return { fig: hideAll(shape([[0, 0], [b, 0], [o + t, h], [o, h]], [['A', 'B', { ...V(b), side: 'in' }], ['C', 'D', V(t)]])), under: ctx(road(['A', 'B'], { word: 'כביש' })) }; } },
  { id: 'screen', name: 'מסך', used: 'py-2-1-f', make: (r) => { const [w, h, c] = one(r, [[4, 3, 5], [16, 9, 18], [12, 5, 13]]); return { fig: hideAll(shape([[0, 0], [w, 0], [w, h], [0, h]], [['A', 'B', Q], ['A', 'C', V(c)], ['B', 'C', V(h)]], { segs: [{ a: 'A', b: 'C', kind: 'helper' }], angles: [{ v: 'B', a: 'A', b: 'C', right: true }] })), under: ctx(screen(['A', 'B', 'C', 'D'])) }; } },
];
