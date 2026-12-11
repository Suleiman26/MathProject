/* "ניחוש בטבלה" (qtypes sy-1-1-a): a two-number puzzle with two conditions, solved with a table.
   Step 1: the student fills a table of pairs that meet condition 1 (one box per row).
   Step 2: the student picks the ONE row that also meets condition 2.
   So the child sees what a solution of a system is: one pair that satisfies both conditions together.
   Pure logic (no React), tested by ./guess-table.test.mjs. Screen: ./GuessTable.jsx.

   Families (all numbers positive whole numbers; 5 consecutive rows, the solution at a random row):
     f1 sum + difference   rows: the big number x, going down; typed: the small one (S − x); then x − y = D
     f2 sum + "k times"    same rows as f1; then x = k·y
     f3 difference + sum   rows: the small number y, going up; typed: the big one (y + D); then x + y = S
     f4 sum + product      same rows as f1; then x·y = P
     f5 parking            rows: cars c, going up; typed: motorbikes (T − c); then 4c + 2m = W
   f1/f2/f4 rows keep x > y strictly: then condition 2 changes in one direction along the rows, so
   exactly one row fits. The row of the solution is drawn FIRST (each of the 5 rows equally often),
   then numbers that allow it (advisor 2026-12-11: otherwise the answer sat in the last row 40–50%). */

export const GIRLS = ['נועה', 'מאיה', 'תמר', 'שירה', 'יעל'];
export const BOYS = ['איתי', 'יואב', 'עידו', 'נדב', 'רועי'];
export const FAMILIES = ['f1', 'f2', 'f3', 'f4', 'f5'];
export const ROWS = 5;
export const NUM_MSG = 'כתבו כאן מספר, למשל 25';

const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pickOf = (r, arr) => arr[Math.floor(r() * arr.length)];
const range = (from, step) => Array.from({ length: ROWS }, (_, i) => from + i * step);

/* ── Numbers ─────────────────────────────────────────────────────────────── */
/** The numbers of one family's puzzle, with the solution in row p (0 = top row). */
export function numbers(fam, r, p) {
  if (fam === 'f1') {
    let y0, D;
    do { y0 = int(r, 2, 12); D = int(r, 1, 12); } while (!(y0 >= p + 1 && D >= 9 - 2 * p && 2 * y0 + D >= 10));
    const x0 = y0 + D, S = x0 + y0;
    return { S, D, x0, y0, given: range(x0 + p, -1) };
  }
  if (fam === 'f2') {
    let k, y0, S;
    do { k = pickOf(r, [2, 3, 4, 5]); y0 = int(r, 2, 9); S = (k + 1) * y0; } while (!(S <= 40 && S >= 10 && y0 >= p + 1 && (k - 1) * y0 >= 9 - 2 * p));
    const x0 = k * y0;
    return { S, k, x0, y0, given: range(x0 + p, -1) };
  }
  if (fam === 'f3') {
    const D = int(r, 2, 9);
    let y0;
    do { y0 = int(r, 3, 12); } while (y0 < p + 1);
    const x0 = y0 + D;
    return { D, S: x0 + y0, x0, y0, given: range(y0 - p, 1) };
  }
  if (fam === 'f4') {
    let y0, x0;
    do { y0 = int(r, 2, 9); x0 = int(r, y0 + 1, 14); } while (!(x0 + y0 >= 10 && y0 >= p + 1 && x0 - y0 >= 9 - 2 * p));
    return { S: x0 + y0, P: x0 * y0, x0, y0, given: range(x0 + p, -1) };
  }
  // f5: T vehicles, c0 cars; the rows c0 − p … c0 − p + 4 stay inside 1 … T − 1
  const T = int(r, 8, 15);
  const c0 = int(r, Math.max(2, p + 1), Math.min(T - 2, T - 5 + p));
  return { T, W: 4 * c0 + 2 * (T - c0), x0: c0, y0: T - c0, given: range(c0 - p, 1) };
}

/** The value the student types in the row of `g` (condition 1). */
export function rightOf(q, g) {
  if (q.fam === 'f3') return g + q.D;
  if (q.fam === 'f5') return q.T - g;
  return q.S - g;
}

