/* Samples for /dev/geotap and geotap.test.mjs: the small figures of a card at their widest. qd-6-2-f (batch W1) sorts
   quadrilaterals by their marks: equal ticks, parallel arrows, right angles as squares only; turned 0 / 15 / -20 degrees. */
const turned = (pts, deg) => { const t = deg * Math.PI / 180; return Object.fromEntries(Object.entries(pts).map(([k, [x, y]]) => [k, [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]])); };
const quad = (A, B, C, D, more) => ({ points: { A, B, C, D }, polys: [{ id: 'q', pts: ['A', 'B', 'C', 'D'] }], ...more });
const s = (a, b, m) => ({ a, b, ...m });
const right = (v, a, b) => ({ v, a, b, right: true });
const four = [right('A', 'D', 'B'), right('B', 'A', 'C'), right('C', 'B', 'D'), right('D', 'C', 'A')];
const KINDS = [
  { say: 'מרובע, שני זוגות של צלעות נגדיות שוות', fig: quad([0, 0], [5, 0], [6.4, 2.8], [1.4, 2.8], { sides: [s('A', 'B', { ticks: 1 }), s('C', 'D', { ticks: 1 }), s('B', 'C', { ticks: 2 }), s('A', 'D', { ticks: 2 })] }) },
  { say: 'מרובע, שני זוגות של צלעות מקבילות', fig: quad([0, 0], [5, 0], [6.4, 2.8], [1.4, 2.8], { sides: [s('A', 'B', { par: 1 }), s('D', 'C', { par: 1 }), s('B', 'C', { par: 2 }), s('A', 'D', { par: 2 })] }) },
  { say: 'מרובע, ארבע זוויות ישרות', fig: quad([0, 0], [5, 0], [5, 3], [0, 3], { angles: four }) },
  { say: 'מרובע, ארבע צלעות שוות', fig: quad([-3, 0], [0, -2], [3, 0], [0, 2], { sides: ['AB', 'BC', 'CD', 'DA'].map((x) => s(x[0], x[1], { ticks: 1 })) }) },
  { say: 'מרובע, זוג אחד של צלעות מקבילות ושתי הצלעות האחרות שוות', fig: quad([0, 0], [6, 0], [4.9, 2.6], [1.1, 2.6], { sides: [s('A', 'B', { par: 1 }), s('D', 'C', { par: 1 }), s('B', 'C', { ticks: 1 }), s('A', 'D', { ticks: 1 })] }) },
];
export const MINI_QUADS = KINDS.flatMap(({ say, fig }) => [0, 15, -20].map((t) => ({ say, turn: t, fig: { ...fig, points: turned(fig.points, t) } })));
