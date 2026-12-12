/* "פותחים ובודקים" (qtypes pr-2-1-d): pure logic for ./OpenClose.jsx.
   Three products of powers on a card. A tap opens a power into repeated multiplication; when every power of
   a row is open, the student closes it to one power (□^□) or taps "אי אפשר לסגור".
   A row = its factors in written order: [[base, exponent], …]. Bases 2–9, exponent 1 written bare.
   Closing rows (S2, S3): one base. Not-closing rows (D2, M3): two unrelated bases whose product is NOT one
   power b^e (b ≥ 2, e ≥ 2): 2² · 3² = 6² and 4 · 2³ = 2⁵ are never used. Every value is exact (BigInt).
   Proof of every number and text: the brief's proof script (pr-2-1-d.mjs) + the advisor's own; the tests in
   ./open-close.test.mjs re-check all of it. */

export const MAXCHIPS = 8;
const B = (x) => BigInt(x);
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
/** a power as the chapter writes it: exponent 1 not written */
export const pw = (b, e) => (e === 1 ? `${b}` : `${b}^${ex(e)}`);

/* ── prime exponents → "is this one power b^e with e ≥ 2?" ── */
function factor(v) { const f = {}; let n = v; for (let p = 2n; p * p <= n; p++) while (n % p === 0n) { f[p] = (f[p] || 0) + 1; n /= p; } if (n > 1n) f[n] = (f[n] || 0) + 1; return f; }
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const perfectPower = (v) => { const e = Object.values(factor(v)); return e.length > 0 && e.reduce(gcd) >= 2; };
// bases where one is a power of the other: never two of them in one row
export const RELATED = [[2, 4], [2, 8], [4, 8], [3, 9]];
export const related = (a, b) => RELATED.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export const value = (f) => f.reduce((v, [b, e]) => v * B(b) ** B(e), 1n);
export const chips = (f) => f.reduce((s, [, e]) => s + e, 0);
export const closes = (f) => f.every(([b]) => b === f[0][0]);
export const nOf = chips;
/** the two bases of a row in the order they first appear */
export const basesOf = (f) => [...new Set(f.map(([b]) => b))];

/* ── the rows ── */
function buildRows() {
  const rows = { S2: [], S3: [], D2: [], M3: [] };
  for (let a = 2; a <= 9; a++) {
    for (let p = 1; p <= 5; p++) for (let q = 1; q <= 5; q++) {
      if ((p === 1 && q === 1) || (p === 2 && q === 2) || p + q > MAXCHIPS) continue; // 2 + 2 = 2 · 2
      rows.S2.push([[a, p], [a, q]]);
    }
    for (let p = 1; p <= 4; p++) for (let q = 1; q <= 4; q++) for (let r = 1; r <= 4; r++) {
      const s = p + q + r;
      if (Math.max(p, q, r) < 2 || s > MAXCHIPS || p * q * r === s) continue;
      rows.S3.push([[a, p], [a, q], [a, r]]);
    }
  }
  for (let a = 2; a <= 9; a++) for (let b = 2; b <= 9; b++) {
    if (a === b || related(a, b)) continue;
    for (let p = 1; p <= 4; p++) for (let q = 1; q <= 4; q++) {
      if (Math.max(p, q) < 2 || p + q > 7) continue;
      const f = [[a, p], [b, q]];
      if (!perfectPower(value(f))) rows.D2.push(f);
    }
    for (let p = 1; p <= 3; p++) for (let q = 1; q <= 3; q++) for (let r = 1; r <= 3; r++) {
      if (Math.max(p, q, r) < 2 || p + q + r > MAXCHIPS) continue;
      for (const f of [[[a, p], [b, q], [a, r]], [[a, p], [a, r], [b, q]], [[b, q], [a, p], [a, r]]]) {
        if (!perfectPower(value(f))) rows.M3.push(f);
      }
    }
  }
  for (const k of Object.keys(rows)) {
    const seen = new Set();
    rows[k] = rows[k].filter((f) => { const s = JSON.stringify(f); if (seen.has(s)) return false; seen.add(s); return true; });
  }
  return rows;
}
export const ROWS = buildRows();

/* ── how a row is written / opened / solved ── */
export const written = (f) => f.map(([b, e]) => pw(b, e)).join(' · ');
export const opened = (f) => f.map(([b, e]) => (e === 1 ? `${b}` : `(${Array(e).fill(b).join(' · ')})`)).join(' · ');
/** the solved line of a closing row: 5^2 · 5^3 = 5^{2+3} = 5^5 */
export const closedLine = (f) => `${written(f)} = ${f[0][0]}^{${f.map(([, e]) => e).join('+')}} = ${pw(f[0][0], nOf(f))}`;
export const CANT_DONE = 'אי אפשר לסגור לחזקה אחת: הגורמים שונים.';
/** screen-reader names */
export const powAria = (b, e) => `${b} בחזקת ${e}, לחצו כדי לפתוח`;
export const groupAria = (b, e) => Array(e).fill(b).join(' כפול ');

