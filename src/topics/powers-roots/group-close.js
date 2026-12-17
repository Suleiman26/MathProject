/* "מקבצים וסוגרים" (qtypes pr-1-1-d): the logic of ./GroupClose.jsx (tested by group-close.test.mjs).
   A row of mixed factors (e.g. 2 · 5 · 2 · 2 · 5 · 2). The student gathers identical factors in a tray (tap to
   place), closes the tray into a power and types its exponent. The final writing must be one power per base,
   its exponent = how many times that base appears: 2⁴ · 5². */

export const BASES = [2, 3, 4, 5, 6, 7, 8, 9];
export const IDEA = [2, 5, 2, 2, 5, 2]; // Sulaiman's example opens the first visit
// one base a power of another (4 = 2², 8 = 2³, 9 = 3²) is never in the same row: it would read as "the same factor"
const NEAR = new Set(['2,4', '2,8', '4,8', '3,9']);
const near = (a, b) => NEAR.has(`${Math.min(a, b)},${Math.max(a, b)}`);

const ri = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));

/** how many times each base appears, in the order of first appearance: [[2, 4], [5, 2]] */
export function countsOf(row) {
  const m = new Map();
  for (const b of row) m.set(b, (m.get(b) || 0) + 1);
  return [...m.entries()];
}
const runs = (row) => row.reduce((n, b, i) => n + (i === 0 || row[i - 1] !== b ? 1 : 0), 0);
export const rowMath = (row) => row.join(' · ');
const sig = (row) => countsOf(row).map(([b, c]) => `${b}:${c}`).sort().join(',');

/** a fair exercise: 2–3 bases, no base a power of another, counts not all equal, no count equal to its base */
export function fair(row) {
  const c = countsOf(row);
  if (c.length < 2 || c.length > 3 || row.length > 9) return false;
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (near(c[i][0], c[j][0])) return false;
  if (c.every(([, n]) => n === c[0][1])) return false;
  if (c.some(([b, n]) => b === n || n < 2)) return false;
  return runs(row) > c.length; // never already grouped
}

function makeRow(rnd) {
  for (;;) {
    const three = rnd() < 0.3;
    const k = three ? 3 : 2;
    const bases = [];
    while (bases.length < k) {
      const b = BASES[ri(rnd, 0, BASES.length - 1)];
      if (!bases.includes(b) && !bases.some((x) => near(x, b))) bases.push(b);
    }
    const cnt = bases.map(() => (three ? ri(rnd, 2, 3) : ri(rnd, 2, 5)));
    const flat = [];
    bases.forEach((b, i) => { for (let j = 0; j < cnt[i]; j++) flat.push(b); });
    // shuffle a few times and keep the most mixed order
    let best = null;
    for (let t = 0; t < 30; t++) {
      const r = flat.slice();
      for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
      if (!best || runs(r) > runs(best)) best = r;
    }
    if (fair(best)) return best;
  }
}

/** a deck: the idea first (first visit), then random fair rows, never the same exercise twice in a row */
export function makeDeck(rnd = Math.random, { idea = false } = {}) {
  let first = idea, last = null;
  return () => {
    let row;
    if (first) { first = false; row = IDEA.slice(); }
    else { do row = makeRow(rnd); while (sig(row) === last); }
    last = sig(row);
    return { row, counts: countsOf(row) };
  };
}

const listBases = (bs) => (bs.length === 2 ? `גם ${bs[0]} וגם ${bs[1]}` : `${bs.slice(0, -1).map((b) => `גם ${b}`).join(', ')} וגם ${bs[bs.length - 1]}`);

/** closing the tray: { ok } | { warn } when it mixes bases (a note, not counted) */
export function closeTray(tray) {
  const bs = [...new Set(tray)];
  if (bs.length > 1) return { warn: `בקבוצה יש ${listBases(bs)}. חזקה סוגרת רק גורמים זהים: החזירו לשורה את מה שלא שייך.` };
  return { ok: tray.length > 0 };
}

/** The final writing. left = factors not closed (row + tray); powers = [{ b, n (tiles), v (typed) }].
    → { empty } (all exponents empty: the page nudges) | { warn } (not counted) | { err, bad (index or -1) } | { ok } */
export function check(it, left, powers) {
  if (left > 0) return { warn: 'נשארו גורמים שעוד לא נסגרו לחזקה. סגרו גם אותם.' };
  const vals = powers.map((p) => String(p.v || '').trim());
  if (vals.every((v) => !v)) return { empty: true };
  if (vals.some((v) => !v)) return { warn: 'כתבו מעריך בכל חזקה.' };
  const seen = new Map();
  for (const p of powers) seen.set(p.b, (seen.get(p.b) || 0) + 1);
  for (const [b, k] of seen) {
    if (k > 1) return { err: `הגורם ${b} נסגר ליותר מחזקה אחת. את כל ה-${b} סוגרים לחזקה אחת: פתחו את החזקות של ${b} וקבצו אותן יחד.`, bad: -1 };
  }
  for (let i = 0; i < powers.length; i++) {
    const { b, n } = powers[i];
    const v = vals[i];
    if (!/^\d+$/.test(v)) return { err: `במעריך כותבים מספר שלם: כמה פעמים ${b} מופיע בקבוצה.`, bad: i };
    const x = Number(v);
    if (x === n) continue;
    if (x === b) return { err: `בחזקה של ${b} כתבתם במעריך ${b}, את הגורם עצמו. המעריך סופר כמה פעמים ${b} מופיע בקבוצה.`, bad: i };
    return { err: `בחזקה של ${b} כתבתם במעריך ${x}, אבל בקבוצה יש ${n > x ? 'יותר' : 'פחות'} גורמים של ${b}. ספרו שוב.`, bad: i };
  }
  return { ok: true };
}

/** the solved writing, powers in the given order of bases */
export const closedMath = (counts) => counts.map(([b, c]) => `${b}^${c}`).join(' · ');

/** the closing line */
export function lesson(counts) {
  const parts = counts.map(([b, c], i) => `${i === counts.length - 1 && i > 0 ? 'ו-' : ''}[[${b}^${c}]] כי ${b} מופיע ${c} פעמים`);
  return `המעריך סופר כמה פעמים מופיע כל גורם: ${parts.join(', ')}. כל בסיס נסגר לחזקה משלו.`;
}

export const TEXT = {
  title: 'מקבצים וסוגרים',
  intro: 'בשורה יש גורמים מעורבבים. לחצו על גורמים זהים כדי לקבץ אותם, סגרו כל קבוצה לחזקה וכתבו את המעריך.',
  goal: 'סגרו לחזקות:',
  label: 'סוגרים כל קבוצה לחזקה',
  row: 'השורה',
  tray: 'הקבוצה',
  trayEmpty: 'לחצו על גורם בשורה כדי להעביר אותו לכאן',
  close: 'סגירה לחזקה',
  out: 'הכתיבה הסופית',
  outEmpty: 'עוד לא נסגרה אף חזקה',
  openAria: (b) => `פתיחת החזקה של ${b}`,
  expAria: (b) => `המעריך של ${b}`,
  tileAria: (b) => `גורם ${b}`,
  check: 'בדיקה',
  show: 'הצגת התשובה',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
