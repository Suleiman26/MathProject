/* "מי גדולה יותר?" (qtypes pr-2-3-a), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "3. חזקה של חזקה".
   Two huge powers a^m and b^n (m = p·k, n = q·k; both exponents ≥ 8, the bigger ≥ 15). Step 1: write both with the common exponent k (type a^p and b^q);
   step 2: pick the bigger one, or "הן שוות". Pure logic, no React.
   Screen: ./PowSteps.jsx (via ./BiggerPower.jsx). Tests: node --test src/topics/powers-roots/bigger-power.test.mjs
   Never "obvious": the bigger base never also has the bigger exponent. Buckets: the bigger exponent wins (X 42) /
   the bigger base wins (S 42) / equal (E 16), so neither "look" rule wins far above a third of the cards. */
import { ri, sp, readAll, deckOf, weighted, BASE_TEXT, countLine } from './pow-typed.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const P = (b, e) => `${b}^{${e}}`;

function buildItems() {
  const out = [];
  for (let a = 2; a <= 10; a++) for (let b = 2; b <= 10; b++) for (let p = 1; p <= 4; p++) for (let q = 1; q <= 4; q++) {
    if (a === b || p === q || gcd(p, q) !== 1) continue;
    const A = a ** p, B = b ** q;
    if (A > 125 || B > 125) continue;
    for (let k = 3; k <= 12; k++) {
      const m = p * k, n = q * k;
      if (m > 60 || n > 60 || Math.min(m, n) < 8 || Math.max(m, n) < 15) continue;
      if ((a > b && m > n) || (a < b && m < n)) continue;
      const cmp = A > B ? 1 : A < B ? -1 : 0;
      const win = cmp === 0 ? 'E' : (cmp > 0) === (m > n) ? 'X' : 'S';
      out.push({ a, p, b, q, k, m, n, A, B, cmp, win });
    }
  }
  return out;
}
export const ITEMS = buildItems();
export const BUCKETS = [['X', 42], ['S', 42], ['E', 16]];
export const BOTH_SHARE = 0.75;

/** the card's two sides in screen order */
export function sides(it, swap) {
  const L = { base: it.a, p: it.p, e: it.m, A: it.A }, R = { base: it.b, p: it.q, e: it.n, A: it.B };
  return swap ? [R, L] : [L, R];
}
export const solvedSide = (s, k) => (s.p === 1 ? P(s.base, k) : `${P(s.base, s.e)} = (${s.base}^${s.p})^{${k}} = ${P(s.A, k)}`);
export const rightKey = (L, R) => (L.A > R.A ? 'L' : L.A < R.A ? 'R' : 'E');

export const NOTE = 'כתבו בכל תיבה מספר שלם: הבסיס החדש.';

/** step 1: [base of the left, base of the right] → { empty } | { note } | { ok } | { msg } */
export function checkBases([L, R], k, vals) {
  const r = readAll(vals, 2, NOTE);
  if (!r.nums) return r;
  if (r.nums[0] === L.A && r.nums[1] === R.A) return { ok: true };
  const s = r.nums[0] !== L.A ? L : R;
  const x = r.nums[0] !== L.A ? r.nums[0] : r.nums[1];
  const lead = `[[${sp(`${P(s.base, s.e)} = (${s.base}^{?})^{${k}}`)}]]`;
  if (x === s.base) return { msg: `גם הבסיס עולה בחזקה: ${lead}, ומעריך כפול [[${k}]] צריך לתת [[${s.e}]]` };
  if (s.p > 1 && x === s.base * s.p) return { msg: `[[${sp(`${s.base}^${s.p}`)}]] הוא [[${sp(Array(s.p).fill(s.base).join(' · '))}]], לא [[${sp(`${s.base} · ${s.p}`)}]]` };
  return { msg: `בדקו את ${lead}: איזה מעריך כפול [[${k}]] נותן [[${s.e}]]? ואז חשבו את החזקה.` };
}