/* ── Texts ───────────────────────────────────────────────────────────────── */
function puzzleText(q) {
  if (q.fam === 'f5') {
    return `בחניון עומדים ${q.T} כלי רכב: מכוניות ואופנועים. למכונית יש 4 גלגלים ולאופנוע יש 2 גלגלים. לכל כלי הרכב יחד יש ${q.W} גלגלים. כמה מכוניות וכמה אופנועים יש בחניון?`;
  }
  const verb = q.girl ? 'חשבה' : 'חשב', pron = q.girl ? 'היא' : 'הוא';
  const body = {
    f1: `הסכום שלהם הוא ${q.S}, וההפרש ביניהם הוא ${q.D}.`,
    f2: `הסכום שלהם הוא ${q.S}, ומספר אחד גדול פי ${q.k} מהמספר השני.`,
    f3: `ההפרש ביניהם הוא ${q.D}, והסכום שלהם הוא ${q.S}.`,
    f4: `הסכום שלהם הוא ${q.S}, והמכפלה שלהם היא ${q.P}.`,
  }[q.fam];
  return `${q.name} ${verb} על שני מספרים שלמים וחיוביים. ${body} על אילו מספרים ${pron} ${verb}?`;
}
/** condition 1 as the step 1 line says it (also the end of the "fits condition 2" message) */
function cond1(q) {
  if (q.fam === 'f3') return `זוגות שההפרש ביניהם ${q.D}`;
  return `זוגות שהסכום שלהם ${q.S}`;
}
function step1Text(q) {
  if (q.fam === 'f5') return `מלאו בטבלה כך שבכל שורה יהיו ${q.T} כלי רכב.`;
  return `מלאו בטבלה ${cond1(q)}.`;
}
function step2Text(q) {
  if (q.fam === 'f5') return `בחרו בטבלה את השורה שמתאימה גם לתנאי השני: לכל כלי הרכב יחד יש ${q.W} גלגלים.`;
  const c2 = { f1: `ההפרש ביניהם ${q.D}`, f2: `מספר אחד גדול פי ${q.k} מהשני`, f3: `הסכום שלהם ${q.S}`, f4: `המכפלה שלהם ${q.P}` }[q.fam];
  return `בחרו בטבלה את הזוג שמקיים גם את התנאי השני: ${c2}.`;
}
function heads(fam) {
  if (fam === 'f3') return ['המספר הקטן', 'המספר הגדול'];
  if (fam === 'f5') return ['מכוניות', 'אופנועים'];
  return ['המספר הגדול', 'המספר הקטן'];
}
/** The two equations of the system, in the order of the puzzle text (x = the big number / the cars). */
export function equations(q) {
  return {
    f1: [`x + y = ${q.S}`, `x - y = ${q.D}`],
    f2: [`x + y = ${q.S}`, `x = ${q.k}y`],
    f3: [`x - y = ${q.D}`, `x + y = ${q.S}`],
    f4: [`x + y = ${q.S}`, `x * y = ${q.P}`],
    f5: [`x + y = ${q.T}`, `4x + 2y = ${q.W}`],
  }[q.fam];
}
/** The lines under the solved puzzle. lead = false: without "כל הכבוד!" (the answer was shown). */
export function endLines(q, lead = true) {
  const head = q.fam === 'f5'
    ? `${q.x0} מכוניות ו-${q.y0} אופנועים מתאימים לשני התנאים.`
    : `${q.x0} ו-${q.y0} מקיימים את שני התנאים.`;
  const names = q.fam === 'f5'
    ? 'נסמן: [[x]] = מספר המכוניות, [[y]] = מספר האופנועים.'
    : 'נסמן: [[x]] = המספר הגדול, [[y]] = המספר הקטן.';
  const [e1, e2] = equations(q);
  return [
    (lead ? 'כל הכבוד! ' : '') + head,
    names,
    `מערכת המשוואות: [[${e1}]] וגם [[${e2}]]. הזוג [[x = ${q.x0}]], [[y = ${q.y0}]] מקיים את שתיהן, ולכן הוא הפתרון של המערכת.`,
  ];
}

/* ── One puzzle ──────────────────────────────────────────────────────────── */
/**
 * makePuzzle(fam, r, { name, girl, p }) → {
 *   fam, name, girl, S, D, k, P, T, W, x0, y0,
 *   given: [5 numbers in row order], right: [the typed value of each row], sol: the solution's row,
 *   text, step1, step2, heads: [given column, typed column], key }
 */
export function makePuzzle(fam, r = Math.random, opts = {}) {
  const p = opts.p != null ? opts.p : int(r, 0, ROWS - 1);
  const q = { fam, name: fam === 'f5' ? null : opts.name || null, girl: fam === 'f5' ? null : !!opts.girl, ...numbers(fam, r, p) };
  q.right = q.given.map((g) => rightOf(q, g));
  q.sol = q.given.findIndex((g) => g === (fam === 'f3' ? q.y0 : q.x0));
  q.text = puzzleText(q);
  q.step1 = step1Text(q);
  q.step2 = step2Text(q);
  q.heads = heads(fam);
  q.key = `${fam}:${q.S || q.T}:${q.D || q.k || q.P || q.W}:${q.given[0]}`;
  return q;
}

/** The deck: f1 and f5 first, then f3, f2, f4, then shuffled rounds. Never the same family (so never
 *  the same puzzle) twice in a row; never the same name twice in a row (f5 has no name). */
