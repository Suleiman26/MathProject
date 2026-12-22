/* "גורם מול גורם" (qtypes ea-3-1-d), chapter "3 — שברים אלגבריים", tab "תרגול נוסף"; UI ./FactorVsFactor.jsx.
   A fraction whose pieces are tiles. Step 1 (MoveStep, two taps): a factor of the top with an equal factor of the bottom, both
   leave; an addend (its own tile beside a "+") never does; "אין עוד מה לצמצם" when the student decides it is over.
   Step 2: a row that emptied → what is left (choice: 1, not 0); else the value of the fraction at a given x (typed), where
   crossing out an addend gives another number. Unlike ea-3-1-b (judging a finished reduction) the student does it.
   Kinds, twenty a round (Fable 2026-12-22): P products, one pair (1) or two (6) · M a product with a bracket whose x or number
   looks like a factor of the other row (5) · S only a sum: nothing leaves (5) · N products with nothing in common (3). So
   "tap equal tiles" is right in 4 cards of 10, "press the button first" in 40%, and in more than half the button has to be
   weighed after a pair left. In about two of three brackets that leave, the one below is written the other way round, (3 + x).
   Two different numbers on one card never have a common factor. Never (3 - x) against (x - 3).
   Pure logic, no React. Tests: node --test --test-concurrency=2 src/topics/equations-advanced/factor-vs-factor.test.mjs */
import { factor } from '../new/core.js';
import { ri, pick, shuffle, gcd, slotBoxes, WHOLES } from './more-kit.js';
import { deckOf } from '../../components/tiles/tile-step-core.js';
import { joined } from '../../components/tiles/move-core.js';

export const KINDS = [['P1', 1], ['P2v', 4], ['P2e', 2], ['M', 5], ['S', 5], ['N', 3]].flatMap(([k, n]) => Array(n).fill(k));

/* a factor: { v (equal factors have equal v), m (math), say, at(x) } or a sum in brackets { sum: [x, number], at } */
const X = { v: 'x', m: 'x', say: 'x', at: (x) => x };
const num = (n) => ({ v: `n${n}`, m: String(n), say: String(n), at: () => n });
const br = (p, turned) => ({ v: `b${p}`, m: turned ? `(${p} + x)` : factor(p), say: turned ? `${p} ועוד x` : `x ${p < 0 ? 'פחות' : 'ועוד'} ${Math.abs(p)}`, at: (x) => x + p });
const plus = (k) => ({ sum: [X, num(k)], at: (x) => x + k });

/** the rows [top, bottom] of one card; f = which of the kind's forms */
function draw(r, kind, f) {
  let n = 0, m = 0;
  while (n === m || gcd(n, m) !== 1) { n = ri(r, 2, 9); m = ri(r, 2, 9); }
  const p = ri(r, 1, 9) * (r() < 0.3 ? -1 : 1), B = br(p), C = br(p, p > 0 && r() < 0.8), N = num(n), M = num(m), S = plus(n);
  let q = p; while (Math.abs(q) === Math.abs(p)) q = ri(r, 1, 9) * (r() < 0.3 ? -1 : 1);
  const L = br(q);
  const forms = {
    P1v: [[[X, B], [M, C]], [[N, B], [X, C]], [[N, B], [N, L]]],
    P1e: [[[B], [X, C]], [[B], [N, C]], [[X, B], [C]]],
    P2v: [[[N, X, B], [N, M, C]], [[N, X, B], [N, X, M]], [[N, X, B], [X, C, L]]],
    P2e: [[[X, B], [N, X, C]], [[N, X, B], [X, C]]],
    M: [[[M, S], [M, X]], [[N, S], [N, X]], [[M, S], [M, N]], [[X, S], [X, N]]],
    S: [[[S], [N]], [[N, X], [S]], [[S], [X]]],
    N: [[[B], [br(-p)]], [[M, B], [X, br(-p)]], [[X, B], [M, L]]],
  }[kind];
  return forms[f % forms.length]; // each row in the usual order: number, x, brackets
}
const prod = (fs, x) => fs.reduce((t, f) => t * f.at(x), 1);
/** what stays when every equal pair of factors left */
function reduced([top, bot]) {
  const b = bot.slice(), t = top.filter((f) => { const i = f.sum ? -1 : b.findIndex((g) => !g.sum && g.v === f.v); if (i < 0) return true; b.splice(i, 1); return false; });
  return [t, b];
}
const rowText = (fs) => (fs.length === 1 ? (fs[0].sum ? fs[0].sum.map((s) => s.m).join(' + ') : fs[0].m.replace(/^\((.*)\)$/, '$1'))
  : fs.map((f) => (f.sum ? `(${f.sum.map((s) => s.m).join(' + ')})` : f.m)).join(' · '));
