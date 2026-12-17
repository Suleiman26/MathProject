/* "בנו את השקית" (qtypes st-3-1-b), tab "תרגול נוסף" of chapter "3. הסתברות" (no sub-units).
   A bag of N balls in three colours; the probabilities of two colours are given, the third colour is the rest.
   Type how many balls of each colour (three boxes, one check): count = probability × N, the rest = N − both.
   The reverse of the chapter (it always goes balls → probability). Pure logic, no React.
   Tests: node --test src/topics/statistics/build-bag.test.mjs
   Data: N ∈ {12, 15, 18, 20, 24, 30, 36, 40}; each given probability a/b is reduced, b divides N, b ≤ N/2;
   the three counts are all different, each ≥ 2; no count equals the numerator or the denominator of its own
   probability (so "type the denominator" is never right by chance). */
import { checkMixed, same } from './num-check.js';
import { COL } from '../new/chapters/data/util.js';
import { gcd } from '../new/core.js';

const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const fr = (n, d) => `{${n}|${d}}`;

export const SIZES = [12, 15, 18, 20, 24, 30, 36, 40];
export const COLOURS = ['blue', 'red', 'green', 'yellow', 'violet'];
export const TEXT = { title: 'בנו את השקית', label: 'כמה כדורים מכל צבע?' };

/** the reduced probabilities a/b with b | N and b ≤ N/2 */
export function probsFor(N) {
  const out = [];
  for (let b = 2; b <= N / 2; b++) if (N % b === 0) for (let a = 1; a < b; a++) if (gcd(a, b) === 1) out.push([a, b]);
  return out;
}

export function make(r = Math.random, key = 'g1') {
  for (;;) {
    const N = pick(r, SIZES);
    const ps = probsFor(N);
    const p1 = pick(r, ps), p2 = pick(r, ps);
    const c1 = (N * p1[0]) / p1[1], c2 = (N * p2[0]) / p2[1], c3 = N - c1 - c2;
    if (c3 < 2 || c1 < 2 || c2 < 2 || new Set([c1, c2, c3]).size !== 3) continue;
    if ([p1[0], p1[1]].includes(c1) || [p2[0], p2[1]].includes(c2)) continue;
    const cols = shuffle(r, COLOURS).slice(0, 3);
    return { key, N, cols, probs: [p1, p2], counts: [c1, c2, c3] };
  }
}
export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `g${n + 1}`); if (it.N !== last) break; }
    last = it.N; n += 1;
    return it;
  };
}

const many = (c) => COL[c].many, one = (c) => COL[c].one;
export const story = (it) => {
  const [x, y, z] = it.cols, [[a1, b1], [a2, b2]] = it.probs;
  return `בשקית [[${it.N}]] כדורים: ${many(x)}, ${many(y)} ו${many(z)}. מוציאים כדור אחד בלי להסתכל. ההסתברות להוציא כדור ${one(x)} היא [[${fr(a1, b1)}]], וההסתברות להוציא כדור ${one(y)} היא [[${fr(a2, b2)}]]. כל השאר ${many(z)}.`;
};
export const question = () => 'כמה כדורים מכל צבע יש בשקית?';
export const rows = (it) => it.cols.map((c) => ({ name: many(c), unit: '' }));

/** the message for a wrong value v in box i; all = the three boxes read */
export function msgFor(it, i, v, all = []) {
  const { N, cols, probs, counts } = it;
  if (i < 2) {
    const [a, b] = probs[i];
    if (same(v, b)) return `[[${b}]] הוא המכנה של ההסתברות, לא מספר הכדורים ה${many(cols[i])}. ההסתברות היא החלק שלהם מכל [[${N}]] הכדורים.`;
    if (same(v, a)) return `[[${a}]] הוא המונה של ההסתברות, לא מספר הכדורים ה${many(cols[i])}. ההסתברות היא החלק שלהם מכל [[${N}]] הכדורים.`;
    return `ההסתברות [[${fr(a, b)}]] אומרת ש-[[${fr(a, b)}]] מכל [[${N}]] הכדורים הם ${many(cols[i])}. כמה זה?`;
  }
  const [x, y] = all;
  const rest = `ה${many(cols[2])} הם כל השאר: [[${N}]] כדורים פחות ה${many(cols[0])} ופחות ה${many(cols[1])}.`;
  if (typeof x === 'number' && typeof y === 'number' && (!same(x, counts[0]) || !same(y, counts[1])) && same(v, N - x - y)) {
    return 'חישבתם את השאר נכון לפי המספרים שכתבתם, אבל לפחות אחד מהם לא נכון. תקנו אותו קודם.';
  }
  return rest;
}
export function check(it, vals) {
  return checkMixed(it.counts, vals, (i, v, all) => msgFor(it, i, v, all), it.cols.map((c) => `מספר ה${many(c)}`));
}
/** the balls of the bag, mixed (same order every time for one exercise) */
export function balls(it) {
  const list = it.cols.flatMap((c, i) => Array(it.counts[i]).fill(c));
  let s = it.N * 7 + it.counts[0];
  const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  return shuffle(r, list);
}
export function solvedLines(it) {
  const { N, cols, probs: [[a1, b1], [a2, b2]], counts: [c1, c2, c3] } = it;
  return [
    `${many(cols[0])}: [[${fr(a1, b1)} * ${N} = ${c1}]]`,
    `${many(cols[1])}: [[${fr(a2, b2)} * ${N} = ${c2}]]`,
    `${many(cols[2])}: [[${N} - ${c1} - ${c2} = ${c3}]]`,
  ];
}
export const lesson = (it) => `ההסתברות היא החלק של הצבע מכל הכדורים: [[${fr(...it.probs[0])}]] מ-[[${it.N}]] כדורים זה [[${it.counts[0]}]] כדורים.`;
