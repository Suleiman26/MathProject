/* "בסיס מוסתר" (qtypes pr-2-1-b), tab "תרגול נוסף" of chapter "2. חוקי חזקות" (unit "1. כפל חזקות").
   One factor of a multiplication is written as a plain number (2⁵ · 8). The student first writes it as a
   power of the same base (8 = 2³), then adds the exponents (2⁵ · 2³ = 2⁸), then, when the chapter asks
   for numbers (Topic.jsx bigOk: up to 100,000, base 10 up to 10⁶), works out the value (256).
   Pure logic, no React. Tests: node --test src/topics/powers-roots/hidden-base.test.mjs

   All arithmetic is exact (BigInt for every power), never a float.
   Text convention: math inside Hebrew is [[…]] (drawn by Rich / M, src/topics/new/rich.jsx):
   "^n" is a raised exponent ("^{12}", "^{5+3}" when it is longer than one digit), "·" a dot.
   Numbers from 1,000 up are written with commas. */

const B = (x) => BigInt(x);
const pow = (a, e) => B(a) ** B(e);
/** 10000 → "10,000" */
export const th = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));   // exponent in [[…]]
/** a power for M: 2^8, 10^{12} */
export const Pw = (b, e) => `${b}^${ex(e)}`;

/* The chapter's own rule for asking the number (copied from Topic.jsx:220-221, there with floats;
   here exact): at most 100,000, base 10 up to 10⁶; a bigger number stays a power. */
export function maxExp(base) {
  const lim = base === 10 ? 1000000n : 100000n;
  let e = 0;
  while (pow(base, e + 1) <= lim) e++;
  return e;
}
export const bigOk = (base, e) => e >= 2 && e <= maxExp(base);

/* ── The items ─────────────────────────────────────────────────────────── */
// [family, base a, hidden number N = a^k, range of the shown exponent n]
// P = N has one way to be written as a power of a whole base ≥ 2; W = two ways or more
// (16 = 2⁴ = 4², 64 = 2⁶ = 4³ = 8², 81 = 3⁴ = 9², 10,000 = 10⁴ = 100²): "of THE SAME base" matters.
export const PAIRS = [
  ['P', 2, 4, [2, 8]], ['P', 2, 8, [2, 8]], ['P', 2, 32, [2, 8]],
  ['P', 3, 9, [2, 6]], ['P', 3, 27, [2, 6]],
  ['P', 5, 25, [2, 5]], ['P', 5, 125, [2, 5]],
  ['P', 6, 36, [2, 4]], ['P', 7, 49, [2, 4]],
  ['P', 10, 100, [2, 5]], ['P', 10, 1000, [2, 5]],
  ['W', 2, 16, [2, 8]], ['W', 2, 64, [2, 8]], ['W', 3, 81, [2, 6]],
  ['W', 4, 16, [2, 5]], ['W', 4, 64, [2, 5]], ['W', 8, 64, [2, 4]], ['W', 9, 81, [2, 4]], ['W', 10, 10000, [2, 5]],
];

/** k with a^k = N, or null */
export function logOf(a, N) {
  let k = 0, v = 1n;
  while (v < B(N)) { v *= B(a); k++; }
  return v === B(N) ? k : null;
}
/** every way to write N as b^j with b ≥ 2, j ≥ 2: [[b, j], …] */
export function waysOf(N) {
  const w = [];
  for (let b = 2; b * b <= N; b++) { const j = logOf(b, N); if (j && j >= 2) w.push([b, j]); }
  return w;
}

function buildItems() {
  const out = { P: [], W: [] };
  for (const [fam, a, N, [lo, hi]] of PAIRS) {
    const k = logOf(a, N);
    const ways = waysOf(N);
    for (let n = lo; n <= hi; n++) {
      // n = k = 2: 2 + 2 = 2 · 2, "multiplied the exponents" could not be told apart
      if (n === 2 && k === 2) continue;
      // n·k = n + N: two step-2 mistakes would give the same number ((2, 4, n = 4), (2, 8, n = 4), (2, 32, n = 8))
      if (n * k === n + N) continue;
      for (const numLeft of [true, false]) {
        out[fam].push({ id: `${a},${N},${n},${numLeft ? 'L' : 'R'}`, fam, a, N, k, n, s: n + k, numLeft, ways });
      }
    }
  }
  return out;
}
export const ITEMS = buildItems();

