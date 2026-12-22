/* "מלבן מאריחים" (qtypes ea-2-1-d), chapter "2 — פירוק לגורמים", tab "תרגול נוסף", group "לפני הסוגריים"; UI ./TileRect.jsx.
   Ax^2 + Bx = A square tiles x^2 and B tiles x (x by 1). Step 1: all the tiles in equal rows, what is the biggest number of
   rows (the shared slider step; the tiles move only after the check). Step 2: the area as a product of the two sides,
   gx(px + q). The idea's "longest side" has no single answer: "most rows" = the biggest common factor (Fable 2026-12-22).
   A 2..8, B 2..15, all positive, the biggest common factor 2..6. Kinds (ten a round): neither number divides the other (5),
   A divides B (3), B divides A (2), so "as many rows as x^2 tiles" and "the smaller number" fail in half the cards or more.
   Pure logic, no React. Tests: node --test --test-concurrency=2 src/topics/equations-advanced/tile-rect.test.mjs */
import { sum, term } from '../new/core.js';
import { gcd, pick, slotBoxes, POS_WHOLE } from './more-kit.js';
import { deckOf } from '../../components/tiles/tile-step-core.js';

export const MAX_ROWS = 8;
export const CARDS = [2, 3, 4, 5, 6, 7, 8].flatMap((A) => Array.from({ length: 14 }, (_, i) => ({ A, B: i + 2, g: gcd(A, i + 2) })))
  .filter((c) => c.g >= 2 && c.g <= 6 && c.A !== c.B);
const kindOf = (c) => (c.g === c.A ? 'A' : c.g === c.B ? 'B' : c.g === 2 ? 'm2' : 'm3');
export const POOL = Object.fromEntries(['m2', 'm3', 'A', 'B'].map((k) => [k, CARDS.filter((c) => kindOf(c) === k)]));
export const KINDS = ['m2', 'm2', 'm2', 'm3', 'm3', 'A', 'A', 'A', 'B', 'B'];

export function make(r = Math.random, kind = 'm2') {
  const G = pick(r, [...new Set(POOL[kind].map((c) => c.g))]); // the answer first, then the card: "2" is not the usual answer
  const { A, B, g } = pick(r, POOL[kind].filter((c) => c.g === G)), p = A / g, q = B / g;
  return { sig: `${A}|${B}`, kind, A, B, g, p, q, expr: sum([[A, 'x^2'], [B, 'x']]), side: term(g, 'x'), top: sum([[p, 'x'], [q, '']]) };
}
export const makeDeck = (r = Math.random) => deckOf(KINDS, make, r);

export const TEXT = {
  title: 'מלבן מאריחים', label1: '1. כמה שורות?', label2: '2. הצלעות של המלבן', slider: 'מספר השורות',
  tiles: 'אריח [[x^2]] הוא ריבוע עם צלע [[x]], ואריח [[x]] הוא מלבן של [[x]] על [[1]]',
  ask1: 'מסדרים את כל האריחים בשורות שוות, אחת מתחת לשנייה. מה מספר השורות הגדול ביותר?',
  line2: 'השטח של המלבן הוא מכפלת הצלעות',
};
const N = (s) => `[[${s}]]`;
const rowsWord = (v) => (v === 1 ? 'שורה אחת' : `${N(v)} שורות שוות`);
/** step 1: { ok } or a message that is true for v rows */
export function check1(it, v) {
  if (v === it.g) return { ok: true };
  const bad = [[it.A, 'x^2'], [it.B, 'x']].find(([n]) => n % v !== 0);
  if (bad) return { msg: `אי אפשר לחלק ${N(bad[0])} אריחי ${N(bad[1])} ל-${rowsWord(v)}` };
  return { msg: `כל האריחים נכנסים ל${v === 1 ? '' : '-'}${rowsWord(v)}, אבל אפשר לסדר ביותר שורות` };
}
export const solved1 = (it) => `${N(it.g)} שורות, ובכולן אותם אריחים`;
/** step 2: gx(px + q), without a box for p when it is 1 */
export const parts = (it) => (it.p === 1 ? ['א', 'x(x + ', 'ב', ')'] : ['א', 'x(', 'ב', 'x + ', 'ג', ')']);
export const answers = (it) => (it.p === 1 ? [it.g, it.q] : [it.g, it.p, it.q]);
const inRow = (v, all, tile) => (v === all ? `${N(v)} אריחי ${N(tile)} יש בכל המלבן. סופרים רק בשורה אחת`
  : v === 1 ? `בשורה אחת יש יותר מאריח ${N(tile)} אחד` : `בשורה אחת אין ${N(v)} אריחי ${N(tile)}`);
