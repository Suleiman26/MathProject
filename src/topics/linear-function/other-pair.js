/* "אותו ישר, זוג אחר" (qtypes lf-9-1-f), tab "תרגול נוסף" of chapter "9. ישר מ-2 נקודות" (sort plan 2026-12-21, batch 2).
   A line given by two points; four other pairs of points into three boxes: the same line / the same slope but another
   line / another slope. Pure logic, no React. Tests: node --test src/topics/linear-function/other-pair.test.mjs
   m in ±1..±4, ±0.5; b whole. SAME two more points of the line; SHIFT the line 1–3 up or down; OTHER one point ON the line
   and one off it, so "one point fits → the same line" fails. Every round has a SHIFT and an OTHER (so "the slope fits →
   the same line" fails too); SAME is empty on about 1 round in 5. No pair has equal x (its line would have no slope);
   at most one two-digit number on a card. */
import { ri, pick, shuffle } from './more-kit.js';
import { firstThen } from '../../components/sort/sort-core.js';

export const TEXT = {
  title: 'אותו ישר, זוג אחר',
  label: 'מיון הזוגות',
  ask: 'איזה ישר קובע כל זוג נקודות?',
  lesson: 'אותו ישר הוא גם אותו שיפוע וגם נקודה משותפת. רק אחד מהם לא מספיק',
};
export const BOXES = [{ id: 'same', title: 'אותו ישר' }, { id: 'shift', title: 'אותו שיפוע, ישר אחר' }, { id: 'other', title: 'שיפוע אחר' }];
const SLOPES = [0.5, 1, 1, 2, 2, 3, 3, 4];
const NICE = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
const pt = ([x, y]) => `(${x}, ${y})`;
const slopeOf = ([p, q]) => (q[1] - p[1]) / (q[0] - p[0]);

/** box, the pair (x ascending) */
export function card(box, pair) {
  const m = slopeOf(pair), b = pair[0][1] - m * pair[0][0];
  return { math: pair.map(pt).join(', '), box, pair, m, b, note: `[[m = ${m}, b = ${b}]]` };
}
const round = (line, cards) => {
  const m = slopeOf(line), b = line[0][1] - m * line[0][0];
  return { line, m, b, cards: cards.map((c, i) => ({ ...c, id: `k${i}`, ours: { m, b, p: line[0] } })), sig: `${line}|${cards.map((c) => c.math).sort().join('|')}` };
};
const twoDigits = (pair) => pair.flat().filter((v) => Math.abs(v) > 9).length;
const okCard = (c) => c.math.length <= 18 && twoDigits(c.pair) <= 1 && c.pair.flat().every((v) => Number.isInteger(v) && Math.abs(v) <= 14) && Math.abs(c.b) <= 12 && c.note.length <= 22;

/** [same, shift, other] and how often */
const MIX = [[[1, 2, 1], 0.24], [[2, 1, 1], 0.14], [[0, 2, 2], 0.17], [[1, 1, 2], 0.4], [[0, 3, 1], 0.05]];
function mixOf(r) { let u = r(); for (const [m, w] of MIX) { u -= w; if (u < 0) return m; } return MIX[0][0]; }

export function make(r = Math.random) {
  const mix = mixOf(r);                             // chosen once: the retries below must not change how often a box is empty
  for (;;) {
    const m = pick(r, SLOPES) * pick(r, [-1, 1]), b = ri(r, -5, 5), step = Number.isInteger(m) ? 1 : 2;
    const at = (x, up = 0) => [x, m * x + b + up];
    const x0 = step * ri(r, -2, 2), line = [at(x0), at(x0 + step * ri(r, 1, 2))];
    const twoX = () => { const a = step * ri(r, step === 2 ? -3 : -5, 2); return [a, a + step * ri(r, 1, 3)]; };
    const gen = {
      same: () => card('same', twoX().map((x) => at(x))),
      shift: () => { const s = pick(r, [-3, -2, -1, 1, 2, 3]); return card('shift', twoX().map((x) => at(x, s))); },
      other: () => {
        const a = at(step * ri(r, step === 2 ? -3 : -5, 4)), v = pick(r, NICE) * pick(r, [-1, 1]), d = pick(r, [-3, -2, -1, 1, 2, 3]);
        return v === m ? null : card('other', [a, [a[0] + d, a[1] + v * d]].sort((p, q) => p[0] - q[0]));
      },
    };
    const out = [];
    BOXES.forEach((box, i) => { for (let n = 0; n < mix[i]; n++) { let c = null; for (let t = 0; t < 40 && !c; t++) { const g = gen[box.id](); if (g && okCard(g)) c = g; } out.push(c); } });
    if (out.some((c) => !c) || line.flat().some((v) => Math.abs(v) > 9)) continue;
    const given = line.map(pt), all = out.flatMap((c) => c.pair.map(pt));
    // a card never repeats one of the two given points, and no two cards share a point
    if (all.some((p) => given.includes(p)) || new Set(all).size < all.length) continue;
    return round(line, shuffle(r, out));
  }
}
/** Sulaiman's example (and one more pair of the line) */
export const FIRST = [round([[1, 1], [3, 5]], [
  card('shift', [[0, 1], [2, 5]]), card('same', [[0, -1], [2, 3]]), card('other', [[2, 3], [4, 8]]), card('same', [[-1, -3], [4, 7]]),
])];
export const head = (it) => `הישר שלנו עובר דרך [[${pt(it.line[0])}]] ודרך [[${pt(it.line[1])}]]`;

export function why(c, said) {
  const { m, b, p } = c.ours, [q] = c.pair;
  if (c.box === 'other') return `השיפוע בין שתי הנקודות הוא [[${c.m}]], ובישר שלנו [[${m}]]`;
  if (said === 'other') return `השיפוע בין שתי הנקודות הוא [[${c.m}]], כמו בישר שלנו`;
  if (c.box === 'same') return `גם השיפוע בין [[${pt(q)}]] ל-[[${pt(p)}]] הוא [[${m}]]`;
  return `השיפוע שווה, אבל כש-[[x = ${q[0]}]] הישר שלנו עובר ב-[[y = ${m * q[0] + b}]], ולא ב-[[y = ${q[1]}]]`;
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why });
export const deck = (deal) => firstThen(FIRST, deal);
