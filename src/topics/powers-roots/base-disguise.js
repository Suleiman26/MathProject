/* "בסיס בתחפושת" (qtypes pr-2-3-e), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "3. חזקה של חזקה".
   Five power chips with bases 4, 8 and 16 (each base at least once) and five rows "= 2^m"; every chip goes to the
   power of 2 it equals (4 = 2², 8 = 2³, 16 = 2⁴, then a power of a power: multiply the exponents). All five values
   differ, so each chip has exactly one row. At least two chips have their classic slip (adding the exponents, k + n)
   on the card as another chip's row, and ordering the chips by their shown exponent (or base × exponent) never gives
   the whole card.
   Shown by the shared matching board ./MatchExpr.jsx (logic prop). Pure logic, no React.
   Tests: node --test src/topics/powers-roots/base-disguise.test.mjs
   Text convention: math inside Hebrew is [[…]] (M syntax). No full stop right after math. */

import { plain } from './match-expr.js';

/** base → its exponent as a power of 2, and the largest shown exponent (2^m stays m ≤ 20) */
export const BASES = [
  { b: 4, k: 2, max: 7 },
  { b: 8, k: 3, max: 6 },
  { b: 16, k: 4, max: 5 },
];
const ri = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const two = (m) => `2^${m}`;

function shuffle(rand, a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** the card rules: values different (m 4..20, spread ≤ 16), every base, ≥ 2 slip traps, the shown-exponent order fails */
export function fits(items) {
  const ms = items.map((x) => x.m);
  if (new Set(ms).size !== ms.length) return false;
  if (ms.some((m) => m < 4 || m > 20)) return false;
  if (Math.max(...ms) - Math.min(...ms) > 16) return false;
  if (BASES.some((B) => !items.some((x) => x.b === B.b))) return false;
  if (BASES.some((B) => items.filter((x) => x.b === B.b).length > 2)) return false;
  const traps = items.filter((x) => x.slip !== x.m && ms.includes(x.slip)).length;
  if (traps < 2) return false;
  // "bigger exponent = bigger power" and "bigger base × exponent = bigger power" both fail on this card
  const flip = (f) => items.some((x) => items.some((y) => f(x) > f(y) && x.m < y.m));
  return flip((x) => x.n) && flip((x) => x.b * x.n);
}

/** a card: { rows: [{ m, s }], items: [{ b, k, n, m, slip, expr, row }] } (items in pile order, rows by value) */
export function makeCard(rand = Math.random) {
  for (let t = 0; t < 50000; t++) {
    const items = [];
    for (let i = 0; i < 5; i++) {
      const B = BASES[i < 3 ? i : Math.floor(rand() * BASES.length)];
      const n = ri(rand, 2, B.max);
      items.push({ b: B.b, k: B.k, n, m: B.k * n, slip: B.k + n, expr: `${B.b}^${n}` });
    }
    if (!fits(items)) continue;
    const rows = items.map((x) => x.m).sort((a, c) => a - c).map((m) => ({ m, s: two(m) }));
    const pile = shuffle(rand, items).map((x) => ({ ...x, row: rows.findIndex((r) => r.m === x.m) }));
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

/** the line for a chip on a wrong row ("ולא" and the wrong row never part at a line end): its real value as a power of 2, the wrong row, and the slip when it is one */
export function line(x, r) {
  const head = `[[${x.expr} = (${two(x.k)})^${x.n} = ${two(x.m)}]], ולא [[${r.s}]]`;
  return r.m === x.slip ? `${head}: בחזקה של חזקה כופלים את המעריכים, ולא מחברים אותם.` : head;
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
  title: 'בסיס בתחפושת',
  intro: 'גררו כל חזקה אל החזקה של 2 ששווה לה, או לחצו על חזקה ואז על המקום שלה.',
  label: 'התאימו כל חזקה לחזקה של 2 ששווה לה',
  pile: 'החזקות שעוד לא במקום',
  pileEmpty: 'כל החזקות במקום',
  slot: (s) => `מקום לחזקה ששווה ל-${plain(s)}`,
  all: 'שימו כל חזקה ליד חזקה של 2, ואז לחצו בדיקה',
  pickFirst: 'לחצו קודם על חזקה, ואז על החזקה של 2 ששווה לה',
  wrong: (k) => (k === 1 ? 'התאמה אחת לא נכונה, והיא מסומנת באדום. הנכונות נשארות במקום.' : `${k} התאמות לא נכונות, והן מסומנות באדום. הנכונות נשארות במקום.`),
  win: 'כל הכבוד! כל ההתאמות נכונות.',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const lesson = () => 'כותבים את הבסיס כחזקה של 2: [[4 = 2^2]], [[8 = 2^3]], [[16 = 2^4]], ובחזקה של חזקה כופלים את המעריכים.';
