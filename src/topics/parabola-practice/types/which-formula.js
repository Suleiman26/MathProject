/* "איזו נוסחה מתאימה לגרף?" (qtypes pp-1-1-a), chapter "1. השפעת מקדמים". A drawn parabola y = ax^2 + c and four
   formulas that differ in three features: the opening (sign of a), the width (|a|: narrow N or wide W) and the free
   number c. One choice step. Pure logic, no React. Tests: ./which-formula.test.mjs
   The four options (Fable reviews: width must be needed; result review: parity share 0):
     50% "same sign": all 4 open the same way, the 4 (width, c) pairs: width AND c are both needed;
     50% "same c": all 4 cut the y-axis at the same point, the 4 (sign, width) pairs: sign AND width needed.
     (A "parity" set, 000 / 011 / 101 / 110, is still built in but has share 0: any 2 features decided it.)
   So a student who never looks at the width wins ½ (test ≤ 55%), one who ignores the sign or c ¾; picture-blind 25%.
   The graph window (MUST 2, 3): x [-4, 4]; y holds 0 at least 1 unit inside (the x-axis and its numbers are always
   drawn) and the vertex 2 units inside; the marked point (x0, a·x0^2 + c) is on the grid: x0 = 2 when |a| = ½. */
import { fq, pt, pick, shuffle, deckOf } from './pp-kit.js';
import { num } from '../../new/core.js';

export const TEXT = {
  title: 'איזו נוסחה?', label: 'בחירת הנוסחה',
  ask: 'בחרו את הנוסחה של הפרבולה שבגרף:',
  lesson: 'הסימן של [[a]] קובע את כיוון הפתיחה, [[|a|]] את הרוחב, ו-[[c]] את נקודת החיתוך עם ציר [[y]]',
};
export const WIDTHS = [[2, 0.5], [2, 1], [3, 1]];   // (N, W): narrow, wide
export const SET_SHARE = { parity: 0, sign: 0.5, c: 0.5 };
const PARITY = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];

const cPair = (r) => {
  for (;;) {
    const c1 = Math.floor(r() * 7) - 3, c2 = Math.floor(r() * 7) - 3;
    if (Math.abs(c1 - c2) >= 2) return [c1, c2];
  }
};

/** the window, the marked points and the picture's alt text for y = ax^2 + c */
export function windowOf(a, c) {
  const up = a > 0;
  const y = up ? [Math.min(c - 2, -1), c + 6] : [c - 6, Math.max(c + 2, 1)];
  const x0 = Math.abs(a) === 0.5 ? 2 : 1;
  const y0 = a * x0 * x0 + c;
  const points = [{ x: 0, y: c }, { x: -x0, y: y0 }, { x: x0, y: y0 }];
  return { x: [-4, 4], y, points, x0, y0 };
}

export function make(r = Math.random, key = 'w1') {
  const u = r();
  const kind = u < SET_SHARE.parity ? 'parity' : u < SET_SHARE.parity + SET_SHARE.sign ? 'sign' : 'c';
  const [N, W] = pick(r, WIDTHS);
  const cs = cPair(r);
  // bits: s (0 = up, 1 = down), w (0 = narrow, 1 = wide), c (0 = cs[0], 1 = cs[1])
  const base = [r() < 0.5 ? 1 : 0, r() < 0.5 ? 1 : 0, r() < 0.5 ? 1 : 0];
  let bits;
  if (kind === 'parity') bits = PARITY.map((p) => p.map((b, i) => b ^ base[i]));
  else if (kind === 'sign') bits = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([w, cc]) => [base[0], w, cc]);
  else bits = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([s, w]) => [s, w, base[2]]);
  const opts = bits.map(([s, w, cc]) => {
    const a = (s ? -1 : 1) * (w ? W : N), c = cs[cc];
    return { key: `${a}|${c}`, a, c, bits: [s, w, cc], text: `[[y = ${fq(a, 0, c)}]]` };
  });
  const right = pick(r, opts);
  const g = windowOf(right.a, right.c);
  return {
    key, kind, N, W, a: right.a, c: right.c, right: right.key,
    opts: shuffle(r, opts), g, sig: `${right.a}|${right.c}|${kind}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(make, r, 'w');

const openWord = (a) => (a > 0 ? 'כלפי מעלה (∪)' : 'כלפי מטה (∩)');

/** the message for a wrong pick: one line per feature that differs (at most 2: the sets never differ in all 3) */
export function wrongFor(it, said) {
  const o = it.opts.find((x) => x.key === said);
  const lines = [];
  if (Math.sign(o.a) !== Math.sign(it.a)) lines.push(`הפרבולה פתוחה ${openWord(it.a)}, ולכן [[${it.a > 0 ? '0 < a' : 'a < 0'}]]`);
  if (Math.abs(o.a) !== Math.abs(it.a)) {
    const { x0, y0 } = it.g;
    const v = o.a * x0 * x0 + o.c;
    // the picked formula can pass the same dot (its c differs too, and the c line says so): then name the width
    lines.push(v !== y0
      ? `הפרבולה שבגרף עוברת ב-[[${pt(x0, y0)}]], ובנוסחה שבחרתם כאשר [[x = ${x0}]] מקבלים [[y = ${num(v)}]]`
      : `הפרבולה שבגרף ${Math.abs(it.a) > Math.abs(o.a) ? 'צרה' : 'רחבה'} יותר מזו שבחרתם`);
  }
  if (o.c !== it.c) {
    if (it.c === 0) lines.push(`הפרבולה עוברת בראשית, ולא ב-[[${pt(0, o.c)}]]`);
    else if (o.c === 0) lines.push(`הפרבולה חותכת את ציר [[y]] ב-[[${pt(0, it.c)}]], ולא עוברת בראשית`);
    else lines.push(`הפרבולה חותכת את ציר [[y]] בנקודה [[${pt(0, it.c)}]], ולא ב-[[${pt(0, o.c)}]]`);
  }
  return lines.join('\n');
}
export function why(it) {
  const { x0, y0 } = it.g;
  const tail = it.c === 0 ? 'וגם בראשית' : `וחותכת את ציר [[y]] ב-[[${pt(0, it.c)}]]`;
  return `פתוחה ${it.a > 0 ? 'כלפי מעלה' : 'כלפי מטה'}, עוברת ב-[[${pt(x0, y0)}]] ${tail}`;
}
export function alt(it) {
  const p = it.g.points;
  return `גרף של פרבולה ${it.a > 0 ? 'פתוחה כלפי מעלה' : 'פתוחה כלפי מטה'} שעוברת בנקודות ${p.map((q) => pt(q.x, q.y).replace(/-/g, '−')).join(', ')}`;
}
