/* "אריחים שמבטלים זה את זה" (qtypes es-2-2-e) in tab "תרגול נוסף" of chapter "2. כינוס איברים דומים".
   The expression is drawn as tiles: one tile per x (tall) or per 1 (square), positive or negative. A positive
   tile and a negative tile of the same kind cancel (both vanish); x and a number never do. Then the student
   types what is left on the board.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/cancelTiles.test.mjs

   Families (brief es-2-2-e, proved in scratchpad/build/proof/es-2-2-e.mjs; advisor fixes applied):
     E1  4 terms x+, x−, unit+, unit−: both kinds cancel in part (first exercise: 3x - 4 - x + 6 → 2x + 2)
     E2  4 terms: one kind cancels fully, the other does not → a one-term answer
     E3  4 terms x+, x−, two units: the x part ends negative
     E4  4 terms: one kind has both signs, the other one sign only
     E5  5 terms: three of one kind (both signs) + two of the other
     E6  3–4 terms: no pair at all (every x tile one sign, every unit tile the other)
   Every board fits in at most 2 rows of 44px tiles at 256px (the card at 320px) – a generator rule (advisor).
   Text convention as in the chapter engine: math inside Hebrew text is [[…]]. */
import { makeR, sum, term, num } from '../new/core.js';

export const FAMS = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6'];
export const LIM = { xTerm: 4, uTerm: 8, x: 6, u: 10, all: 14 };
const letterOf = (R) => { const u = R.rand(); return u < 0.6 ? 'x' : u < 0.8 ? 'a' : 'y'; };
const xc = (R, s) => s * R.int(1, LIM.xTerm);
const uc = (R, s) => s * R.int(1, LIM.uTerm);

/** "never already grouped": some kind's terms are not next to each other */
export function apart(terms) {
  for (const isX of [true, false]) {
    const at = terms.map(([, v], i) => (!!v === isX ? i : -1)).filter((i) => i >= 0);
    if (at.length > 1 && at[at.length - 1] - at[0] !== at.length - 1) return true;
  }
  return false;
}

/* ── The board's rows (phones: tiles 44px, gap 6px inside a group, 10px between groups) ───────────────── */
export const PHONE_W = 256;
/** how many rows the groups take in a board W px wide (x tiles in a row, unit tiles two high) */
export function rows(terms, W, tile = 44, gap = 6, gg = 10) {
  const groupW = ([c, v]) => { const n = Math.abs(c); const cols = v ? n : Math.ceil(n / 2); return cols * tile + (cols - 1) * gap; };
  let r = 1, at = 0;
  for (const tm of terms) {
    const w = groupW(tm);
    if (w > W) return 99;
    if (at && at + gg + w > W) { r++; at = w; } else at += (at ? gg : 0) + w;
  }
  return r;
}

const SHAPE = {
  E1: (R) => ({ xs: [xc(R, 1), xc(R, -1)], us: [uc(R, 1), uc(R, -1)] }),
  E2: (R) => (R.bool()
    ? (() => { const a = R.int(1, LIM.xTerm); return { xs: [a, -a], us: [uc(R, R.sign()), uc(R, R.sign())] }; })()
    : (() => { const m = R.int(1, LIM.uTerm); return { xs: [xc(R, R.sign()), xc(R, R.sign())], us: [m, -m] }; })()),
  E3: (R) => ({ xs: [xc(R, 1), xc(R, -1)], us: [uc(R, R.sign()), uc(R, R.sign())] }),
  E4: (R) => { const s = R.sign(); return R.bool() ? { xs: [xc(R, s), xc(R, s)], us: [uc(R, 1), uc(R, -1)] } : { xs: [xc(R, 1), xc(R, -1)], us: [uc(R, s), uc(R, s)] }; },
  E5: (R) => (R.bool()
    ? { xs: R.shuffle([xc(R, 1), xc(R, -1), xc(R, R.sign())]), us: [uc(R, R.sign()), uc(R, R.sign())] }
    : { xs: [xc(R, R.sign()), xc(R, R.sign())], us: R.shuffle([uc(R, 1), uc(R, -1), uc(R, R.sign())]) }),
  E6: (R) => { const s = R.sign(); const n = R.pick([[2, 1], [1, 2], [2, 2]]); return { xs: Array.from({ length: n[0] }, () => xc(R, s)), us: Array.from({ length: n[1] }, () => uc(R, -s)) }; },
};