export function makeDeck(r = Math.random) {
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let queue = ['f1', 'f5', 'f3', 'f2', 'f4'], lastFam = null, lastName = null;
  const NAMES = [...GIRLS.map((n) => [n, true]), ...BOYS.map((n) => [n, false])];
  return function next() {
    if (!queue.length) {
      queue = shuffle([...FAMILIES]);
      if (queue[0] === lastFam) { const [a] = queue.splice(0, 1); queue.splice(1, 0, a); }
    }
    const fam = queue.shift();
    lastFam = fam;
    let name = null, girl = null;
    if (fam !== 'f5') {
      [name, girl] = pickOf(r, NAMES.filter(([n]) => n !== lastName));
      lastName = name;
    }
    return makePuzzle(fam, r, { name, girl });
  };
}

/* ── Checking ────────────────────────────────────────────────────────────── */
/** A typed number: trims spaces and direction marks, real minus signs, "1,000". Not a number → null. */
export function readNum(s) {
  let t = String(s == null ? '' : s)
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, '');
  t = /^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

/** The message for a wrong value v in row i (first wrong row only). Never a trap on the right value. */
export function rowMessage(q, i, v) {
  const g = q.given[i];
  if (v === q.right[i]) return null;
  const whole = (x) => Number.isInteger(x) && x >= 1;
  // added instead of subtracting
  if (q.fam === 'f5' && v === q.T + g) return `מחפשים מספר שיחד עם ${g} נותן ${q.T} כלי רכב. כאן צריך לחסר.`;
  if (q.fam !== 'f3' && q.fam !== 'f5' && v === q.S + g) return `מחפשים מספר שיחד עם ${g} נותן ${q.S}. כאן צריך לחסר.`;
  // f3: subtracted the difference instead of adding it
  if (q.fam === 'f3' && whole(g - q.D) && v === g - q.D) return `המספר הגדול הוא המספר הקטן ועוד ${q.D}.`;
  // typed the value that fits condition 2 in this row
  const c2 = { f1: g - q.D, f2: g / q.k, f3: q.S - g, f4: q.P / g }[q.fam];
  if (c2 !== undefined && whole(c2) && v === c2) return `זה מתאים לתנאי השני. בשלב הזה ממלאים רק ${cond1(q)}.`;
  return 'בשורות האדומות התנאי הראשון לא מתקיים. בדקו שוב.';
}

/**
 * Step 1: all the rows at once. vals = what is in each box (a locked right row holds its value).
 * → { empty: [rows] }                       a box is empty: no message (the page points at it)
 * → { format: true, at, msg }               a box is not a number
 * → { ok: true, rows }                      every row is right
 * → { ok: false, rows, at, msg }            rows[i] = right or not; msg is about the first wrong row (at)
 */
export function checkRows(q, vals) {
  const empty = vals.map((v, i) => (String(v == null ? '' : v).trim() ? -1 : i)).filter((i) => i >= 0);
  if (empty.length) return { empty };
  const nums = vals.map(readNum);
  const bad = nums.findIndex((v) => v === null);
  if (bad >= 0) return { format: true, at: bad, msg: NUM_MSG };
  const rows = nums.map((v, i) => v === q.right[i]);
  const at = rows.indexOf(false);
  if (at < 0) return { ok: true, rows };
  return { ok: false, rows, at, msg: rowMessage(q, at, nums[at]) };
}

/** What condition 2 gives in row i (with its right typed value): { comp: math text, w, target }. */
export function rowCalc(q, i) {
  const g = q.given[i], t = q.right[i];
  switch (q.fam) {
    case 'f1': return { comp: `${g} - ${t} = ${g - t}`, w: g - t, target: q.D };
    case 'f2': return { comp: `${q.k} * ${t} = ${q.k * t}`, w: q.k * t, target: g };
    case 'f3': return { comp: `${g} + ${t} = ${g + t}`, w: g + t, target: q.S };
    case 'f4': return { comp: `${g} * ${t} = ${g * t}`, w: g * t, target: q.P };
    default: return { comp: `4 * ${g} + 2 * ${t} = ${4 * g + 2 * t}`, w: 4 * g + 2 * t, target: q.W };
  }
}

// one vehicle reads "מכונית אחת" / "ואופנוע אחד" (advisor)
export const cars = (n) => (n === 1 ? 'מכונית אחת' : `${n} מכוניות`);
export const bikes = (n) => (n === 1 ? 'ואופנוע אחד' : `ו-${n} אופנועים`);

/** Step 2: the student picked row i. → { ok, comp, msg } (msg only when wrong) */
export function checkPick(q, i) {
  const { comp, w, target } = rowCalc(q, i);
  const ok = w === target;
  if (ok) return { ok, comp };
  const g = q.given[i], t = q.right[i];
  const msg = q.fam === 'f5'
    ? `עם ${cars(g)} ${bikes(t)} יש [[${comp}]] גלגלים, ולא ${q.W}. נסו שורה אחרת.`
    : `בזוג ${g} ו-${t}: [[${comp}]], ולא ${target}. נסו זוג אחר.`;
  return { ok, comp, msg };
}