/* ── Deck ──────────────────────────────────────────────────────────────── */
// Shuffled bags of 5 (P ×3, W ×2). In a family a pair (a, N) by weight (k = 2 → 2, k ≥ 3 → 3, so
// "always type 2" in step 1 is right under 40%), then n and the side. Never the same number twice in a
// row; no item twice within 10.
export const BAG = ['P', 'P', 'P', 'W', 'W'];
const pairsOf = (fam) => PAIRS.filter((p) => p[0] === fam).map(([, a, N]) => ({ a, N, w: logOf(a, N) === 2 ? 2 : 3 }));
const PAIR_LIST = { P: pairsOf('P'), W: pairsOf('W') };

export function makeDeck(rand = Math.random) {
  const pick = (n) => Math.floor(rand() * n) % n;
  let bag = [];
  let last = null;
  const recent = [];
  return () => {
    if (!bag.length) {
      bag = BAG.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    const fam = bag.shift();
    const list = PAIR_LIST[fam];
    const total = list.reduce((x, p) => x + p.w, 0);
    for (let g = 0; g < 200; g++) {
      let r = rand() * total, idx = 0;
      while (idx < list.length - 1 && r >= list[idx].w) { r -= list[idx].w; idx++; }
      const { a, N } = list[idx];
      if (last === `${a},${N}`) continue;
      const pool = ITEMS[fam].filter((i) => i.a === a && i.N === N && !recent.includes(i.id));
      if (!pool.length) continue;
      const it = pool[pick(pool.length)];
      recent.push(it.id);
      if (recent.length > 9) recent.shift();
      last = `${a},${N}`;
      return it;
    }
    // never reached with this table (each pair has ≥ 6 items); stay safe
    const it = ITEMS[fam][pick(ITEMS[fam].length)];
    last = `${it.a},${it.N}`;
    return it;
  };
}

/* ── Writing ───────────────────────────────────────────────────────────── */
/** the exercise for M: "2^5 · 8" / "9 · 3^4" */
export const exercise = (it) => (it.numLeft ? `${th(it.N)} · ${Pw(it.a, it.n)}` : `${Pw(it.a, it.n)} · ${th(it.N)}`);
export const exerciseAria = (it) => (it.numLeft
  ? `${th(it.N)} כפול ${it.a} בחזקת ${it.n}`
  : `${it.a} בחזקת ${it.n} כפול ${th(it.N)}`);
/** both factors as powers, in the exercise's order: "2^5 · 2^3" */
export const factors = (it) => (it.numLeft ? `${Pw(it.a, it.k)} · ${Pw(it.a, it.n)}` : `${Pw(it.a, it.n)} · ${Pw(it.a, it.k)}`);
/** the two exponents in the row's order */
const order = (it) => (it.numLeft ? [it.k, it.n] : [it.n, it.k]);
/** the number is asked in step 3 */
export const asksValue = (it) => bigOk(it.a, it.s);
export const value = (it) => pow(it.a, it.s);

/** what stands before the box in each step's row (the box follows: raised for 1 and 2) */
export const rowHead = (it, step) => (step === 1 ? `${th(it.N)} =` : step === 2 ? `${factors(it)} =` : `${Pw(it.a, it.s)} =`);

/** the solved line of a step (for M): 8 = 2^3 · 2^5 · 2^3 = 2^{5+3} = 2^8 · 2^8 = 256 */
export function doneLine(it, step) {
  if (step === 1) return `${th(it.N)} = ${Pw(it.a, it.k)}`;
  if (step === 2) { const [e1, e2] = order(it); return `${factors(it)} = ${it.a}^{${e1}+${e2}} = ${Pw(it.a, it.s)}`; }
  return `${Pw(it.a, it.s)} = ${th(value(it))}`;
}

/** the closing line: "[[8]] הוא [[2^3]], ולכן [[2^5 · 8 = 2^5 · 2^3 = 2^8 = 256]]" (no full stop right after math) */
export function lesson(it) {
  const v = asksValue(it) ? ` = ${th(value(it))}` : '';
  return `[[${th(it.N)}]] הוא [[${Pw(it.a, it.k)}]], ולכן [[${exercise(it)} = ${factors(it)} = ${Pw(it.a, it.s)}${v}]]`;
}

/* ── Texts ─────────────────────────────────────────────────────────────── */
export const TEXT = {
  title: 'בסיס מוסתר',
  intro: 'אחד הגורמים כתוב כמספר רגיל. קודם כותבים אותו כחזקה של אותו בסיס, ואז מחברים את המעריכים.',
  // fixed: they are the step names in the answer stats
  labels: { 1: 'שלב 1 — כתבו את המספר כחזקה', 2: 'שלב 2 — מצאו את המעריך', 3: 'שלב 3 — חשבו את התוצאה המספרית' },
  aria: { 1: 'המעריך', 2: 'המעריך', 3: 'התוצאה' },
  big: 'התוצאה היא מספר גדול מאוד, ולכן משאירים אותה בכתיב חזקה.',   // the chapter's own line (Topic.jsx:412)
};
export const NOTE = {
  exp: 'כתבו בתיבה רק את המעריך, מספר שלם אחד.',
  value: 'כתבו מספר שלם אחד, בלי פעולות חשבון.',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);

/* ── Reading ───────────────────────────────────────────────────────────── */
/** "3", " 3 ", "+3", "03", "−3" → 3n; step 3 also "16,384" / "16 384". {empty} | {format} | {v: BigInt} */
export function readInt(src, withGroups = false) {
  let s = String(src == null ? '' : src)
    .replace(/[؜‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—‒﹣－]/g, '-')
    .replace(/ /g, ' ')
    .trim();
  if (!s) return { empty: true };
  if (s[0] === '+') s = s.slice(1).trim();
  if (/^-?\d+$/.test(s)) return { v: B(s) };
  if (withGroups) {
    const m = /^(-?)(\d{1,3}(?:,\d{3})+|\d{1,3}(?: \d{3})+)$/.exec(s);
    if (m) return { v: B(m[1] + m[2].replace(/[, ]/g, '')) };
  }
  return { format: true };
}

/* ── Checking (right first, then the first mistake that fits) ─────────── */
/** a^j when it is at most `cap`, else null (j may be huge: never builds the big number) */
function powCap(a, j, cap) {
  let v = 1n;
  for (let i = 0; i < j; i++) { v *= B(a); if (v > cap) return null; }
  return v;
}
const CAP = 1000000n;

/** step 1: the exponent k with a^k = N */
export function trap1(it, j) {
  if (j === it.k) return 'right';
  if (j === it.N) return 'itself';
  if (j < 0) return 'negative';
  if (j >= 2 && it.ways.some(([b, kk]) => b !== it.a && kk === j)) return 'otherBase';
  return 'generic';
}
export function msg1(it, j) {
  const { a, N } = it, Nt = th(N);
  const t = trap1(it, j);
  if (t === 'itself') return `[[${Nt}]] הוא המספר עצמו. המעריך אומר כמה פעמים כופלים את [[${a}]] בעצמו כדי לקבל [[${Nt}]]`;
  if (t === 'negative') return `[[${a}]] בחזקה שלילית קטן מ-1, אבל [[${Nt}]] גדול מ-1.`;
  if (t === 'otherBase') {
    const b = it.ways.find(([bb, kk]) => bb !== a && kk === j)[0];
    return `נכון ש-[[${Nt} = ${Pw(b, j)}]], אבל כאן הבסיס הוא [[${a}]]. כתבו את [[${Nt}]] כחזקה של [[${a}]]`;
  }
  if (t !== 'generic') return null;
  const v = powCap(a, j, CAP);
  const ask = `כמה פעמים כופלים את [[${a}]] בעצמו כדי לקבל [[${Nt}]]?`;
  if (v === null) return `[[${Pw(a, j)}]] גדול בהרבה מ-[[${Nt}]]. ${ask}`;
  // up to 4 factors the multiplication is shown too (advisor nit): 2^4 = 2 · 2 · 2 · 2 = 16.
  // Only while the result is under 1,000: the piece never wraps, and a longer one
  // (10^4 = 10 · 10 · 10 · 10 = 10,000) runs out of the message box on a phone.
  const mult = j >= 2 && j <= 4 && v < 1000n ? ` = ${Array.from({ length: j }, () => a).join(' · ')}` : '';
  return `[[${Pw(a, j)}${mult} = ${th(v)}]], ולא [[${Nt}]]. ${ask}`;
}

/** step 2: the exponent s = n + k */
export function trap2(it, x) {
  const { n, k, N, s } = it;
  if (x === s) return 'right';
  if (x === n * k) return 'product';
  if (x === n + N) return 'addNumber';
  if (x === n || x === k) return 'oneExp';
  return 'generic';
}
export function msg2(it, x) {
  const { a, N, k } = it;
  const t = trap2(it, x);
  if (t === 'product') return 'הבסיסים זהים, ולכן מחברים את המעריכים ולא כופלים אותם.';
  if (t === 'addNumber') return `את [[${th(N)}]] כבר כתבתם כ-[[${Pw(a, k)}]]: מחברים את המעריך [[${k}]], ולא את [[${th(N)}]]`;
  if (t === 'oneExp') return 'שני הגורמים נכנסים לחשבון: מחברים את שני המעריכים.';
  if (t !== 'generic') return null;
  const [e1, e2] = order(it);
  return `בדקו שוב את החיבור: מחברים את [[${e1}]] ו-[[${e2}]]`;
}

/** step 3: the value a^s (BigInt v) */
export function trap3(it, v) {
  const { a, s } = it;
  if (v === pow(a, s)) return 'right';
  if (v === B(a * s)) return 'aTimesS';
  if (v === pow(a, s - 1)) return 'oneLess';
  if (v === pow(a, s + 1)) return 'oneMore';
  return 'generic';
}
export function msg3(it, v) {
  const { a, s } = it;
  const t = trap3(it, v);
  if (t === 'aTimesS') return `[[${Pw(a, s)}]] זה [[${a}]] כפול עצמו [[${s}]] פעמים, ולא [[${a} · ${s}]]`;
  if (t === 'oneLess') return `[[${th(v)}]] הוא [[${Pw(a, s - 1)}]]: חסר כפל אחד ב-[[${a}]]`;
  if (t === 'oneMore') return `[[${th(v)}]] הוא [[${Pw(a, s + 1)}]]: יש כפל אחד ב-[[${a}]] יותר מדי.`;
  if (t !== 'generic') return null;
  return `בדקו שוב את החישוב: [[${Pw(a, s)}]] זה [[${a}]] כפול עצמו [[${s}]] פעמים.`;
}

/** one step's check: {empty} | {format: text} | {ok} | {msg: text, trap} */
export function check(it, step, src) {
  const r = readInt(src, step === 3);
  if (r.empty) return { empty: true };
  if (r.format) return { format: step === 3 ? NOTE.value : NOTE.exp };
  if (step === 3) {
    const t = trap3(it, r.v);
    return t === 'right' ? { ok: true } : { trap: t, msg: msg3(it, r.v) };
  }
  // an exponent: a 6-character box holds at most 6 digits, so it is a safe whole Number
  const x = Number(r.v);
  if (step === 1) {
    const t = trap1(it, x);
    return t === 'right' ? { ok: true } : { trap: t, msg: msg1(it, x) };
  }
  const t = trap2(it, x);
  return t === 'right' ? { ok: true } : { trap: t, msg: msg2(it, x) };
}