/** the tiles of the terms, in board order: { id, g (its term), kind 'x' | 'u', s 1 | -1, i (place in its group) } */
export const tilesOf = (terms) => {
  const out = [];
  terms.forEach(([c, v], g) => { for (let i = 0; i < Math.abs(c); i++) out.push({ id: out.length, g, i, kind: v ? 'x' : 'u', s: Math.sign(c) }); });
  return out;
};
/** pairs that can still cancel, per kind */
export const pairsLeft = (tiles) => {
  const n = (k, s) => tiles.filter((t) => t.kind === k && t.s === s).length;
  return { x: Math.min(n('x', 1), n('x', -1)), u: Math.min(n('u', 1), n('u', -1)) };
};

export function makeTiles(fam, R = makeR(), forced) {
  for (let t = 0; t < 20000; t++) {
    const L = forced ? 'x' : letterOf(R);
    const { xs, us } = SHAPE[fam](R);
    let terms = forced || null;
    if (!terms) {
      const raw = [...xs.map((c) => [c, L]), ...us.map((c) => [c, ''])];
      for (let s = 0; s < 100 && !terms; s++) { const o = R.shuffle(raw); if (apart(o) && rows(o, PHONE_W) <= 2) terms = o; }
      if (!terms) continue;
    }
    const A = terms.filter(([, v]) => v).reduce((s, [c]) => s + c, 0);
    const B = terms.filter(([, v]) => !v).reduce((s, [c]) => s + c, 0);
    const xT = terms.filter(([, v]) => v).reduce((s, [c]) => s + Math.abs(c), 0);
    const uT = terms.filter(([, v]) => !v).reduce((s, [c]) => s + Math.abs(c), 0);
    if (xT > LIM.x || uT > LIM.u || xT + uT > LIM.all) continue;
    if (A === 0 && B === 0) continue;
    if (fam === 'E2' ? (A === 0) === (B === 0) : (A === 0 || B === 0)) continue;   // E2: exactly one kind vanishes
    if (fam === 'E3' && A >= 0) continue;
    if (fam === 'E1' && (Math.abs(A) === xT || Math.abs(B) === uT)) continue;      // both kinds cancel in part
    const tiles = tilesOf(terms);
    const P = pairsLeft(tiles);
    if (fam === 'E6' ? P.x + P.u !== 0 : P.x + P.u === 0) continue;
    if (fam === 'E4' && (P.x === 0) === (P.u === 0)) continue;                      // one kind has no pair
    const ex = { fam, L, terms, question: sum(terms), A, B, answer: sum([[A, L], [B, '']]), xT, uT, P, tiles };
    ex.steps = steps(ex);
    return ex;
  }
  throw new Error('no ' + fam);
}

