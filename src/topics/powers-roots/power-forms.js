/* "חזקה, כפל ומילים" (qtypes pr-1-1-f): the logic of ./PowerForms.jsx (tested by power-forms.test.mjs).
   Three powers, each written three ways: the power (5³), the repeated product (5 · 5 · 5) and its name in words
   (״חמש בשלישית״). The student places every chain card and every word card next to its power (tap to place).
   Every set holds a swapped pair (5³ and 3⁵), so matching "the digits that appear" never works. */

export const BASE = { 2: 'שתיים', 3: 'שלוש', 4: 'ארבע', 5: 'חמש', 6: 'שש', 7: 'שבע', 8: 'שמונה', 9: 'תשע' };
export const EXP = { 2: 'בריבוע', 3: 'בשלישית', 4: 'ברביעית', 5: 'בחמישית', 6: 'בשישית' };
export const IDEA = [[5, 3], [3, 5], [6, 2]]; // Sulaiman's example opens the first visit

const ri = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
export const val = (a, n) => a ** n; // ≤ 9^6: exact
export const chain = (a, n) => Array.from({ length: n }, () => a).join(' · ');
export const word = (a, n) => `${BASE[a]} ${EXP[n]}`;
export const pw = (a, n) => `${a}^${n}`;
const num = (x) => x.toLocaleString('en-US');

/** a fair set: a swapped pair + one more power, values all different, every chain 2–6 factors */
export function fair(ps) {
  if (ps.length !== 3) return false;
  if (ps.some(([a, n]) => !BASE[a] || !EXP[n])) return false;
  if (new Set(ps.map(([a, n]) => val(a, n))).size !== 3) return false;
  return ps.some(([a, n]) => a !== n && ps.some(([b, k]) => b === n && k === a));
}

function shuffle(rnd, arr) {
  const r = arr.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
const same = (x, y) => x.every((v, i) => v === y[i]);
/** a pile order that is never the rows' own order */
function pile(rnd) { let o; do o = shuffle(rnd, [0, 1, 2]); while (same(o, [0, 1, 2])); return o; }

function makeSet(rnd) {
  for (;;) {
    const a = ri(rnd, 2, 6);
    const n = ri(rnd, 2, 6);
    if (a === n || (a * n === 8 && a !== n)) continue; // never 2⁴ / 4² (both 16)
    const b = ri(rnd, 2, 9), k = ri(rnd, 2, 6);
    const ps = [[a, n], [n, a], [b, k]];
    if (fair(ps)) return shuffle(rnd, ps);
  }
}
const sig = (ps) => ps.map(([a, n]) => `${a}^${n}`).sort().join(',');

/** a deck: the idea first (first visit), then random fair sets, never the same set twice in a row */
export function makeDeck(rnd = Math.random, { idea = false } = {}) {
  let first = idea, last = null;
  return () => {
    let ps;
    if (first) { first = false; ps = IDEA.map((p) => p.slice()); }
    else { do ps = makeSet(rnd); while (sig(ps) === last); }
    last = sig(ps);
    return { ps, chains: pile(rnd), words: pile(rnd) };
  };
}

/** place = { 'c0': j, 'w0': j, ... }: in row i's chain / word place sits the card of power j.
    → { warn } (empty places, not counted) | { err } (the first wrong place, chains first) | { ok } */
export function check(it, place) {
  const ps = it.ps;
  for (let i = 0; i < 3; i++) if (place[`c${i}`] === undefined || place[`w${i}`] === undefined) return { warn: 'עוד יש מקומות ריקים: לכל חזקה צריך כפל וגם שם.' };
  for (let i = 0; i < 3; i++) {
    const j = place[`c${i}`];
    if (j === i) continue;
    const [a, n] = ps[i], [b, k] = ps[j];
    const head = `את [[${chain(b, k)}]] שמתם ליד [[${pw(a, n)}]], אבל [[${chain(b, k)} = ${pw(b, k)}]].`;
    if (b === n && k === a) return { err: `${head} ב-[[${pw(a, n)}]] כופלים את ${a} בעצמו ${n} פעמים.` };
    if (b === a) return { err: `${head} ספרו כמה פעמים כופלים את ${a}.` };
    return { err: `${head} ב-[[${pw(a, n)}]] כופלים את ${a}.` };
  }
  for (let i = 0; i < 3; i++) {
    const j = place[`w${i}`];
    if (j === i) continue;
    const [a, n] = ps[i], [b, k] = ps[j];
    const w = word(b, k);
    if (b === n && k === a) return { err: `את ״${w}״ שמתם ליד [[${pw(a, n)}]], אבל ״${w}״ הוא [[${pw(b, k)}]]: קוראים קודם את הבסיס, ואחריו את המעריך.` };
    return { err: `את ״${w}״ שמתם ליד [[${pw(a, n)}]], אבל ״${w}״ הוא [[${pw(b, k)}]].` };
  }
  return { ok: true };
}

/** the solved row: 5^3 = 5 · 5 · 5 = 125 */
export const solvedMath = (a, n) => `${pw(a, n)} = ${chain(a, n)} = ${num(val(a, n))}`;

/** the closing line: the swapped pair side by side */
export function lesson(it) {
  const [[a, n]] = it.ps.filter(([x, y]) => x > y && it.ps.some(([b, k]) => b === y && k === x));
  return `[[${pw(a, n)}]] ו-[[${pw(n, a)}]] בנויים מאותן ספרות, אבל [[${pw(a, n)} = ${num(val(a, n))}]] ו-[[${pw(n, a)} = ${num(val(n, a))}]]: הבסיס הוא המספר שכופלים, והמעריך אומר כמה פעמים.`;
}

export const TEXT = {
  title: 'חזקה, כפל ומילים',
  intro: 'לכל חזקה יש כפל חוזר ושם במילים. לחצו על כרטיס, ואז על המקום שלו ליד החזקה המתאימה.',
  label: 'מחברים כל חזקה לכפל שלה ולשם שלה',
  slotC: 'כפל',
  slotW: 'במילים',
  here: 'לחצו כאן',
  pileC: 'כרטיסי כפל',
  pileW: 'כרטיסי מילים',
  holding: 'עכשיו לחצו על המקום ליד החזקה המתאימה',
  slotAria: (kind, a, n) => `${kind === 'c' ? 'הכפל' : 'השם במילים'} של ${a} בחזקת ${n}`,
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