/* the first card: Sulaiman's two examples + a bare factor */
export const FIRST = [[[5, 2], [5, 3]], [[2, 3], [3, 2]], [[7, 1], [7, 4]]];

/** cards of three rows: 1 or 2 closing rows (50/50) in random places; a closing row from S2 (70%) / S3,
    another from D2 (65%) / M3; three different first bases; no row again within the last 3 cards */
export function makeDeck(rand = Math.random) {
  const one = (xs) => xs[Math.floor(rand() * xs.length) % xs.length];
  let first = true;
  const recent = [];
  return () => {
    if (first) { first = false; recent.push(...FIRST.map((f) => JSON.stringify(f))); return FIRST; }
    for (let g = 0; g < 500; g++) {
      const k = rand() < 0.5 ? 1 : 2;
      const kinds = [...Array(k).fill('C'), ...Array(3 - k).fill('N')];
      for (let i = 2; i > 0; i--) { const j = Math.floor(rand() * (i + 1)) % (i + 1); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
      const card = kinds.map((t) => one(t === 'C' ? (rand() < 0.7 ? ROWS.S2 : ROWS.S3) : (rand() < 0.65 ? ROWS.D2 : ROWS.M3)));
      if (new Set(card.map((f) => f[0][0])).size < 3) continue;
      const keys = card.map((f) => JSON.stringify(f));
      if (keys.some((x) => recent.includes(x))) continue;
      recent.push(...keys);
      while (recent.length > 9) recent.shift();
      return card;
    }
    return FIRST; // never reached (the rules leave thousands of cards)
  };
}

/* ── texts ── */
export const LETTERS = ['א', 'ב', 'ג'];
export const TEXT = {
  title: 'פותחים ובודקים',
  intro: 'לחצו על חזקה, והיא תיפתח לכפל חוזר. כשהתרגיל פתוח, נסו לסגור אותו לחזקה אחת, או לחצו ״אי אפשר לסגור״.',
  hint: 'לחצו על כל חזקה כדי לפתוח אותה.',
  labels: LETTERS.map((l) => `תרגיל ${l}`),
  check: 'בדיקה',
  cant: 'אי אפשר לסגור',
  show: 'הצגת התשובה',
  next: 'שלושה תרגילים חדשים',
  other: 'תרגילים אחרים',
  ariaBase: 'הבסיס',
  ariaExp: 'המעריך',
  oneEmpty: 'מלאו את שתי התיבות: את הבסיס ואת המעריך.',
  notWhole: 'כתבו בכל תיבה מספר שלם אחד.',
  negBase: 'כתבו את הבסיס כמספר חיובי, כמו בתרגיל.',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);

const joinL = (xs) => (xs.length === 1 ? xs[0] : xs.length === 2 ? `${xs[0]} ו-${xs[1]}` : `${xs.slice(0, -1).join(', ')} ו-${xs[xs.length - 1]}`);
/** the closing line of a card */
export function summary(card) {
  const C = [], N = [];
  card.forEach((f, i) => (closes(f) ? C : N).push(LETTERS[i]));
  const out = [];
  if (C.length === 1) out.push(`נסגר לחזקה אחת: תרגיל ${C[0]}.`);
  else if (C.length > 1) out.push(`נסגרו לחזקה אחת: תרגילים ${joinL(C)}.`);
  else out.push('אף תרגיל לא נסגר לחזקה אחת.');
  if (N.length === 1) out.push(`לא נסגר: תרגיל ${N[0]}, כי הגורמים שונים.`);
  else if (N.length > 1) out.push(`לא נסגרו: תרגילים ${joinL(N)}, כי הגורמים שונים.`);
  if (C.length) out.push('כשכל הגורמים הם אותו מספר, סופרים כמה יש מהם, ולכן מחברים את המעריכים.');
  return out.join(' ');
}

/* ── reading the two boxes ── */
/** one box → { empty } | { bad } | { n: BigInt } (bidi marks dropped, −–— read as -, one leading +) */
export function readBox(raw) {
  let s = String(raw == null ? '' : raw).replace(/[‎‏‪-‮⁦-⁩]/g, '').replace(/[−–—]/g, '-').trim();
  if (s.startsWith('+')) s = s.slice(1).trim();
  if (!s) return { empty: true };
  if (!/^-?\d+$/.test(s)) return { bad: true };
  return { n: B(s) };
}

/** is b^e equal to v? (multiplies step by step and stops above v: never a huge number; e ≥ 1) */
export function powEquals(b, e, v) {
  if (e < 1n || b < 0n) return false;      // an exponent < 1 is a wrong try (never multiplied); bases are ≥ 0
  if (b <= 1n) return b === v;              // 0 and 1 stay 0 and 1
  let x = 1n;
  for (let i = 0n; i < e; i++) { x *= b; if (x > v) return false; }
  return x === v;
}

/** the check of a typed power b^e on row f (right FIRST, then the first case that fits).
    → { empty } | { note } (not a try) | { ok } | { kind, text, mark: { base: 'ok'|'bad', exp: 'ok'|'bad' } } */
export function check(f, baseRaw, expRaw) {
  const rb = readBox(baseRaw), re = readBox(expRaw);
  if (rb.empty && re.empty) return { empty: true };
  if (rb.empty || re.empty) return { note: TEXT.oneEmpty, oneEmpty: rb.empty ? 'base' : 'exp' };
  if (rb.bad || re.bad) return { note: TEXT.notWhole };
  if (rb.n < 0n) return { note: TEXT.negBase };
  return checkPower(f, rb.n, re.n);
}

/** b, e: BigInt (b ≥ 0) */
export function checkPower(f, b, e) {
  const v = value(f);
  const es = f.map(([, x]) => x);
  if (closes(f)) {
    const a = f[0][0], n = nOf(f);
    const A = B(a), N = B(n);
    if (b === A && e === N) return { ok: true };
    const expMark = e === N ? 'ok' : 'bad';                 // a right exponent is never painted red
    const mark = { base: b === A ? 'ok' : 'bad', exp: expMark };
    if (b !== A && powEquals(b, e, v)) {
      return { note: `נכון ש-[[${pw(String(b), Number(e))}]] שווה לכפל הזה, אבל כאן סוגרים לחזקה של [[${a}]], המספר שחוזר בכפל הפתוח.`, kind: 'sameValue' };
    }
    const w = f.length;
    if (b !== A && b === A ** B(w)) {
      return { kind: 'multBases', mark, text: `[[${b}]] מתקבל מכפל הבסיסים, [[${Array(w).fill(a).join(' · ')} = ${b}]]. בכפל הפתוח כל הגורמים הם [[${a}]], ולכן הבסיס נשאר [[${a}]].` };
    }
    if (b !== A) return { kind: 'base', mark, text: `בכפל הפתוח כל הגורמים הם [[${a}]], ולכן הבסיס הוא [[${a}]].` };
    if (es.includes(1) && e === N - 1n) return { kind: 'bare', mark, text: `[[${a}]] לבד הוא גורם אחד בכפל, ולכן גם הוא נספר.` };
    const big = es.filter((x) => x >= 2);                    // the written exponents (a bare factor shows no 1)
    const prod = big.reduce((x, y) => x * y, 1);
    if (big.length >= 2 && e === B(prod) && prod !== n) {
      return { kind: 'prod', mark, text: `[[${prod}]] הוא מכפלת המעריכים, [[${big.join(' · ')} = ${prod}]]. ספרו כמה פעמים [[${a}]] מופיע בכפל הפתוח.` };
    }
    if (big.some((x) => e === B(x))) {
      return { kind: 'one', mark, text: `[[${e}]] הוא רק המעריך של [[${pw(a, Number(e))}]]. ספרו את כל הגורמים בכפל הפתוח.` };
    }
    return { kind: 'count', mark, text: `ספרו שוב: כמה פעמים [[${a}]] מופיע בכפל הפתוח?` };
  }
  // does not close: every typed power is wrong, except that the number itself (72^1) is a true note
  const mark = { base: 'bad', exp: 'bad' };
  if (e === 1n && b === v) {
    return { note: `נכון ש-[[${b}^1]] הוא [[${b}]], אבל זה המספר עצמו, ולא חזקה של גורם שחוזר. הסתכלו על הגורמים בכפל הפתוח.`, kind: 'itself' };
  }
  const [p, q] = basesOf(f);
  const ask = 'האם מספר אחד חוזר בכל הגורמים?';
  if (b === B(p * q)) return { kind: 'multBases', mark, text: `בכפל הפתוח אין [[${b}]]: יש בו [[${p}]] וגם [[${q}]]. ${ask}` };
  if (b === B(p) || b === B(q)) {
    const other = b === B(p) ? q : p;
    return { kind: 'oneBase', mark, text: `בכפל הפתוח יש גם [[${other}]], ולא רק [[${b}]]. ${ask}` };
  }
  return { kind: 'other', mark, text: `בכפל הפתוח יש [[${p}]] וגם [[${q}]]. ${ask}` };
}

/** "אי אפשר לסגור" on row f */
export function checkCant(f) {
  if (!closes(f)) return { ok: true };
  const a = f[0][0];
  return { kind: 'canClose', text: `כל הגורמים בכפל הפתוח הם [[${a}]]: אפשר לסגור אותו לחזקה אחת של [[${a}]].` };
}