export const fracText = ([t, b]) => `{${rowText(t)}|${rowText(b)}}`;

const XS = Array.from({ length: 29 }, (_, i) => i + 2); // 2..30
export function make(r = Math.random, slot = 'P1') {
  const kind = slot === 'P1' ? pick(r, ['P1v', 'P1e']) : slot;
  // the form first, then the answer (2..10, evenly), then numbers that give it: 2 fits most cards, so it must not be picked by x
  const form = ri(r, 0, 11), goal = ri(r, 2, 10);
  for (let tries = 0; ; tries++) {
    const rows = draw(r, kind, form), left = reduced(rows), sig = `${kind}|${fracText(rows)}`;
    if (kind === 'P1e' || kind === 'P2e') return { sig, kind, rows, left, x: null, opts: optsOf(r, left, rows) };
    const [t, b] = left, k = (kind === 'S' || kind === 'M') ? rows.flat().find((f) => f.sum).sum[1].at() : null;
    // a whole value ≥ 2 with a denominator that is neither 0 nor ±1, and not the value after a forbidden reduction
    const xs = XS.filter((x) => {
      const d = prod(b, x), v = prod(t, x) / d;
      return prod(rows[1], x) !== 0 && d > 1 && prod(t, x) <= 150 && Number.isInteger(v) && v >= 2 && v <= 20 && !trapsOf(rows, k, x).includes(v);
    });
    const hit = xs.filter((x) => prod(t, x) === goal * prod(b, x)), ok = hit.length ? hit : tries > 80 ? xs : [];
    if (!ok.length) continue;
    const x = pick(r, ok);
    return { sig: `${sig}|${x}`, kind, rows, left, x, k, ans: prod(t, x) / prod(b, x), traps: trapsOf(rows, k, x) };
  }
}
/** the values after crossing out an addend: (x + k)/k → x or x + 1, (x + k)/x → k or k + 1, kx/(x + k) → 1 */
function trapsOf(rows, k, x) {
  if (k === null) return [];
  const [t, b] = reduced(rows);
  if (!t.some((f) => f.sum)) return [1];
  return b[0].v === 'x' ? [k, k + 1] : [x, x + 1];
}
export const makeDeck = (r = Math.random) => deckOf(KINDS, make, r);

export const TEXT = {
  title: 'גורם מול גורם',
  step1: {
    label: '1. מצמצמים', ask: 'לחצו על גורם במונה ועל גורם שווה לו במכנה. אין עוד זוג כזה? לחצו על הכפתור.',
    finish: 'אין עוד מה לצמצם', show: 'הצגת התשובה',
  },
  label2v: '2. מציבים', label2c: '2. מה נשאר?', ask2c: 'מה נשאר מהשבר אחרי הצמצום?', row: 'ערך השבר',
};
const N = (s) => `[[${s}]]`;
/* state: { t: [the factors of the top still there, by index], b: [the same for the bottom] } */
const WHERE = { t: 'במונה', b: 'במכנה' };
const rowOf = (it, k) => it.rows[k === 't' ? 0 : 1];
/** an id → { row 't' | 'b', i, f: the factor or the addend, add: it is an addend } */
function at(it, id) { const row = id[0], [i, j] = id.slice(1).split('_').map(Number), f = rowOf(it, row)[i]; return { row, i, f: j === undefined ? f : f.sum[j], add: j !== undefined }; }
function pieces(it, s, row) {
  const live = s[row], tile = (f, id) => ({ id, math: f.m, say: f.say, tap: true });
  if (!live.length) return [{ id: `${row}?`, math: '?', look: 'hole' }];
  return joined(live.map((i) => ({ id: `${row}${i}`, i }))).flatMap((p) => {
    if (p.look) return [p];
    const f = rowOf(it, row)[p.i];
    if (!f.sum) return [tile(f, p.id)];
    const in2 = joined(f.sum.map((a, j) => tile(a, `${p.id}_${j}`)), '+');
    return live.length === 1 ? in2 : [{ id: `${p.id}(`, math: '(', look: 'par' }, ...in2, { id: `${p.id})`, math: ')', look: 'par' }];
  });
}
const pairLeft = (it, s) => s.t.some((i) => it.rows[0][i].v && s.b.some((j) => it.rows[1][j].v === it.rows[0][i].v));
export const rules = {
  picks: 2,
  start: (it) => ({ t: it.rows[0].map((_, i) => i), b: it.rows[1].map((_, i) => i) }),
  view: (s, it) => ({ long: false, line: [{ id: 'f', frac: [pieces(it, s, 't'), pieces(it, s, 'b')] }] }),
  move(s, ids, it) {
    const [p, q] = ids.map((id) => at(it, id)).sort((a, b) => (a.row === b.row ? a.i - b.i : a.row === 't' ? -1 : 1));
    if (p.row === q.row) return { err: `${N(p.f.m)} ו-${N(q.f.m)} שניהם ${WHERE[p.row]}. מצמצמים גורם במונה עם גורם במכנה` };
    if (p.f.v !== q.f.v) return { err: `${N(p.f.m)} ו-${N(q.f.m)} אינם שווים` };
    const add = [p, q].find((o) => o.add);
    if (add) return { err: `${N(add.f.m)} הוא מחובר ${WHERE[add.row]}, לא גורם. אי אפשר לצמצם אותו` };
    return { state: { t: s.t.filter((i) => i !== p.i), b: s.b.filter((i) => i !== q.i) } };
  },
  done: (s, it) => !pairLeft(it, s),
  early: () => 'יש עוד גורם שמופיע גם במונה וגם במכנה',
  fin: (s) => s,
};

