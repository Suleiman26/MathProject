/* "כמה אפסים בסוף?" (qtypes pr-2-4-f), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "4. חזקה של מכפלה".
   Two sliders set a and b in 2ᵃ · 5ᵇ (1–9), the number shows live; make a number that meets both conditions:
   kind "lead" = ends in exactly k zeros AND starts with the digit d (d ≠ 1); kind "len" = exactly k zeros AND
   exactly D digits (D ≠ k + 1, so "a = b = k" never wins). Every 2·5 pair is one 10: the zeros = the smaller exponent.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/ten-zeros.test.mjs
   Text convention: math inside Hebrew is [[…]] (M, src/topics/new/rich.jsx). */

export const EMIN = 1;
export const EMAX = 9;
export const num = (a, b) => 2n ** BigInt(a) * 5n ** BigInt(b);
export const zerosOf = (s) => s.length - s.replace(/0+$/, '').length;
export const facts = (a, b) => { const s = num(a, b).toString(); return { s, z: zerosOf(s), lead: Number(s[0]), len: s.length }; };
const meets = (it, f) => f.z === it.k && (it.kind === 'lead' ? f.lead === it.d : f.len === it.D);

/** every pair (a, b) that meets the card */
export function solutionsOf(it) {
  const out = [];
  for (let a = EMIN; a <= EMAX; a++) for (let b = EMIN; b <= EMAX; b++) if (meets(it, facts(a, b))) out.push([a, b]);
  return out;
}

/** all cards: built from every pair, kept with 1–3 solutions, k ≤ 6 */
export const CARDS = (() => {
  const seen = new Map();
  for (let a = EMIN; a <= EMAX; a++) for (let b = EMIN; b <= EMAX; b++) {
    const f = facts(a, b);
    if (f.z > 6) continue;
    const cands = [];
    if (f.lead !== 1) cands.push({ kind: 'lead', k: f.z, d: f.lead });
    if (f.len !== f.z + 1) cands.push({ kind: 'len', k: f.z, D: f.len });
    for (const c of cands) {
      const id = cardId(c);
      if (seen.has(id)) continue;
      const n = solutionsOf(c).length;
      if (n >= 1 && n <= 3) seen.set(id, c);
    }
  }
  return [...seen.values()];
})();
export function cardId(c) { return c.kind === 'lead' ? `lead:${c.k}:${c.d}` : `len:${c.k}:${c.D}`; }
const IDEA = { kind: 'lead', k: 3, d: 8 };

const ZW = ['', 'אפס אחד', 'שני אפסים', 'שלושה אפסים', 'ארבעה אפסים', 'חמישה אפסים', 'שישה אפסים', 'שבעה אפסים', 'שמונה אפסים', 'תשעה אפסים'];
const ZB = ['', 'באפס אחד', 'בשני אפסים', 'בשלושה אפסים', 'בארבעה אפסים', 'בחמישה אפסים', 'בשישה אפסים', 'בשבעה אפסים', 'בשמונה אפסים', 'בתשעה אפסים'];
const LEN = (n) => (n === 1 ? 'ספרה אחת' : `${n} ספרות`);

export const TEXT = {
  title: 'כמה אפסים בסוף?',
  intro: 'הזיזו את המחוונים של [[2^a · 5^b]] עד שהמספר עומד בשני התנאים.',
  ask: 'קבלו מספר:',
  label: 'מצאו את המעריכים',
  aLabel: 'מעריך של 2',
  bLabel: 'מעריך של 5',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  win: 'כל הכבוד!',
  pairs: (k) => (k === 1 ? 'זוג אחד של 2 ו-5' : `${k} זוגות של 2 ו-5`),
};
/** the two condition lines */
export const conds = (it) => [
  `שמסתיים בדיוק ${ZB[it.k]}`,
  it.kind === 'lead' ? `שמתחיל בספרה ${it.d}` : `שיש בו בדיוק ${LEN(it.D)}`,
];

/** first visit: the idea's own card; then shuffled bags, never a card again within 8 */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (k) => Math.floor(rand() * k) % k;
  let first = idea ? [IDEA] : [];
  let bag = [];
  const recent = [];
  return () => {
    let c;
    if (first.length) c = first.shift();
    else {
      if (!bag.length) {
        bag = CARDS.slice();
        for (let i = bag.length - 1; i > 0; i--) { const j = pick(i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      }
      let i = bag.findIndex((x) => !recent.includes(cardId(x)));
      if (i < 0) i = 0;
      c = bag.splice(i, 1)[0];
    }
    recent.push(cardId(c)); if (recent.length > 8) recent.shift();
    return { ...c };
  };
}

const pw = (b, e) => (e === 1 ? `${b}` : `${b}^${e}`); // never a written ^1
export const expr = (a, b) => `${pw(2, a)} · ${pw(5, b)}`;

/** the sliders at (a, b); wrongBefore = counted wrong tries so far → { ok } | { trap, msg } */
export function check(it, a, b, wrongBefore = 0) {
  const f = facts(a, b);
  if (meets(it, f)) return { ok: true };
  const parts = [];
  const zBad = f.z !== it.k;
  if (zBad) parts.push(`מסתיים ${ZB[f.z]}, וצריך ${ZW[it.k]}.`);
  const second = it.kind === 'lead'
    ? (f.lead !== it.d ? `מתחיל בספרה ${f.lead}, וצריך ${it.d}.` : '')
    : (f.len !== it.D ? `יש בו ${LEN(f.len)}, וצריך ${it.D}.` : '');
  if (second) parts.push(zBad ? `בנוסף, ${it.kind === 'lead' ? 'הוא ' : ''}${second}` : second); // "הוא יש בו" was broken Hebrew
  let msg = `[[${expr(a, b)} = ${f.s}]] ${parts.join(' ')}`;
  if (wrongBefore >= 1 && zBad) msg += ` רמז: כל זוג של [[2]] ו-[[5]] נותן [[10]], ולכן מספר האפסים הוא המעריך הקטן.`;
  else if (wrongBefore >= 1) msg += ' מה שנשאר אחרי הזוגות קובע את תחילת המספר.';
  return { trap: zBad ? (second ? 'both' : 'zeros') : (it.kind === 'lead' ? 'lead' : 'len'), msg };
}

/** the closing line for the pair the student reached */
export function lesson(it, a, b) {
  const k = Math.min(a, b);
  const { s } = facts(a, b);
  const ten = k === 1 ? '(2 · 5)' : `(2 · 5)^${k}`;
  const tk = pw(10, k);
  let eq;
  if (a === b) eq = `[[${expr(a, b)} = ${ten}]], כלומר [[${tk} = ${s}]]`;
  else if (a > b) eq = `[[${expr(a, b)} = ${pw(2, a - b)} · ${ten}]], כלומר [[${2 ** (a - b)} · ${tk} = ${s}]]`;
  else eq = `[[${expr(a, b)} = ${pw(5, b - a)} · ${ten}]], כלומר [[${5 ** (b - a)} · ${tk} = ${s}]]`;
  return `${eq}. כל זוג של [[2]] ו-[[5]] נותן [[10]]. כאן יש ${TEXT.pairs(k)}, ולכן ${ZW[k]} בסוף, ומה שנשאר קובע את תחילת המספר.`;
}