export function msgs2(it, vs) {
  const out = [], add = (t) => { if (!out.includes(t)) out.push(t); };
  const who = it.p === 1 ? ['g', 'q'] : ['g', 'p', 'q'];
  who.forEach((k, i) => {
    const v = vs[i];
    if (v === it[k]) return;
    if (!Number.isInteger(v) || v < 1) add(POS_WHOLE);
    else if (k === 'g') add(`גובה המלבן הוא מספר השורות כפול ${N('x')}`);
    else add(k === 'p' ? inRow(v, it.A, 'x^2') : inRow(v, it.B, 'x'));
  });
  return out;
}
/** a TRUE product of another rectangle, 2x(4x + 6) for 4x(2x + 3) → a yellow note, not a counted mistake (Fable 2026-12-22) */
export function check2(it, vals) {
  const res = slotBoxes(answers(it), vals, (vs) => msgs2(it, vs));
  if (!res.ok || res.ok.every(Boolean) || it.p === 1) return res;
  const [g, p, q] = vals.map(Number);
  if (g * p === it.A && g * q === it.B) return { missing: [0], note: `המכפלה נכונה, אבל במלבן שעל המסך יש ${N(it.g)} שורות` };
  return res;
}
export const product = (it) => `${it.side}(${it.top})`;
export const solved2 = (it) => N(`${it.expr} = ${product(it)}`);
export const lesson = (it) => `${N(it.g)} הוא המספר הגדול ביותר שמחלק גם את ${N(it.A)} וגם את ${N(it.B)}`;

/* ── the picture: where every tile stands. Units: a tile x^2 is S by S, a tile x is U by S; the board is W by H ── */
export const S = 34, U = 14, W = 288, H = 196, PAD = 28;
/** the tiles of one kind in v rows: how many in row i (the first rows get the ones left over) */
export const share = (n, v) => Array.from({ length: v }, (_, i) => Math.floor(n / v) + (i < n % v ? 1 : 0));
/** v rows (null = the loose pile) → { k (scale), tiles: [{ sq, x, y }], holes: [{ sq, x, y }], box: { x, y, w, h } } */
export function layout(it, v) {
  const tiles = [], holes = [];
  if (!v) { // squares first, then the narrow ones, in centred lines
    const lines = [], per = 6;
    for (let i = 0; i < it.A; i += per) lines.push(Array(Math.min(per, it.A - i)).fill(true));
    lines.push(Array(it.B).fill(false));
    const gapY = 10, h = lines.length * (S + gapY) - gapY;
    lines.forEach((ln, j) => {
      const w = ln[0] ? S : U, gap = ln[0] ? 7 : 4, x0 = (W - ln.length * (w + gap) + gap) / 2;
      ln.forEach((sq, i) => tiles.push({ sq, x: x0 + i * (w + gap), y: (H - h) / 2 + j * (S + gapY) }));
    });
    return { k: 1, tiles, holes, box: null };
  }
  const a = share(it.A, v), b = share(it.B, v), w = a[0] * S + b[0] * U, h = v * S;
  const k = Math.min(1.3, (W - 2 * PAD) / w, (H - PAD) / h), x0 = (W - w * k) / 2, y0 = (H - PAD - h * k) / 2 + PAD;
  const put = (n, all, sq, from, wide) => all.forEach((c, i) => {
    for (let j = 0; j < n; j++) (j < c ? tiles : holes).push({ sq, x: x0 + (from + j * wide) * k, y: y0 + i * S * k });
  });
  put(a[0], a, true, 0, S); put(b[0], b, false, a[0] * S, U);
  return { k, tiles, holes, box: { x: x0, y: y0, w: w * k, h: h * k } };
}