/* ── step 2, an emptied row ── */
function optsOf(r, [t, b], rows) {
  const up = !t.length, R = rowText(up ? b : t), gone = rowText(rows[0].filter((f) => f.v[0] === 'b'));
  return shuffle(r, up ? [['ok', `{1|${R}}`], ['zero', '0'], ['flip', R], ['stay', `{${gone}|${R}}`]] : [['ok', R], ['zero', `{${R}|0}`], ['nil', '0'], ['flip', `{1|${R}}`]])
    .map(([key, m]) => ({ key, text: N(m), m }));
}
export function wrong2(it, said) {
  const up = !it.left[0].length, R = rowText(up ? it.left[1] : it.left[0]);
  if (said === 'flip') return `${N(R)} נשאר ${up ? 'במכנה' : 'במונה'}, לא ${up ? 'במונה' : 'במכנה'}`;
  if (said === 'stay') return `הגורם ${N(it.rows[0].find((f) => f.v[0] === 'b').m)} כבר הצטמצם`;
  return `כשמצמצמים גורם עם גורם שווה לו נשאר ${N('1')}, לא ${N('0')}`;
}
export const why2 = () => `גורם חלקי גורם שווה לו הוא ${N('1')}`;
/* ── step 2, a value ── */
export const ask2 = (it) => `מה ערך השבר כאשר מציבים ${N(`x = ${it.x}`)}?`;
export function msg2(it, v) {
  if (it.traps.includes(v)) return `${N(v)} יוצא אחרי צמצום של מחובר. הציבו בשבר שעל המסך`;
  if (!Number.isInteger(v)) return WHOLES;
  return `המונה שווה ${N(prod(it.left[0], it.x))}, חשבו גם את המכנה וחלקו`; // one half only (Fable 2026-12-22)
}
export const check2 = (it, vals) => slotBoxes([it.ans], vals, ([v]) => [msg2(it, v)], ['ערך של השבר']);
export const solved2 = (it) => N(`{${prod(it.left[0], it.x)}|${prod(it.left[1], it.x)}} = ${it.ans}`);
export function lesson(it) {
  if (it.kind === 'S') return `ב-${N(fracText(it.rows))} אי אפשר לצמצם: מצמצמים רק גורמים, לא מחוברים`;
  if (it.kind === 'N') return `ב-${N(fracText(it.rows))} אין גורם שמופיע גם במונה וגם במכנה`;
  const [t, b] = it.left, end = !b.length ? rowText(t) : t.length ? fracText(it.left) : `{1|${rowText(b)}}`;
  return `${it.kind === 'M' ? 'מחובר לא מצמצמים. ' : ''}אחרי הצמצום נשאר ${N(end)}`; // nothing after the fraction: a comma stood apart from it
}
