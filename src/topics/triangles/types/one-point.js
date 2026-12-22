/* qtype tri-3-7-e "נקודה אחת, שלושה תפקידים": drag D along the side BC until AD is a median / an altitude / an angle bisector.
   Rounds 1 and 2 (one scalene triangle): two of the three roles, two different places. Step 3 (an isosceles triangle): the third role,
   and the same place does all three. Pure, no React; the drag step: src/components/geo/GeoDrag.jsx. */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { angleDeg, toScreen, arcPath } from '../../../components/geo/geo-core.js';
import { add, sub, mul, unit } from '../../new/chapters/geometry/geo.js';

export const ROLES = ['alt', 'med', 'bis'];
export const NAMES = { alt: 'גובה', med: 'תיכון', bis: 'חוצה זווית' };
export const TEXT = {
  title: 'נקודה אחת, שלושה תפקידים',
  lesson: 'במשולש שווה שוקיים הגובה לבסיס, התיכון לבסיס וחוצה זווית הראש הם אותו קטע. במשולש שונה צלעות אלה שלושה קטעים שונים',
  hint: 'גררו את הנקודה ולחצו על "בדיקה". הזוויות מעוגלות למעלות שלמות',
};
/** AB, BC, AC with all three feet on whole units; the feet from B */
export const TRIS = [
  { c: 10, a: 12, b: 14, alt: 2, bis: 5, med: 6 }, { c: 12, a: 14, b: 16, alt: 3, bis: 6, med: 7 }, { c: 14, a: 16, b: 18, alt: 4, bis: 7, med: 8 },
  { c: 16, a: 18, b: 20, alt: 5, bis: 8, med: 9 }, { c: 16, a: 20, b: 24, alt: 2, bis: 8, med: 10 }, { c: 18, a: 20, b: 22, alt: 6, bis: 9, med: 10 },
];
/** isosceles: the base and a leg. No apex that looks right (84–96°), no leg that looks like the base (8%), not flat and not a needle */
export const ISO = [10, 12, 14, 16].flatMap((a) => Array.from({ length: 12 }, (_, i) => a / 2 + 1 + i).map((leg) => ({ a, leg }))).filter(({ a, leg }) => {
  const base = Math.acos(a / 2 / leg) * 180 / Math.PI, apex = 180 - 2 * base;
  return base >= 38 && base <= 70 && (apex < 84 || apex > 96) && Math.abs(leg - a) / Math.max(leg, a) >= 0.08;
});
/** [the vertex, the side's two ends, the point] */
export const LETTERS = [['A', 'B', 'C', 'D'], ['K', 'L', 'M', 'N'], ['P', 'Q', 'R', 'S'], ['D', 'E', 'F', 'G']];
export const PAD = 24;
export const GRIP = 30;
const UNDER = 28;

const deg = (x) => `${Math.round(x)}°`;
const N = (s) => `[[${s}]]`;

/** one triangle: BC flat at the bottom, room under it for the whole handle (30 + 22 px), on the lowest stage that does not make it smaller */
function part({ a, foot, h, ab, ac }, l) {
  const scale = (H) => Math.min((H - 2 * PAD - UNDER) / h, (288 - 2 * PAD) / a), s = scale(240), H = [168, 200, 240].find((x) => scale(x) === s);
  const [v, b, c, d] = l, A = [foot, h], step = s >= 16 ? 0.5 : 1;   // neighbouring places ≥ 8 px apart
  return {
    a, l, A, step, H,
    fig: { points: { [v]: A, [b]: [0, 0], [c]: [a, 0] }, polys: [{ id: 't', pts: [v, b, c] }], sides: [{ a: v, b, value: String(ab) }, { a: v, b: c, value: String(ac) }], frame: [[0, -UNDER / s], [a, h]] },
    figLabel: `משולש ${v}${b}${c} והנקודה ${d} על הצלע ${b}${c}`,
    move: { kind: 'path', pts: [[1, 0], [a - 1, 0]], step },
  };
}
export const scalene = (t, mirror, l) => ({
  ...part({ a: t.a, foot: mirror ? t.a - t.alt : t.alt, h: Math.sqrt(t.c * t.c - t.alt * t.alt), ab: mirror ? t.b : t.c, ac: mirror ? t.c : t.b }, l),
  at: Object.fromEntries(ROLES.map((k) => [k, mirror ? t.a - t[k] : t[k]])),
});
export const isosceles = ({ a, leg }, l) => ({ ...part({ a, foot: a / 2, h: Math.sqrt(leg * leg - a * a / 4), ab: leg, ac: leg }, l), at: { alt: a / 2, med: a / 2, bis: a / 2 } });

/** what is measured when the point stands x from the side's first end */
export function measure(p, x) {
  const [v, b, c, d] = p.l, D = [x, 0], B = [0, 0], C = [p.a, 0];
  return { [b + d]: String(x), [d + c]: String(p.a - x), [`∢${b}${v}${d}`]: deg(angleDeg(B, p.A, D)), [`∢${d}${v}${c}`]: deg(angleDeg(D, p.A, C)), [`∢${v}${d}${b}`]: deg(angleDeg(p.A, D, B)) };
}
/** the live numbers: what is compared stands on one row */
export function rows(p, x) { const e = Object.entries(measure(p, x)).map(([name, value]) => ({ name, value })); return [e.slice(0, 2), e.slice(2, 4), e.slice(4)]; }

