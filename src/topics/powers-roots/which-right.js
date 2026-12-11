/* "איזו תשובה נכונה?" (qtypes pr-2-1-a), tab "תרגול נוסף" of chapter "2. חוקי חזקות" (unit "1. כפל חזקות").
   One multiplication of powers with the same base and four answers: the right one and the three
   classic mistakes (multiplying the exponents, multiplying the bases, both).
   Pure logic, no React. Tests: node --test src/topics/powers-roots/which-right.test.mjs

   Text convention: math inside Hebrew is [[…]] (drawn by Rich, src/topics/new/rich.jsx):
   "^n" is a raised exponent ("^{12}", "^{3+4}" when it is longer than one digit), "·" a dot,
   "?" an empty slot. No minus anywhere. Every number below is proved exact (BigInt) by the test. */

/* ── The items ─────────────────────────────────────────────────────────── */
// A: a^p · a^q, a 2–10, p, q 2–9, without the pairs where two answers have the same value:
//    (2,2): right = E1 and E2 = E3; (4,4), (3,6), (6,3): E1 = E2 (2¹⁶ = 4⁸, 2¹⁸ = 4⁹).
// B: one bare factor (a = a¹): a · a^m or a^m · a, a 2–10, m 2–9. Never both bare (E3 would be right).
export const BASES = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const EXCL_A = new Set(['2,2', '4,4', '3,6', '6,3']);

function buildItems() {
  const A = [], B = [];
  for (const a of BASES) for (let p = 2; p <= 9; p++) for (let q = 2; q <= 9; q++) {
    if (EXCL_A.has(`${p},${q}`)) continue;
    A.push({ id: `A${a},${p},${q}`, fam: 'A', a, p, q });
  }
  for (const a of BASES) for (let m = 2; m <= 9; m++) {
    B.push({ id: `B${a},1,${m}`, fam: 'B', a, p: 1, q: m, bareLeft: true });
    B.push({ id: `B${a},${m},1`, fam: 'B', a, p: m, q: 1, bareLeft: false });
  }
  return { A, B };
}
export const ITEMS = buildItems();

/* ── Writing ───────────────────────────────────────────────────────────── */
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));   // exponent in [[…]]
/** a power as written: a bare factor has no exponent */
export const pw = (b, e) => (e === 1 ? `${b}` : `${b}^${ex(e)}`);
const say = (b, e) => (e === 1 ? `${b}` : `${b} בחזקת ${e}`);       // for screen readers

/** the exercise, for M: "2^3 · 2^4 = ?" */
export const question = (it) => `${pw(it.a, it.p)} · ${pw(it.a, it.q)} = ?`;
export const questionAria = (it) => `${say(it.a, it.p)} כפול ${say(it.a, it.q)}`;

/** The four answers, right first: right a^(p+q); E1 a^(p·q); E2 (a·a)^(p+q); E3 (a·a)^(p·q).
    For a bare factor the "multiplied exponents" are 1·m = m. */
export function options(it) {
  const { a, p, q } = it, s = p + q, t = p * q, a2 = a * a;
  return [['right', a, s], ['E1', a, t], ['E2', a2, s], ['E3', a2, t]].map(([kind, b, e]) => ({
    kind, b, e, s: `${b}^${ex(e)}`, aria: `${b} בחזקת ${e}`,
  }));
}

/* ── Texts ─────────────────────────────────────────────────────────────── */
export const TEXT = {
  title: 'איזו תשובה נכונה?',
  intro: 'לכל תרגיל ארבע תשובות, ורק אחת מהן נכונה.',
  label: 'בחרו את התשובה הנכונה',   // fixed: it is the step name in the answer stats
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);

/** the solved line: [[2^3 · 2^4 = 2^{3+4} = 2^7]]; a bare factor is first written with its 1 */
export function solvedLine(it) {
  const { a, p, q } = it, s = p + q;
  const first = `${pw(a, p)} · ${pw(a, q)}`;
  const ones = it.fam === 'B' ? ` = ${a}^${ex(p)} · ${a}^${ex(q)}` : '';
  return `[[${first}${ones} = ${a}^{${p}+${q}} = ${pw(a, s)}]]`;
}

/** the closing line (banner / end card) */
export function lesson(it) {
  const { a, p, q } = it;
  if (it.fam === 'A') return `הבסיס נשאר [[${a}]], ומחברים את המעריכים: [[${p} + ${q} = ${p + q}]].`;
  return `[[${a}]] לבד הוא [[${a}^1]], ולכן מחברים [[${p} + ${q} = ${p + q}]].`;
}

/** what a wrong answer says (each mistake its own text, with this item's numbers); null for the right one */
export function trapText(it, kind) {
  const { a, p, q, fam } = it, s = p + q, t = p * q, a2 = a * a;
  const m = Math.max(p, q); // the written exponent of a bare-factor item
  if (kind === 'E2') return `[[${pw(a2, s)}]] מתקבל מכפל הבסיסים, [[${a} · ${a} = ${a2}]]. בכפל חזקות הבסיס נשאר [[${a}]], ומחברים רק את המעריכים.`;
  if (fam === 'A' && kind === 'E1') return `[[${pw(a, t)}]] מתקבל מכפל המעריכים, [[${p} · ${q} = ${t}]]. בכפל חזקות עם אותו בסיס מחברים את המעריכים.`;
  if (fam === 'A' && kind === 'E3') return `ב-[[${pw(a2, t)}]] גם הבסיסים נכפלו ([[${a} · ${a} = ${a2}]]) וגם המעריכים ([[${p} · ${q} = ${t}]]). הבסיס נשאר [[${a}]], ומחברים את המעריכים.`;
  if (fam === 'B' && kind === 'E1') return `[[${pw(a, m)}]] הוא רק אחד הגורמים. [[${a}]] לבד הוא [[${a}^1]], ולכן מחברים גם את המעריך [[1]].`;
  if (fam === 'B' && kind === 'E3') return `ב-[[${pw(a2, m)}]] הבסיס השתנה ל-[[${a2}]], והמעריך [[1]] של [[${a}]] לא נספר. הבסיס נשאר [[${a}]], ומחברים את המעריכים.`;
  return null;
}

/* ── The deck ──────────────────────────────────────────────────────────── */
// Shuffled bags of 5 (A×3, B×2); the base is never the same as the item before; no item twice within 10.
// The four answers are shuffled uniformly (Fisher–Yates).
export const BAG = ['A', 'A', 'A', 'B', 'B'];

export function makeDeck(rand = Math.random) {
  const pick = (n) => Math.floor(rand() * n) % n;
  let bag = [], lastBase = null, n = 0;
  const recent = [];
  return () => {
    if (!bag.length) {
      bag = BAG.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    const fam = bag.shift();
    const pool = ITEMS[fam].filter((x) => x.a !== lastBase && !recent.includes(x.id));
    const it = pool[pick(pool.length)];
    recent.push(it.id); if (recent.length > 9) recent.shift();
    lastBase = it.a;
    const opts = options(it);
    for (let i = opts.length - 1; i > 0; i--) { const j = pick(i + 1); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    n += 1;
    return { key: n, it, opts };
  };
}
