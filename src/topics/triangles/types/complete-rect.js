/* qtype tri-3-2-d "משלימים למלבן": a right triangle on squared paper and a coloured copy of it. Turn and drag the copy until both make a rectangle, then the
   squares of the rectangle and of the triangle. Where the half in the area formula comes from. Every place is a corner of the paper. Pure, no React. */
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes } from '../../statistics/num-check.js';
import { SAY } from './right.js';

export const TEXT = {
  title: 'משלימים למלבן', given: 'המשולש הצבעוני הוא עותק של המשולש השני',
  label1: '1. בונים מלבן', ask1: 'סובבו וגררו את המשולש הצבעוני עד ששני המשולשים יוצרים יחד מלבן',
  hint: 'גוררים עם האצבע, והכפתור מסובב ברבע סיבוב',
  still: 'קודם גררו את המשולש הצבעוני', turn: 'סיבוב', piece: 'המשולש הצבעוני',
  over: 'חלק מהמשולש הצבעוני מכסה את המשולש השני', gap: 'יש רווח בין שני המשולשים',
  slant: 'אין רווח ואין כיסוי, אבל אין בצורה הזאת ארבע זוויות ישרות', touch: 'המשולשים נוגעים, אבל הצורה היא לא מלבן',
  solved1: 'שני משולשים זהים יצרו מלבן',
  label2: '2. כמה משבצות?',
  lesson: 'כל משולש ישר זווית הוא חצי ממלבן, ולכן השטח שלו הוא מכפלת הניצבים חלקי [[2]]',
};
/** [leg along the paper, leg up]: 3–8 × 2–7, never equal */
export const LEGS = []; for (let a = 3; a <= 8; a++) for (let b = 2; b <= 7; b++) if (a !== b) LEGS.push([a, b]);

