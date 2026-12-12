/* "מפרקים לשני גורמים" (qtypes pr-2-1-e): pure logic for ./SplitTiles.jsx.
   One power a^N; the student fills a^□ · a^□ with exponent tiles 1–9 (an endless supply: a tap places a copy).
   Step 1: three different ways (a swapped pair is the same way). Step 2: one way with a condition:
   V (one factor equals V = a^k), E (the two factors are equal), I (one factor is a itself), D (one exponent is
   twice the other). Every value is exact (BigInt). Proof of every number and text: the brief's proof script
   (pr-2-1-e.mjs) + the advisor's own; ./split-tiles.test.mjs re-checks all of it. */

const B = (x) => BigInt(x);
export const P = (a, e) => B(a) ** B(e);
/** 1000 → "1,000" (the site writes big numbers with commas) */
export const th = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
/** a power as math source: 2^{10}, 2^3 (an exponent 1 is written: 2^1 is the point of condition I) */
export const Pw = (a, e) => `${a}^${ex(e)}`;

export const TILES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const BASES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
export const NS = [6, 7, 8, 9, 10, 11, 12, 13, 14];
export const VMAX = 1000n;

/** the unordered ways [p, q] (p ≤ q) to write N as a sum of two tiles */
export const waysOf = (N) => {
  const w = [];
  for (const p of TILES) for (const q of TILES) if (p <= q && p + q === N) w.push([p, q]);
  return w;
};
const samePair = (a, b) => Math.min(a[0], a[1]) === Math.min(b[0], b[1]) && Math.max(a[0], a[1]) === Math.max(b[0], b[1]);

/* ── conditions and items ── */
// the unordered right pair for (a, N, condition), or null when the item is not eligible
function answerOf(a, N, c) {
  if (c.t === 'V') {
    const { k } = c;
    if (k < 2 || k > 9 || N - k < 1 || N - k > 9 || P(a, k) > VMAX) return null;
    return [Math.min(k, N - k), Math.max(k, N - k)];
  }
  if (c.t === 'E') return N % 2 === 0 && N / 2 <= 9 ? [N / 2, N / 2] : null;
  if (c.t === 'I') return N - 1 <= 9 ? [1, N - 1] : null;
  if (c.t === 'D') return N % 3 === 0 && 2 * (N / 3) <= 9 ? [N / 3, (2 * N) / 3] : null;
  return null;
}
/** does the pair (p, q) meet the condition (by its meaning, not by the stored answer)? */
export function meets(a, c, p, q) {
  if (c.t === 'V') return P(a, p) === P(a, c.k) || P(a, q) === P(a, c.k);
  if (c.t === 'E') return p === q;
  if (c.t === 'I') return P(a, p) === B(a) || P(a, q) === B(a);
  if (c.t === 'D') return p === 2 * q || q === 2 * p;
  return false;
}
function buildItems() {
  const items = { V: [], E: [], I: [], D: [] };
  for (const a of BASES) for (const N of NS) {
    for (let k = 2; k <= 9; k++) { const c = { t: 'V', k }; const r = answerOf(a, N, c); if (r) items.V.push({ a, N, c, r }); }
    for (const t of ['E', 'I', 'D']) { const c = { t }; const r = answerOf(a, N, c); if (r) items[t].push({ a, N, c, r }); }
  }
  return items;
}
export const ITEMS = buildItems();
/** the idea's example: 2^10, three ways, then "one factor equals 32" */
export const IDEA = ITEMS.V.find((i) => i.a === 2 && i.N === 10 && i.c.k === 5);

/* ── deck ──
   The idea's example first (first visit of the chip only); then shuffled bags of 5 (V, V, E, I, D). In a family a
   base uniformly among that family's bases, never the base of the exercise before; then N uniformly among that
   base's N; then (V) k uniformly. No (a, N) again within 5 exercises. idea = false: no idea's example. */