export function message(p, role, x) {
  const m = Object.entries(measure(p, x)).map(([k, v]) => N(`${k} = ${v}`));
  if (role === 'med') return `תיכון מגיע לאמצע הצלע, וכאן ${m[0]} ו-${m[1]}`;
  if (role === 'bis') return `חוצה זווית יוצר שתי זוויות שוות, וכאן ${m[2]} ו-${m[3]}`;
  return `גובה מאונך לצלע, וכאן ${m[4]}`;
}
export function solved(p, role) {
  const [v, b, c, d] = p.l, s = N(v + d);
  if (role === 'med') return `${N(`${b}${d} = ${d}${c}`)}, ולכן ${s} הוא תיכון`;
  if (role === 'bis') return `${N(`∢${b}${v}${d} = ∢${d}${v}${c}`)}, ולכן ${s} הוא חוצה זווית`;
  return `${N(`∢${v}${d}${b} = 90°`)}, ולכן ${s} הוא גובה`;
}
const round = (p, role, i) => {
  const [v, , , d] = p.l;
  return {
    label: `${i}. ${NAMES[role]}`, ask: `גררו את ${N(d)} כך שהקטע ${N(v + d)} יהיה ${NAMES[role]}`, role,
    check: (at) => at[d][0] === p.at[role], answer: { [d]: [p.at[role], 0] }, msg: (at) => message(p, role, at[d][0]), solved: solved(p, role),
  };
};
/** the props every drag step of a triangle shares */
const board = (p, x) => ({
  fig: p.fig, figLabel: p.figLabel, h: p.H, pad: PAD, start: { [p.l[3]]: [x, 0] }, move: p.move, grip: { [p.l[3]]: [0, GRIP] }, steps: true, hint: TEXT.hint,
  lines: (L, at, { ends = [] }) => { const o = overlay(L, p, at[p.l[3]][0], [], ends.map((e) => e.at[p.l[3]][0])); return [o.ad, ...o.old]; },
  read: (at) => rows(p, at[p.l[3]][0]), valueText: (at) => `${p.l[1]}${p.l[3]} שווה ${at[p.l[3]][0]}`,
});
/** a start that is none of the three feet and at least two units from the place asked first and from the ends */
const starts = (p, first) => { const out = []; for (let x = 2; x <= p.a - 2; x += p.step) if (!Object.values(p.at).includes(x) && Math.abs(x - p.at[first]) >= 2) out.push(x); return out; };

export function makeCard(r, order, key) {
  const [k1, k2, k3] = order.split('-'), first = key === 'first', t = first ? TRIS[0] : pick(r, TRIS), mirror = !first && r() < 0.5;
  const la = first ? LETTERS[0] : pick(r, LETTERS), i = pick(r, ISO);
  const one = scalene(t, mirror, la), two = isosceles(i, la), s1 = pick(r, starts(one, k1)), s2 = pick(r, starts(two, k3)), s = N(la[0] + la[3]);
  const [o1, o2] = [k1, k2].map((k) => NAMES[k]);
  return {
    key, order: [k1, k2, k3], one, two, sig: `${t.c}-${t.a}-${mirror}-${order}-${i.a}-${i.leg}`,
    rounds: { ...board(one, s1), over: `משולש שונה צלעות: גררו את ${N(la[3])} על הצלע ${N(la[1] + la[2])}`, rounds: [round(one, k1, 1), round(one, k2, 2)] },
    third: {
      ...board(two, s2), ...round(two, k3, 3), label: `3. ${NAMES[k3]} במשולש שווה שוקיים`,
      over: `משולש שווה שוקיים: ${N(`${la[0]}${la[1]} = ${la[0]}${la[2]}`)}`, solved: `באותה נקודה ${s} הוא גם ${o1} וגם ${o2}`,
    },
  };
}
export const ORDERS = ['med-alt-bis', 'alt-med-bis', 'alt-bis-med', 'med-bis-alt', 'bis-alt-med', 'bis-med-alt'];
/** the first exercise: the chapter's order, on the smallest triangle */
export function makeDeck(r = Math.random) {
  const deal = deckOf(r, bag(r, shuffle(r, ORDERS)), makeCard, 'op'); let first = true;
  return () => { if (first) { first = false; return makeCard(r, 'alt-med-bis', 'first'); } return deal(); };
}

/** what is drawn over the still figure, in px: AD, the places of the rounds before, and the marks of the roles that hold here */
export function overlay(L, p, x, roles, before = []) {
  const [v, b, c] = p.l, A = L.pts[v], B = L.pts[b], C = L.pts[c], D = toScreen(L, [x, 0]), out = { ad: [A, D], old: before.filter((q) => q !== x).map((q) => [A, toScreen(L, [q, 0])]) };
  if (roles.includes('alt')) { const to = Math.sign((D[0] <= (B[0] + C[0]) / 2 ? C[0] : B[0]) - D[0]) * 10; out.square = `M${D[0] + to} ${D[1]}v-10h${-to}`; }
  if (roles.includes('med')) out.ticks = [[B, D], [D, C]].map(([q, w]) => { const m = (q[0] + w[0]) / 2; return [[m, D[1] - 5], [m, D[1] + 5]]; });
  if (roles.includes('bis')) {
    const R = 36, u = [B, D, C].map((q) => unit(sub(q, A)));
    out.arcs = [[u[0], u[1]], [u[1], u[2]]].map(([q, w]) => { const m = unit(add(q, w)); return { d: arcPath(A, q, w, R), tick: [add(A, mul(m, R - 4)), add(A, mul(m, R + 4))] }; });
  }
  return out;
}