export const STAGE = { W: 288, H: 200 };
/** the corners of a triangle with legs a, b in the box [0, a] × [0, b]; corner = 0..3: where its right angle is (bottom left, bottom right, top right, top left) */
export function cornersOf(a, b, corner) {
  const B = [[0, 0], [a, 0], [a, b], [0, b]];
  return [B[corner], B[(corner + 1) % 4], B[(corner + 3) % 4]];
}
/** the copy: at = the middle of its box, turn = quarter turns to the right (screen) */
export function copyAt(card, { at, turn }) {
  const { a, b } = card, k = ((turn % 4) + 4) % 4;
  return cornersOf(a, b, card.corner).map(([x, y]) => {
    let p = [x - a / 2, y - b / 2];
    for (let i = 0; i < k; i++) p = [p[1], -p[0]];
    return [p[0] + at[0], p[1] + at[1]];
  });
}
export const boxOf = ({ a, b }, turn) => (turn % 2 ? [b, a] : [a, b]);
/** the nearest place whose corners are corners of the paper, inside the paper */
export function settle(card, { at, turn }) {
  const [w, h] = boxOf(card, turn), one = (c, size, max) => Math.min(max - size, Math.max(0, Math.round(c - size / 2))) + size / 2;
  const [[x0, y0], [x1, y1]] = card.paper;
  return { at: [one(at[0] - x0, w, x1 - x0) + x0, one(at[1] - y0, h, y1 - y0) + y0], turn: ((turn % 4) + 4) % 4 };
}
const cross = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
const area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;
/** the area two triangles share */
export function shared(T, U) {
  const ccw = cross(...U) > 0 ? U : [U[0], U[2], U[1]];
  let P = T;
  for (let i = 0; i < 3 && P.length; i++) {
    const a = ccw[i], b = ccw[(i + 1) % 3], out = [];
    P.forEach((p, k) => { const q = P[(k + 1) % P.length], u = cross(a, b, p), v = cross(a, b, q); if (u >= 0) out.push(p); if ((u > 0 && v < 0) || (u < 0 && v > 0)) { const t = u / (u - v); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
    P = out;
  }
  return P.length > 2 ? area(P) : 0;
}
const toSeg = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]); };
/** the least distance of two triangles that share no area */
export const apart = (T, U) => Math.min(...[[T, U], [U, T]].flatMap(([X, Y]) => X.flatMap((p) => Y.map((q, i) => toSeg(p, q, Y[(i + 1) % 3])))));
const id = (p) => p.join();
/** an overlap below this (in squares) is thinner than the lines: the student sees two triangles that touch */
export const SEEN_OVER = 0.25;
/** what the two triangles make now: 'rect' · 'over' · 'gap' · 'slant' (a whole leg shared: a parallelogram) · 'touch' */
export function madeOf(card, pose) {
  const T = cornersOf(card.a, card.b, card.corner), U = copyAt(card, pose);
  const sh = shared(T, U);
  if (sh > 1e-9) return sh > SEEN_OVER ? 'over' : 'touch';
  const both = T.filter((p) => U.some((q) => id(p) === id(q)));
  if (both.length === 2) return both.some((p) => id(p) === id(T[0])) ? 'slant' : 'rect';
  return apart(T, U) > 1e-9 ? 'gap' : 'touch';
}
export const keyOf = ({ at, turn }) => `${at}|${turn}`;
export function checkPose(card, pose) {
  if (keyOf(pose) === keyOf(card.start)) return { empty: true, note: TEXT.still };
  const m = madeOf(card, pose);
  return m === 'rect' ? { ok: true } : { ok: false, msg: TEXT[m] };
}
const near = (x, y) => Math.abs(x - y) < 1e-9;
export function makeCard(r, kind, key) {
  const [a, b] = kind.split('x').map(Number), corner = Math.floor(r() * 4), turn = pick(r, [0, 1, 3]), side = pick(r, [-1, 1]);
  const big = Math.max(a, b), wide = a + 1 + big, cell = Math.min(26, Math.floor((STAGE.W - 4) / wide), Math.floor((STAGE.H - 4) / big));
  const cols = Math.floor((STAGE.W - 4) / cell), rows = Math.floor((STAGE.H - 4) / cell);
  // the paper: the triangle on one side, room for the copy on the other
  const x0 = -Math.floor((cols - wide) / 2) - (side < 0 ? big + 1 : 0), y0 = -Math.floor((rows - b) / 2);
  const card = { key, kind, a, b, corner, cell, side, paper: [[x0, y0], [x0 + cols, y0 + rows]] };
  const [w] = boxOf(card, turn);
  card.start = settle(card, { at: [side > 0 ? a + 1 + w / 2 : -1 - w / 2, b / 2], turn });
  card.answer = { at: [a / 2, b / 2], turn: 2 };
  const R = a * b, T = R / 2;
  const rect = (v) => {
    if (v <= 0) return 'במלבן יש יותר מ-[[0]] משבצות';
    if (near(v, T)) return 'המלבן מורכב משני המשולשים, ולכן הוא גדול יותר';
    if (near(v, 2 * (a + b))) return 'זה ההיקף. ספרו את המשבצות שבתוך המלבן';
    if (near(v, a + b)) return 'זה סכום של שתי צלעות. ספרו את המשבצות שבתוך המלבן';
    return 'כמה משבצות יש בשורה אחת של המלבן, וכמה שורות יש בו?';
  };
  const tri = (v) => (v <= 0 ? 'במשולש יש יותר מ-[[0]] משבצות' : near(v, R) ? SAY.half : 'שני המשולשים זהים, ויחד הם ממלאים את כל המלבן');
  return {
    ...card, R, T, sig: `${kind}${corner}${turn}${side}`,
    figLabel: `דף משבצות ובו משולש ישר זווית, ולידו עותק צבעוני שלו`,
    rows: [{ name: 'מלבן', unit: 'משבצות' }, { name: 'משולש', unit: 'משבצות' }],
    check: (vals) => {
      const res = checkBoxes([R, T], vals, (i, v) => (i ? tri(v) : rect(v)), ['מלבן', 'משולש']);
      if (res.ok && near(Number(vals[0]), T) && near(Number(vals[1]), R)) return { ...res, msgs: ['המשולש קטן מהמלבן, ולא להפך'] };
      return res;
    },
    solved: `במלבן [[${a} * ${b} = ${R}]] משבצות, ובמשולש [[${R} : 2 = ${T}]]`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, LEGS.map((l) => l.join('x'))), makeCard, 'cr');