export const BAG = ['V', 'V', 'E', 'I', 'D'];
export function makeDeck(rand = Math.random, { idea = true } = {}) {
  const pick = (n) => Math.floor(rand() * n) % n;
  let bag = [];
  let lastA = null;
  let first = idea;
  const recent = [];
  const remember = (it) => { recent.push(`${it.a},${it.N}`); if (recent.length > 5) recent.shift(); lastA = it.a; };
  return () => {
    if (first) { first = false; remember(IDEA); return IDEA; }
    if (!bag.length) {
      bag = BAG.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    const fam = bag.shift();
    const list = ITEMS[fam];
    for (let g = 0; g < 500; g++) {
      const bases = [...new Set(list.map((i) => i.a))].filter((x) => x !== lastA);
      const a = bases[pick(bases.length)];
      const Ns = [...new Set(list.filter((i) => i.a === a).map((i) => i.N))];
      const N = Ns[pick(Ns.length)];
      if (recent.includes(`${a},${N}`)) continue;
      const pool = list.filter((i) => i.a === a && i.N === N);
      const it = pool[pick(pool.length)];
      remember(it);
      return it;
    }
    // never reached (every family has bases with several N); a safe fallback all the same
    const it = list[pick(list.length)];
    remember(it);
    return it;
  };
}

/* ── texts ── */
export const sumLine = (a, p, q) => `${Pw(a, p)} · ${Pw(a, q)} = ${a}^{${p}+${q}} = ${Pw(a, p + q)}`;
export const TEXT = {
  title: 'מפרקים לשני גורמים',
  labels: { 1: 'שלב 1 — שלוש דרכים', 2: 'שלב 2 — תנאי נוסף' },
  hint: 'לחצו על אריח כדי למלא את התיבה המסומנת.',
  tray: 'אריחי מעריכים',
  way: (n) => `דרך ${n}`,
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  empty: 'מלאו את שתי התיבות: לחצו על אריח לכל תיבה.',
  same: 'את הדרך הזו כבר מצאתם. חפשו זוג מעריכים אחר.',
};
const ORD = ['הראשון', 'השני'];
const ORDF = ['הראשונה', 'השנייה'];
export const slotAria = (i, v) => (v == null ? `המעריך ${ORD[i]}, ריק` : `המעריך ${ORD[i]}: ${v}. לחצו כדי להוציא את האריח.`);
export const tileAria = (v) => `אריח ${v}`;
export const placedSay = (i, v) => `${v} בתיבה ${ORDF[i]}.`;
export const emptySay = (i) => `התיבה ${ORDF[i]} ריקה.`;
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);

export const ask1 = (a, N) => `כתבו את [[${Pw(a, N)}]] כמכפלה של שתי חזקות של [[${a}]], בשלוש דרכים.`;
export function ask2(it) {
  const s = `עכשיו כתבו את [[${Pw(it.a, it.N)}]] כמכפלה של שתי חזקות של [[${it.a}]], כך `;
  if (it.c.t === 'V') return `${s}שאחד הגורמים שווה [[${th(P(it.a, it.c.k))}]].`;
  if (it.c.t === 'E') return `${s}ששני הגורמים שווים זה לזה.`;
  if (it.c.t === 'I') return `${s}שאחד הגורמים הוא [[${it.a}]] עצמו.`;
  return `${s}שהמעריך של גורם אחד גדול פי 2 מהמעריך של הגורם השני.`;
}

const T = {
  swap: (a, p, q) => `זו אותה דרך כמו [[${Pw(a, p)} · ${Pw(a, q)}]], רק בסדר הפוך. בכפל מותר להחליף את הסדר, ולכן חפשו זוג מעריכים אחר.`,
  right1: (a, p, q, left) => `נכון: [[${sumLine(a, p, q)}]].${left === 2 ? ' מצאו עוד שתי דרכים.' : left === 1 ? ' מצאו עוד דרך אחת.' : ''}`,
  prod: (a, N, p, q) => `בכפל חזקות עם אותו בסיס מחברים את המעריכים, ולא כופלים אותם: [[${sumLine(a, p, q)}]], ולא [[${Pw(a, N)}]].`,
  sum: (a, N, p, q, n) => `[[${sumLine(a, p, q)}]], ולא [[${Pw(a, N)}]].${n >= 2 ? ` סכום המעריכים צריך להיות [[${N}]].` : ''}`,
  bare: (a) => `[[${Pw(a, a)}]] אינו [[${a}]] עצמו. [[${a}]] עצמו הוא [[${a}^1]].`,
  vMiss: (a, N, V, p, q) => `[[${Pw(a, p)} · ${Pw(a, q)}]] שווה [[${Pw(a, N)}]], אבל אף גורם אינו שווה [[${th(V)}]]. כתבו קודם את [[${th(V)}]] כחזקה של [[${a}]].`,
  vHas: (a, N, k, o) => `נכון ש-[[${Pw(a, k)} = ${th(P(a, k))}]]. אבל [[${sumLine(a, k, o)}]], ולא [[${Pw(a, N)}]].`,
  eMiss: (a, N, p, q) => `[[${Pw(a, p)} · ${Pw(a, q)}]] שווה [[${Pw(a, N)}]], אבל הגורמים אינם שווים: [[${Pw(a, p)}]] ו-[[${Pw(a, q)}]].`,
  iMiss: (a, N, p, q) => `[[${Pw(a, p)} · ${Pw(a, q)}]] שווה [[${Pw(a, N)}]], אבל אף גורם אינו [[${a}]] עצמו.`,
  dMiss: (a, N, p, q) => `[[${Pw(a, p)} · ${Pw(a, q)}]] שווה [[${Pw(a, N)}]], אבל המעריך [[${Math.max(p, q)}]] אינו פי 2 מהמעריך [[${Math.min(p, q)}]].`,
};

