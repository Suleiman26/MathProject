/* qtype tri-1-1-g "משולש בין מקבילים": P on AB, CD parallel to AB, the triangle PCD between them. 1. two alternate angles, 2. the
   third angle of the triangle. The letters stay A, B, C, D, P. Pure, no React. Tests: ./between-parallels.test.mjs */
import { bag, deckOf, pick, ri } from '../../equations-advanced/more-kit.js';
import { thirdMsg } from './a2-kit.js';
import { notAngle } from './iso.js';
import { DEG, angleName, checker, deg, heightOf, lenOf, plainParts, turned } from './a6-kit.js';

export const TEXT = {
  title: 'משולש בין מקבילים', text: 'הישרים [[AB]] ו-[[CD]] מקבילים, והנקודה [[P]] נמצאת על [[AB]]',
  labels: ['1. שתי זוויות', '2. הזווית השלישית במשולש'], why: 'זוויות מתחלפות בין ישרים מקבילים שוות',
  lesson: 'זוויות מתחלפות בין ישרים מקבילים שוות, וסכום הזוויות במשולש הוא [[180°]]',
};
/* the two pairs of alternate angles: [at P, at the bottom, the line that crosses] */
export const PAIRS = { C: { top: 'APC', low: 'PCD', cut: 'PC' }, D: { top: 'BPD', low: 'PDC', cut: 'PD' } };
/** what is given: both angles at P (half of the cards), or one at P and one at the bottom */
export const KINDS = [['top', 'top'], ['top', 'top'], ['top', 'low'], ['low', 'top']];
export const TURNS = [0, 0, 180, 180, 14, -14];

export function figOf(c, d, turn) {
  const cot = (x) => 1 / Math.tan(x / DEG), h = 1 / (cot(c) + cot(d)), e = 0.14, third = 180 - c - d;
  const P = turned({ A: [-e, h], B: [1 + e, h], P: [h * cot(c), h], C: [0, 0], D: [1, 0], _c: [-e, 0], _d: [1 + e, 0] }, turn);
  const at = (id, v, a, b, x) => ({ id: `a:${id}`, v, a, b, value: deg(x) });
  return {
    points: P, hide: ['_c', '_d'], polys: [{ id: 't', pts: ['P', 'C', 'D'] }],
    segs: [['A', 'P'], ['P', 'B'], ['_c', 'C'], ['D', '_d']].map(([a, b]) => ({ a, b, kind: 'main' })),
    sides: [{ a: 'A', b: 'P', par: 1 }, { a: 'C', b: 'D', par: 1 }],
    angles: [at('APC', 'P', 'A', 'C', c), at('BPD', 'P', 'B', 'D', d), at('CPD', 'P', 'C', 'D', third), at('PCD', 'C', 'P', 'D', c), at('PDC', 'D', 'P', 'C', d)],
  };
}
export function pairMsg(it, k, v) {
  const no = notAngle(v), x = it.val[k], q = PAIRS[k];
  if (no) return no;
  if (v === 180 - x) return 'זוויות מתחלפות בין ישרים מקבילים הן שוות, לא משלימות ל-[[180°]]';
  return `[[∢${it.asked[k]}]] שווה לזווית שמתחלפת איתה, ליד אותו חותך: [[${q.cut}]]`;
}
export function makeCard(r, kind, key) {
  let c, d, turn, fig, h = null;
  for (let t = 0; t < 600 && !h; t++) {
    c = ri(r, 36, 74); d = ri(r, 36, 74); turn = pick(r, TURNS);
    if (180 - c - d < 36 || Math.abs(c - d) < 6) continue;
    fig = figOf(c, d, turn);
    const l = [lenOf(fig.points, 'A', 'P'), lenOf(fig.points, 'P', 'B')];
    if (!plainParts(fig.points, ['PCD']) || Math.abs(l[0] - l[1]) / Math.max(...l) < 0.08) continue;
    h = heightOf(fig);
  }
  const how = { C: kind[0], D: kind[1] }, other = { top: 'low', low: 'top' }, order = r() < 0.5 ? ['C', 'D'] : ['D', 'C'];
  const it = { key, kind: kind.join('-'), c, d, turn, fig, h, order, val: { C: c, D: d }, given: { C: PAIRS.C[how.C], D: PAIRS.D[how.D] }, asked: { C: PAIRS.C[other[how.C]], D: PAIRS.D[other[how.D]] }, third: 180 - c - d };
  it.sig = `${it.kind}${c}|${d}`;
  it.ids = [order.map((k) => `a:${it.asked[k]}`), ['a:CPD']];
  it.figLabel = `שני ישרים מקבילים, AB ו-CD, והמשולש PCD ביניהם. זווית ${it.given.C} היא ${c} מעלות וזווית ${it.given.D} היא ${d} מעלות`;
  const n1 = order.map((k) => `∢${it.asked[k]}`);
  it.steps = [
    { label: TEXT.labels[0], names: n1, solved: [n1.map((n, i) => `[[${n} = ${deg(it.val[order[i]])}]]`).join(' ו-'), TEXT.why],
      check: checker(it, 'pair', { answers: order.map((k) => it.val[k]), names: n1.map(angleName), msg: (i, v) => pairMsg(it, order[i], v) }) },
    { label: TEXT.labels[1], names: ['∢CPD'], solved: [`[[180 - ${c} - ${d} = ${it.third}]]`, `[[∢CPD = ${deg(it.third)}]]`],
      check: checker(it, 'third', { answers: [it.third], names: [angleName('∢CPD')], msg: (_, v) => thirdMsg('CPD', c, d, v) }) },
  ];
  return it;
}
export function makeDeck(r = Math.random) { const next = bag(r, KINDS); let n = 0; return deckOf(r, () => (n++ ? next() : KINDS[0]), makeCard, 'bp'); }
