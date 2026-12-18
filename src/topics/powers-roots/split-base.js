/* "מפרקים את הבסיס" (qtypes pr-2-4-e), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "4. חזקה של מכפלה".
   Five power chips b^n (b = 6, 10, 12, 15, 18, 20) and five rows "= f^n · g^n" with f · g = b (some bases have two
   ways, 12 = 3 · 4 = 2 · 6); every chip goes to the product it equals. All five values differ, so each chip has
   exactly one row. Near misses on every card: every exponent shows on at least two rows (the exponent alone never
   decides), one base shows twice with two exponents (the factors alone never decide the whole card), and two rows
   with the same exponent share a factor (2² · 3² next to 2² · 5²).
   Shown by the shared matching board ./MatchExpr.jsx (logic prop). Pure logic, no React.
   Tests: node --test src/topics/powers-roots/split-base.test.mjs
   Text convention: math inside Hebrew is [[…]] (M syntax). No full stop right after math. */

import { plain } from './match-expr.js';

/** base → its splits into two different factors (small one first); exponents 2..max */
export const BASES = [
  { b: 6, pairs: [[2, 3]], max: 4 },
  { b: 10, pairs: [[2, 5]], max: 4 },
  { b: 12, pairs: [[3, 4], [2, 6]], max: 3 },
  { b: 15, pairs: [[3, 5]], max: 3 },
  { b: 18, pairs: [[2, 9], [3, 6]], max: 3 },
  { b: 20, pairs: [[4, 5], [2, 10]], max: 3 },
];
const ri = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = (rand, a) => a[Math.floor(rand() * a.length) % a.length];
const prodS = (f, g, n) => `${f}^${n} · ${g}^${n}`;

function shuffle(rand, a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** the card rules: values different, every exponent at least twice, a base twice, two same-exponent rows share a factor */
export function fits(items) {
  const vals = items.map((x) => x.b ** x.n);
  if (new Set(vals).size !== vals.length) return false;
  const byN = {};
  for (const x of items) (byN[x.n] = byN[x.n] || []).push(x);
  if (Object.values(byN).some((g) => g.length < 2)) return false;
  // one base twice (with two exponents): the factors alone never decide the whole card
  if (new Set(items.map((x) => x.b)).size === items.length) return false;
  return Object.values(byN).some((g) => g.some((x, i) => g.some((y, j) => j > i && (x.f === y.f || x.f === y.g || x.g === y.f || x.g === y.g))));
}

/** a card: { rows: [{ f, g, n, s }], items: [{ b, n, f, g, expr, row }] } (pile order; rows by exponent, then factors) */
export function makeCard(rand = Math.random) {
  for (let t = 0; t < 50000; t++) {
    const items = [];
    for (let i = 0; i < 5; i++) {
      const B = pick(rand, BASES);
      const n = ri(rand, 2, B.max);
      const [f, g] = pick(rand, B.pairs);
      items.push({ b: B.b, n, f, g, expr: `${B.b}^${n}` });
    }
    if (new Set(items.map((x) => x.expr)).size !== 5 || !fits(items)) continue;
    const rows = items.map(({ f, g, n }) => ({ f, g, n }))
      .sort((p, q) => p.n - q.n || p.f - q.f || p.g - q.g)
      .map((r) => ({ ...r, s: prodS(r.f, r.g, r.n) }));
    const pile = shuffle(rand, items).map((x) => ({ ...x, row: rows.findIndex((r) => r.f === x.f && r.g === x.g && r.n === x.n) }));
    return { rows, items: pile };
  }
  throw new Error('no card');
}

export function makeDeck(rand = Math.random) {
  const seen = [];
  const sig = (c) => c.items.map((x) => x.expr).sort().join('|');
  return () => {
    let c, g = 0;
    do c = makeCard(rand); while (seen.includes(sig(c)) && ++g < 50);
    seen.push(sig(c)); while (seen.length > 10) seen.shift();
    return c;
  };
}

/** the line for a chip on a wrong row ("ולא" and the wrong row never part at a line end): its real split, the wrong row, and a note when the factors fit but the exponent does not */
export function line(x, r) {
  const head = `[[${x.expr} = (${x.f} · ${x.g})^${x.n} = ${prodS(x.f, x.g, x.n)}]], ולא [[${r.s}]]`;
  return r.f * r.g === x.b && r.n !== x.n ? `${head}: כל גורם מקבל את המעריך של החזקה כולה.` : head;
}

/** at[i] = the row chosen for item i → { ok: bool[], msgs: [one line per wrong item] } */
export function check(card, at) {
  const ok = card.items.map((x, i) => at[i] === x.row);
  const msgs = [];
  card.items.forEach((x, i) => { if (!ok[i] && at[i] != null) msgs.push(line(x, card.rows[at[i]])); });
  return { ok, msgs };
}

export { plain };

export const TEXT = {
  title: 'מפרקים את הבסיס',
  intro: 'גררו כל חזקה אל הפירוק ששווה לה, או לחצו על חזקה ואז על הפירוק.',
  label: 'התאימו כל חזקה לפירוק ששווה לה',
  pile: 'החזקות שעוד לא במקום',
  pileEmpty: 'כל החזקות במקום',
  slot: (s) => `מקום לחזקה ששווה ל-${plain(s)}`,
  all: 'שימו כל חזקה ליד פירוק, ואז לחצו בדיקה',
  pickFirst: 'לחצו קודם על חזקה, ואז על הפירוק שלה',
  wrong: (k) => (k === 1 ? 'התאמה אחת לא נכונה, והיא מסומנת באדום. הנכונות נשארות במקום.' : `${k} התאמות לא נכונות, והן מסומנות באדום. הנכונות נשארות במקום.`),
  win: 'כל הכבוד! כל ההתאמות נכונות.',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const lesson = () => 'מפרקים את הבסיס לשני גורמים, וכל גורם מקבל את אותו מעריך, [[(a · b)^n = a^n · b^n]]';