/* ── checks ──
   Step 1 (found = the ways found so far, each in the student's order; nGeneric = generic wrong tries before this one):
   empty → note · same way, same order → note · same way, other order → note · new way → right ·
   p · q = N (p, q ≥ 2) → "add, don't multiply" · else the generic line (the rule only from the 2nd generic try). */
export function check1(a, N, found, p, q, nGeneric = 0) {
  if (p == null || q == null) return { kind: 'empty', warn: TEXT.empty };
  if (p + q === N) {
    const f = found.find((w) => samePair(w, [p, q]));
    if (f) return f[0] === p && f[1] === q ? { kind: 'same', warn: TEXT.same } : { kind: 'swap', warn: T.swap(a, f[0], f[1]) };
    const left = 3 - found.length - 1;
    return { kind: 'right', ok: left > 0 ? T.right1(a, p, q, left) : null, last: left <= 0 };
  }
  if (p >= 2 && q >= 2 && p * q === N) return { kind: 'prod', err: T.prod(a, N, p, q) };
  return { kind: 'sum', err: T.sum(a, N, p, q, nGeneric + 1), generic: true };
}
/* Step 2: empty → right (either order) → bare (a tile equal to a, and no factor is already a^1) →
   the sum is right but the condition fails → (V) the k is there but the sum is wrong → prod → generic. */
export function check2(it, p, q, nGeneric = 0) {
  const { a, N, c } = it;
  if (p == null || q == null) return { kind: 'empty', warn: TEXT.empty };
  if (Math.min(p, q) === it.r[0] && Math.max(p, q) === it.r[1]) return { kind: 'right' };
  if (c.t === 'I' && a <= 9 && (p === a || q === a) && p !== 1 && q !== 1) return { kind: 'bare', err: T.bare(a) };
  if (p + q === N) {
    if (c.t === 'V') return { kind: 'vMiss', err: T.vMiss(a, N, P(a, c.k), p, q) };
    if (c.t === 'E') return { kind: 'eMiss', err: T.eMiss(a, N, p, q) };
    if (c.t === 'I') return { kind: 'iMiss', err: T.iMiss(a, N, p, q) };
    return { kind: 'dMiss', err: T.dMiss(a, N, p, q) };
  }
  if (c.t === 'V' && (p === c.k || q === c.k)) return { kind: 'vHas', err: T.vHas(a, N, c.k, p === c.k ? q : p) };
  if (p >= 2 && q >= 2 && p * q === N) return { kind: 'prod', err: T.prod(a, N, p, q) };
  return { kind: 'sum', err: T.sum(a, N, p, q, nGeneric + 1), generic: true };
}

/* ── lines ── */
/** step 1 solved / shown: 2^{10} = 2^3 · 2^7 = 2^4 · 2^6 = 2^1 · 2^9 */
export const done1 = (a, N, ways) => `${Pw(a, N)} = ${ways.map(([p, q]) => `${Pw(a, p)} · ${Pw(a, q)}`).join(' = ')}`;
/** step 2 solved / shown: 2^{10} = 2^5 · 2^5 */
export const done2 = (it, p, q) => `${Pw(it.a, it.N)} = ${Pw(it.a, p)} · ${Pw(it.a, q)}`;
/** "הצגת התשובה" in step 1: the missing ways (smallest p first, never a swapped copy of a found way) */
export function missingWays(N, found, need = 3) {
  const out = [];
  for (const w of waysOf(N)) {
    if (found.length + out.length >= need) break;
    if (!found.some((f) => samePair(f, w))) out.push(w);
  }
  return out;
}
/** the pair shown in step 2 ("הצגת התשובה"): for V the factor equal to V first, as the closing line */
export const shownPair = (it) => (it.c.t === 'V' ? [it.c.k, it.N - it.c.k] : it.r.slice());
/** the closing line (banner or end card) */
export function lesson(it) {
  const { a, N } = it;
  const [p, q] = it.r;
  if (it.c.t === 'V') {
    const { k } = it.c; const o = N - k;
    return `[[${th(P(a, k))}]] הוא [[${Pw(a, k)}]], ולכן המעריך של הגורם השני הוא [[${N} - ${k} = ${o}]], כלומר [[${Pw(a, N)} = ${Pw(a, k)} · ${Pw(a, o)}]].`;
  }
  if (it.c.t === 'E') return `[[${Pw(a, N)} = ${Pw(a, p)} · ${Pw(a, q)}]]: שני גורמים שווים, כי [[${p} + ${q} = ${N}]].`;
  if (it.c.t === 'I') return `[[${Pw(a, N)} = ${a}^1 · ${Pw(a, q)}]]: [[${a}]] עצמו הוא [[${a}^1]], ו-[[1 + ${q} = ${N}]].`;
  return `[[${Pw(a, N)} = ${Pw(a, p)} · ${Pw(a, q)}]]: [[${q}]] הוא פי 2 מ-[[${p}]], ו-[[${p} + ${q} = ${N}]].`;
}
