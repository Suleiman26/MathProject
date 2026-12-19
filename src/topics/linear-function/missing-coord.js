/* "מצאו את השיעור החסר" (qtypes lf-5-1-c), tab "תרגול נוסף" of chapter "5. חישוב שיפוע" (no sub-units).
   The slope between two points is given; one coordinate is k. Step 1: choose the equation (4 options), step 2: k.
   Pure logic, no React. Tests: node --test src/topics/linear-function/missing-coord.test.mjs
   Card: m in ±2..±4 (Fable: with m = ±1 the flipped equation has the same solution); P₁ = (x₁, y₁) with x₁ in −6..6,
   y₁ in −8..8; Δx in ±1..±5, Δy = m·Δx. k hides a y in 60% of cards and an x in 40%, in either point. The answer is
   in −12..12, is not 0, is not a number shown nor m; the known coordinate subtracted with k is not 0 (else "+"
   would equal "−").
   Step 1 options, a 2 × 2 set with no "centre" (Fable): right, flipped (x over y), mixed order, flipped + mixed; on
   about a third of cards "plus" (a + in the part with k, the other part first minus second) replaces the mixed-order
   one: the "most like the others" option is then right 1 time in 3 (≈ 28% overall, test). Second point minus
   first point, written with minus() (brackets around a negative). Every wrong option has another solution. */
import { checkMixed, same } from '../statistics/num-check.js';
import { ri, pick, shuffle, minus, plus, fracStr, wholeRatio, noDotNote } from './more-kit.js';

export const TEXT = {
  title: 'מצאו את השיעור החסר',
  label1: 'המשוואה',
  ask1: 'איזו משוואה מתאימה לנתונים?',
  why1: 'הפרש ה-[[y]] במונה והפרש ה-[[x]] במכנה, באותו סדר',
  label2: 'השיעור החסר',
};
export const MSG1 = {
  F: 'השיפוע הוא הפרש ה-[[y]] חלקי הפרש ה-[[x]]: ה-[[y]] במונה',
  Mx: 'במונה ובמכנה מחסרים באותו סדר',
  FM: 'ה-[[y]] במונה, ובמונה ובמכנה מחסרים באותו סדר',
  P: 'בין השיעורים מחסרים, לא מחברים',
};

export function make(r = Math.random) {
  const yHidden = r() < 0.6;
  const second = r() < 0.5; // k in the second point
  for (;;) {
    const m = pick(r, [2, 3, 4]) * pick(r, [-1, 1]);
    const x1 = ri(r, -6, 6), y1 = ri(r, -8, 8);
    const dx = ri(r, 1, 5) * pick(r, [-1, 1]);
    const P = [{ x: x1, y: y1 }, { x: x1 + dx, y: y1 + m * dx }];
    const hid = { p: second ? 1 : 0, c: yHidden ? 'y' : 'x' };
    const ans = P[hid.p][hid.c];
    const paired = P[1 - hid.p][hid.c];
    const shown = [P[0].x, P[0].y, P[1].x, P[1].y].filter((v, i) => i !== hid.p * 2 + (hid.c === 'y' ? 1 : 0));
    if (P.some((q) => Math.abs(q.x) > 12 || Math.abs(q.y) > 12)) continue;
    if (ans === 0 || paired === 0 || shown.includes(ans) || ans === m) continue;
    const third = r() < 1 / 3 ? 'Mx' : null; // "plus" takes the mixed-order option's place (so no option is a centre)
    const keys = ['R', 'F', 'Mx', 'FM'].map((k) => (k === third ? 'P' : k));
    const it = { m, P, hid, ans, shown, sig: `${P[0].x},${P[0].y},${P[1].x},${P[1].y}` };
    it.opts = shuffle(r, keys);
    return it;
  }
}