export const FIRST = [[3, 'x'], [-4, ''], [-1, 'x'], [6, '']];                    // the idea's own example
const BAG = ['E1', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6'];
/** the first exercise, then shuffled bags; never one family twice in a row (also across bags) */
export function tilesDeck(rand = Math.random) {
  const R = makeR(rand);
  const order = ['E1'];
  let i = 0;
  const add = () => {
    for (let k = 0; k < 500; k++) {
      const b = R.shuffle(BAG);
      if (b[0] !== order[order.length - 1] && b.every((f, j) => j === 0 || f !== b[j - 1])) { order.push(...b); return; }
    }
    throw new Error('bag');
  };
  return () => {
    if (i >= order.length) add();
    const ex = i === 0 ? makeTiles('E1', R, FIRST) : makeTiles(order[i], R);
    i++;
    return { ...ex, n: i };
  };
}

/* ── The texts ─────────────────────────────────────────────────────────── */
export const TAG = 'אריחים שמבטלים זה את זה';
export const ASK = 'לחצו על אריח, ואז על אריח נגדי מאותו סוג: שניהם נעלמים. כשלא נשארו זוגות כאלה, לחצו על בדיקה.';
export const SHOWN1 = 'כך מבטלים: כל אריח חיובי עם אריח שלילי מאותו סוג.';
export const STEP2 = 'כתבו את הביטוי של מה שנשאר על הלוח.';
export const WIN = 'כל הכבוד! מה שנשאר על הלוח הוא הביטוי המכונס.';
export const FIN = 'הביטוי נכון.';
/** the label under a term's tiles, as written in the expression: "3x", "-4" → "−4", "+6" */
export const groupLabel = (terms, g) => { const [c, v] = terms[g]; return g === 0 ? term(c, v) : `${c < 0 ? '-' : '+'}${term(Math.abs(c), v)}`; };
/** a tile as math: "x", "-x", "1", "-1" */
export const tileMath = (t, L) => (t.kind === 'x' ? (t.s > 0 ? L : `-${L}`) : (t.s > 0 ? '1' : '-1'));
/** what a screen reader says for a tile */
export const tileSpeech = (t, L) => `אריח ${t.kind === 'x' ? L : 'יחידה'} ${t.s > 0 ? 'חיובי' : 'שלילי'}`;
/** the quiet count under the board */
export const leftText = (n) => (n === 1 ? 'על הלוח: אריח אחד' : `על הלוח: ${n} אריחים`);

/* ── Step 1: two taps ──────────────────────────────────────────────────── */
/** a = the chosen tile, b = the tile tapped next → { ok, say } (both vanish) | { warn, why } (nothing vanishes) */
export function tapPair(a, b, L) {
  if (a.kind === b.kind && a.s !== b.s) return { ok: true, say: `[[${tileMath(a, L)}]] ו-[[${tileMath(b, L)}]] ביטלו זה את זה.` };
  if (a.kind === b.kind) return { warn: `שני האריחים ${a.s > 0 ? 'חיוביים' : 'שליליים'}: יחד הם [[${term(2 * a.s, a.kind === 'x' ? L : '')}]], לא 0. מבטלים רק אריח חיובי ואריח שלילי.`, why: 'same' };
  if (a.s !== b.s) return { warn: `[[${tileMath(a, L)}]] ו-[[${tileMath(b, L)}]] אינם מאותו סוג, ולכן הם לא מבטלים זה את זה.`, why: 'kind' };
  return { warn: `[[${tileMath(a, L)}]] ו-[[${tileMath(b, L)}]] לא מבטלים זה את זה: מבטלים רק אריח חיובי ואריח שלילי מאותו סוג.`, why: 'both' };
}
/** "בדיקה" in step 1. tiles = the tiles still on the board; cancelled = pairs cancelled so far.
    → { ok: false, msg } (a pair is left: one try) | { ok: true, msg } (the done strip) */
export function checkBoard(tiles, L, cancelled) {
  const P = pairsLeft(tiles);
  if (P.x || P.u) {
    const first = !cancelled;
    const lead = first ? 'עוד לא ביטלתם אף זוג. ' : '';
    const more = first ? '' : 'עוד ';
    const body = P.x && P.u ? `יש ${more}זוגות לבטל: גם באריחי [[${L}]] וגם באריחי היחידה.`
      : P.x ? `יש ${more}אריחי [[${L}]] שמבטלים זה את זה: [[${L}]] ו-[[-${L}]].`
        : `יש ${more}אריחי יחידה שמבטלים זה את זה: [[1]] ו-[[-1]].`;
    return { ok: false, msg: lead + body };
  }
  const n = tiles.length;
  const left = n === 1 ? 'נשאר אריח אחד' : `נשארו ${n} אריחים`;
  let msg = cancelled ? `אין יותר זוגות נגדיים: ${left}.` : `נכון, אין כאן אף זוג לבטל: ${left}.`;
  const xs = tiles.find((t) => t.kind === 'x'), us = tiles.find((t) => t.kind === 'u');
  if (xs && us && xs.s !== us.s) msg += ` [[${tileMath(xs, L)}]] ו-[[${tileMath(us, L)}]] אינם מאותו סוג, ולכן הם לא מבטלים זה את זה.`;
  return { ok: true, msg };
}
/** "הצגת הפתרון" in step 1: the pairs still left, as [a.id, b.id] in board order */
export function pairsToCancel(tiles) {
  const out = [];
  for (const k of ['x', 'u']) {
    const pos = tiles.filter((t) => t.kind === k && t.s > 0), neg = tiles.filter((t) => t.kind === k && t.s < 0);
    for (let i = 0; i < Math.min(pos.length, neg.length); i++) out.push([pos[i].id, neg[i].id].sort((p, q) => p - q));
  }
  return out.sort((p, q) => p[0] - q[0]);
}

/* ── Step 2: the reader ────────────────────────────────────────────────── */
// marks, dashes and times signs made plain; spaces are kept here (a space can tell a missing sign)
const clean = (s) => String(s ?? '').replace(/[‎‏‪-‮⁦-⁩]/g, '').replace(/[−–—‒﹣－]/g, '-').replace(/＋/g, '+')
  .replace(/[×·⋅∙*✕]/g, '*').replace(/²/g, '^2').toLowerCase();
export const W = {
  equals: 'כותבים רק את הביטוי, בלי הסימן =',
  letters: (L) => `בביטוי הזה יש רק את האות [[${L}]]`,
  frac: 'כאן כותבים בלי סוגריים ובלי שברים, ורק מספרים שלמים: כל איבר פעם אחת.',
  power: (L) => `על הלוח יש רק אריחי [[${L}]] ואריחי יחידה: בלי חזקות ובלי כפל בין אותיות.`,
  after: (d, L) => `את המספר כותבים לפני האות: [[${d}${L}]] ולא [[${L}${d}]]`,
  double: (L) => `יש כאן שני סימנים צמודים. כתבו למשל [[2${L} - 3]] ולא [[2${L}+-3]]`,
  glued: 'חסר סימן + או − בין האיברים.',
  syntax: 'הביטוי לא כתוב נכון. בדקו שלא חסר מספר או אות ליד סימן.',
  zero: (L) => `את [[0${L}]] לא כותבים: זה אפס.`,
  zeroN: 'את [[0]] לא כותבים בתוך ביטוי: זה אפס.',
};
/** read(input, L) → { empty } | { zero } (a lone 0) | { warn: text } (a format problem, never a try)
    | { terms: [[coef, sym]] } in typed order */
export function read(input, L) {
  const raw = clean(input).trim();
  if (!raw) return { empty: true };
  if (raw.includes('=')) return { warn: W.equals };
  if (/[()[\]{}\/÷:.,]/.test(raw)) return { warn: W.frac };
  const other = raw.match(/[a-z]/g);
  if (other && other.some((v) => v !== L)) return { warn: W.letters(L) };
  // a space between two terms' pieces ("2x 2", "2 2x"): a sign is missing (advisor). A digit and then the
  // letter ("2 x") is one term written with a space.
  const gap = /([\da-z])\s+([\da-z])/g;
  for (let m; (m = gap.exec(raw));) {
    if (!(/\d/.test(m[1]) && /[a-z]/.test(m[2]))) return { warn: W.glued };
    gap.lastIndex = m.index + 1;
  }
  const s = raw.replace(/\s+/g, '');
  if (/\^/.test(s) || new RegExp(`${L}\\*?${L}`).test(s)) return { warn: W.power(L) };
  if (/[^0-9a-z+\-*]/.test(s)) return { warn: W.syntax };
  if (/^[+-]?0+$/.test(s)) return { zero: true };
  const terms = [];
  let i = 0;
  while (i < s.length) {
    let sign = 1, signs = 0;
    while (s[i] === '+' || s[i] === '-') { if (s[i] === '-') sign = -sign; signs++; i++; }
    if (signs > 1) return { warn: W.double(L) };
    if (!signs && terms.length) return { warn: W.glued };
    let j = i;
    while (j < s.length && /\d/.test(s[j])) j++;
    const digits = s.slice(i, j);
    i = j;
    if (s[i] === '*') { if (!digits) return { warn: W.syntax }; i++; if (s[i] !== L) return { warn: W.syntax }; }
    let sym = '';
    if (s[i] === L) { sym = L; i++; }
    if (!digits && !sym) return { warn: W.syntax };
    if (sym && /\d/.test(s[i] || '')) {
      let k = i; while (/\d/.test(s[k] || '')) k++;
      return { warn: /[a-z]/.test(s[k] || '') ? W.glued : W.after(s.slice(i, k), L) };
    }
    if (sym && s[i] === '*') return { warn: W.syntax };
    const c = sign * (digits ? parseInt(digits, 10) : 1);
    if (c === 0) return { warn: sym ? W.zero(L) : W.zeroN };
    terms.push([c, sym]);
  }
  return { terms };
}

/* ── Step 2: the check ─────────────────────────────────────────────────── */
const XN = (L) => `אריחי ה-[[${L}]]`, UN = 'אריחי היחידה';
export const T = {
  question: 'זה עדיין הביטוי מהשאלה. כתבו רק את מה שנשאר על הלוח.',
  shorter: 'הביטוי שווה, אבל אפשר לקצר אותו עוד: כל סוג איבר פעם אחת.',
  merge: (L) => `[[${L}]] ומספר חופשי אינם איברים דומים: על הלוח נשארו שני סוגים של אריחים, ולכן בביטוי יש שני איברים.`,
  missing: (k, L) => `שכחתם לכתוב את ${k === 'x' ? XN(L) : UN} שנשארו על הלוח.`,
  extra: (k, L) => `על הלוח לא נשארו ${k === 'x' ? `אריחי [[${L}]]` : 'אריחי יחידה'}.`,
  sign: (k, L, neg) => `${k === 'x' ? XN(L) : UN} שנשארו ${neg ? 'שליליים: כתבו את האיבר עם מינוס.' : 'חיוביים: כתבו את האיבר בלי מינוס.'}`,
  count: (k, L) => `ספרו שוב את ${k === 'x' ? XN(L) : UN} שנשארו על הלוח.`,
  many: (L) => `כתבו מה שנשאר על הלוח: כמה אריחי [[${L}]] וכמה אריחי יחידה, ועם איזה סימן.`,
};
/** check(input, ex) → { empty } | { format, msg, why? } (a warning, not a try) | { ok } | { ok: false, msg, why }.
    The right answer is checked before any trap. */
export function check(input, ex) {
  const L = ex.L;
  const r = read(input, L);
  if (r.empty) return { empty: true };
  if (r.zero) return { ok: false, msg: T.many(L), why: 'many' };            // the answer is never 0
  if (r.warn) return { format: true, msg: r.warn };
  const ts = r.terms;
  const got = { x: ts.filter(([, v]) => v).reduce((s, [c]) => s + c, 0), u: ts.filter(([, v]) => !v).reduce((s, [c]) => s + c, 0) };
  const want = { x: ex.A, u: ex.B };
  if (got.x === want.x && got.u === want.u) {
    if (ts.filter(([, v]) => v).length <= 1 && ts.filter(([, v]) => !v).length <= 1) return { ok: true };
    const key = (a) => a.map(([c, v]) => c + v).sort().join(',');
    if (key(ts) === key(ex.terms)) return { format: true, msg: T.question, why: 'question' };
    return { format: true, msg: T.shorter, why: 'shorter' };
  }
  const nz = ['x', 'u'].filter((k) => got[k] !== 0);
  if (want.x && want.u && want.x + want.u !== 0 && nz.length === 1 && got[nz[0]] === want.x + want.u) return { ok: false, msg: T.merge(L), why: 'merge' };
  const wrong = ['x', 'u'].filter((k) => got[k] !== want[k]);
  if (wrong.length === 1) {
    const k = wrong[0];
    if (want[k] === 0) return { ok: false, msg: T.extra(k, L), why: 'extra' };
    if (got[k] === 0) return { ok: false, msg: T.missing(k, L), why: 'missing' };
    if (got[k] === -want[k]) return { ok: false, msg: T.sign(k, L, want[k] < 0), why: 'sign' };
    return { ok: false, msg: T.count(k, L), why: 'count' };
  }
  return { ok: false, msg: T.many(L), why: 'many' };
}

/** typed traps in the checker's order (for the tests); a trap equal to the answer or an earlier one is dropped */
export function traps(ex) {
  const { L, A, B } = ex;
  const t = (a, b) => sum([[a, L], [b, '']]);
  const list = [];
  if (A && B && A + B) list.push(['merge', term(A + B, L)], ['merge', num(A + B)]);
  for (const k of ['x', 'u']) {
    const w = k === 'x' ? A : B, put = (v) => (k === 'x' ? t(v, B) : t(A, v));
    if (w === 0) { list.push(['extra', put(k === 'x' ? ex.xT : ex.uT)]); continue; }
    list.push(['missing', put(0)], ['sign', put(-w)], ['count', put(w + Math.sign(w))]);
    list.push(['count', put(Math.sign(w) * (k === 'x' ? ex.xT : ex.uT))]);       // counted before cancelling
  }
  const seen = new Set([ex.answer]);
  return list.filter(([, s]) => { if (!s || s === '0' || seen.has(s)) return false; seen.add(s); return true; });
}

/* ── The worked solution ───────────────────────────────────────────────── */
/** one line per kind (x first), then the answer. A kind with one term has no "=" (advisor). */
export function steps(ex) {
  const { L, terms, A, B } = ex;
  const out = [];
  for (const [k, S] of [['x', A], ['u', B]]) {
    const ts = terms.filter(([, v]) => (k === 'x' ? v : !v));
    if (!ts.length) continue;
    const head = k === 'x' ? `אריחי [[${L}]]` : 'אריחי היחידה';
    const expr = sum(ts);
    if (ts.length === 1) out.push(`${head}: [[${expr}]]`);
    else if (S !== 0) out.push(`${head}: [[${expr} = ${term(S, k === 'x' ? L : '')}]]`);
    else if (k === 'x') out.push(`${head}: [[${expr} = 0]], ולכן [[${L}]] לא נשאר בביטוי.`);
    else out.push(`${head}: [[${expr} = 0]], ולכן אין מספר חופשי בביטוי.`);
  }
  out.push(`התשובה: [[${ex.answer}]]`);
  return out;
}