/** step 2: 'L' | 'R' | 'E' */
export function checkPick([L, R], k, key) {
  const want = rightKey(L, R);
  if (key === want) return { ok: true };
  const pl = `[[${sp(P(L.A, k))}]]`, pr = `[[${sp(P(R.A, k))}]]`;
  if (want === 'E') return { msg: `לשתיהן יצא [[${sp(P(L.A, k))}]]: אותו בסיס ואותו מעריך, ולכן הן שוות.` };
  if (key === 'E') return { msg: `${pl} ו-${pr} לא שוות: לשתיהן אותו מעריך [[${k}]], אבל הבסיסים שונים.` };
  const big = want === 'L' ? L : R, small = want === 'L' ? R : L;
  const why = small.e > big.e ? 'המעריך הגדול לא קובע לבד.' : 'הבסיס הגדול לא קובע לבד.';
  return { msg: `${why} עכשיו לשתיהן אותו מעריך [[${k}]], ולכן משווים רק את הבסיסים: [[${sp(`${big.A} > ${small.A}`)}]]` };
}
export function pickText([L, R], k) {
  const want = rightKey(L, R);
  if (want === 'E') return `[[${sp(`${P(L.A, k)} = ${P(R.A, k)}`)}]], ולכן הן שוות.`;
  const big = want === 'L' ? L : R, small = want === 'L' ? R : L;
  return `[[${sp(`${P(big.A, k)} > ${P(small.A, k)}`)}]], ולכן [[${sp(P(big.base, big.e))}]] גדולה יותר.`;
}
export function lesson([L, R], k) {
  const s = L.p > 1 ? L : R;
  return `כדי להשוות חזקות עם מעריכים שונים, כותבים את שתיהן עם אותו מעריך: [[${sp(`${P(s.base, s.e)} = (${s.base}^${s.p})^{${k}} = ${P(s.A, k)}`)}]]. אז משווים רק את הבסיסים.`;
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'מי גדולה יותר?',
  intro: 'שתי חזקות ענקיות שאי אפשר לחשב בראש. כתבו את שתיהן עם אותו מעריך, ואז בחרו את הגדולה.',
  label1: 'כותבים עם אותו מעריך',
  label2: 'מי גדולה יותר?',
  equal: 'הן שוות',
};
export { countLine };

export function makeDeck(r = Math.random) {
  // pools per bucket and "both exponents ≥ 2": when p or q is 1 one box is a plain copy (3⁸ → 3⁸), so those are a
  // minority (BOTH_SHARE of the cards); the idea's own example rewrites both powers
  const by = {};
  for (const it of ITEMS) { const key = `${it.win}${it.p > 1 && it.q > 1 ? 2 : 1}`; (by[key] = by[key] || []).push(it); }
  const next = deckOf((rr) => {
    const w = weighted(rr, BUCKETS);
    const pool = by[`${w}${rr() < BOTH_SHARE ? 2 : 1}`] || by[`${w}2`] || by[`${w}1`];
    return pool[ri(rr, 0, pool.length - 1)];
  }, r, 10, (x, y) => x === y);
  return () => {
    const it = next();
    const swap = r() < 0.5;
    const sd = sides(it, swap);
    const [L, R] = sd;
    const { k } = it;
    const row = (s, i) => [
      { t: 'm', s: `${P(s.base, s.e)} =` },
      { t: 'in', aria: i ? 'הבסיס של החזקה השנייה' : 'הבסיס של החזקה הראשונה', ph: '' },
      { t: 'm', s: `^{${k}}`, cls: 'pq2-sup' },
    ];
    return {
      key: `bp,${it.a},${it.p},${it.b},${it.q},${k},${swap},${r()}`,
      it, swap,
      q: [P(L.base, L.e), P(R.base, R.e)],
      qJoin: 'או',
      qAria: `${L.base} בחזקת ${L.e} או ${R.base} בחזקת ${R.e}`,
      lesson: lesson(sd, k),
      steps: [
        {
          label: TEXT.label1,
          ask: `כתבו את שתי החזקות עם המעריך [[${k}]]`,
          rows: [row(L, 0), row(R, 1)],
          check: (vals) => checkBases(sd, k, vals),
          solved: [solvedSide(L, k), solvedSide(R, k)],
        },
        {
          label: TEXT.label2,
          ask: `[[${sp(P(L.A, k))}]] מול [[${sp(P(R.A, k))}]]: מי גדולה יותר?`,
          choices: [{ key: 'L', s: P(L.base, L.e) }, { key: 'R', s: P(R.base, R.e) }, { key: 'E', text: TEXT.equal }],
          check: (key) => checkPick(sd, k, key),
          solvedText: pickText(sd, k),
        },
      ],
    };
  };
}