/** a coordinate as shown: its number, or 'k' */
const C = (it, p, c) => (it.hid.p === p && it.hid.c === c ? 'k' : it.P[p][c]);
const val = (it, p, c, k) => (it.hid.p === p && it.hid.c === c ? k : it.P[p][c]);
export const pointText = (it, p) => `(${C(it, p, 'x')}, ${C(it, p, 'y')})`;
export const head = (it) => `מצאו את [[k]], אם השיפוע בין [[${pointText(it, 0)}]] ל-[[${pointText(it, 1)}]] הוא [[${it.m}]]`;

/* each option: { num, den } as texts and as functions of k */
function parts(it, key) {
  const ky = it.hid.c === 'y';
  const Y = (k) => val(it, 1, 'y', k) - val(it, 0, 'y', k), X = (k) => val(it, 1, 'x', k) - val(it, 0, 'x', k);
  const yT = minus(C(it, 1, 'y'), C(it, 0, 'y')), xT = minus(C(it, 1, 'x'), C(it, 0, 'x'));
  const yR = minus(C(it, 0, 'y'), C(it, 1, 'y')), xR = minus(C(it, 0, 'x'), C(it, 1, 'x'));
  const yP = plus(C(it, 1, 'y'), C(it, 0, 'y')), xP = plus(C(it, 1, 'x'), C(it, 0, 'x'));
  const sY = (k) => val(it, 1, 'y', k) + val(it, 0, 'y', k), sX = (k) => val(it, 1, 'x', k) + val(it, 0, 'x', k);
  switch (key) {
    case 'R': return { n: yT, d: xT, fn: Y, fd: X };
    case 'F': return { n: xR, d: yR, fn: (k) => -X(k), fd: (k) => -Y(k) }; // reversed in both parts: every part appears twice
    case 'Mx': return { n: yT, d: xR, fn: Y, fd: (k) => -X(k) };
    case 'FM': return { n: xT, d: yR, fn: X, fd: (k) => -Y(k) };
    // plus: a + in the part with k, the other part first minus second (it shares no more with R than the others do)
    default: return ky ? { n: yP, d: xR, fn: sY, fd: (k) => -X(k) } : { n: yR, d: xP, fn: (k) => -Y(k), fd: sX };
  }
}
export const eqText = (it, key) => { const p = parts(it, key); return `{${p.n}|${p.d}} = ${it.m}`; };
/** the k that makes the option true (null: none) */
export function solve(it, key) {
  const p = parts(it, key);
  const g = (k) => p.fn(k) - it.m * p.fd(k);
  const a = g(1) - g(0);
  if (a === 0) return null;
  const k = -g(0) / a;
  return Math.abs(p.fd(k)) < 1e-9 ? null : k;
}
export const msg1 = (it, key) => MSG1[key];

/* step 2: k, checked by value: put the typed v into the slope */
export const rows2 = () => [{ name: 'k =', unit: '' }];
export function msg2(it, v) {
  const p = parts(it, 'R');
  const n = p.fn(v), d = p.fd(v);
  if (Math.abs(d) < 1e-9) return `עם [[k = ${v}]] הפרש ה-[[x]] הוא [[0]], ואי אפשר לחלק ב-[[0]]`;
  if (same(n / d, -it.m)) return `עם [[k = ${v}]] השיפוע יוצא [[${-it.m}]] ולא [[${it.m}]]: בדקו את הסימן`;
  const [a, b] = wholeRatio(n, d);
  return `עם [[k = ${v}]] השיפוע יוצא [[${fracStr(a, b)}]] ולא [[${it.m}]]`;
}
export const check2 = (it, vals) => noDotNote(checkMixed([it.ans], vals, (i, v) => msg2(it, v), ['[[k]]']));
export const solved2 = (it) => `[[k = ${it.ans}]]`;

export function lesson(it) {
  const p = parts(it, 'R');
  const ky = it.hid.c === 'y';
  const known = ky ? p.fd(0) : p.fn(0);
  const eq = ky ? `{${p.n}|${known}} = ${it.m}` : `{${known}|${p.d}} = ${it.m}`;
  return `מציבים בנוסחת השיפוע ופותרים: [[${eq}]], ולכן [[k = ${it.ans}]]`;
}
