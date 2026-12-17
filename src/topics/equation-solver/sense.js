/* "התשובה הגיונית?" in tab "תרגול נוסף" of chapter "5. שאלות מילוליות" (qtypes es-5-1-b).
   A short story, what x stands for, and the number that came out of the equation. The student says whether that
   number can be the answer; if not, why: it must be whole / it cannot be negative / it is more than the story has.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/sense.test.mjs
   Brief: design/qtypes-build/_night-build/brief-es-5-1-b.md

   Every case breaks at most ONE rule, so the reason is never two at once. The weights balance every "looks like"
   shortcut (a negative, a fraction, a whole number, a story with a total) near chance: only the story + the number
   together tell the answer. Text convention as in the chapter engine: math inside Hebrew text is [[…]]. */

export const ASK = 'לפניכם סיפור והמספר שיצא מהמשוואה שלו. האם המספר יכול להיות התשובה לסיפור?';
export const TAG = 'התשובה הגיונית?';
export const LABELS = { 1: 'מתאים לסיפור?', 2: 'למה לא מתאים?' };
export const VERDICT = [['fit', 'מתאים'], ['no', 'לא מתאים']];
export const REASONS = [
  ['whole', 'צריך לצאת מספר שלם'],
  ['neg', 'לא יכול לצאת מספר שלילי'],
  ['big', 'יותר ממה שיש בסיפור'],
];

/* ── the contexts ──
   kind: count (whole, ≥ 0) · measure (≥ 0, fractions fine) · age (whole, ≥ 0) · signed (anything) ·
   floor (whole, negative fine). total(R) → the story's total (or null), set(T) → the setting sentence,
   q = what x stands for, unit after a value (or ''), and the sentences that explain each verdict. */
const C = [
  { id: 'class', kind: 'count', total: [24, 36], set: (T) => `בכיתה יש [[${T}]] תלמידים, בנים ובנות.`, q: 'מספר הבנים בכיתה',
    whole: 'מספר הבנים הוא מספר שלם: אין חצי ילד.', neg: 'מספר הבנים לא יכול להיות שלילי.',
    big: (T) => `בכיתה יש רק [[${T}]] תלמידים, ולכן אין בה יותר מ-[[${T}]] בנים.`, ok: 'מספר הבנים' },
  { id: 'bus', kind: 'count', total: [30, 50], set: (T) => `באוטובוס יש [[${T}]] נוסעים, מבוגרים וילדים.`, q: 'מספר הילדים באוטובוס',
    whole: 'מספר הילדים הוא מספר שלם: אין חצי ילד.', neg: 'מספר הילדים לא יכול להיות שלילי.',
    big: (T) => `באוטובוס יש רק [[${T}]] נוסעים, ולכן אין בו יותר מ-[[${T}]] ילדים.`, ok: 'מספר הילדים' },
  { id: 'balls', kind: 'count', total: [20, 40], set: (T) => `בקופסה יש [[${T}]] כדורים, אדומים וכחולים.`, q: 'מספר הכדורים הכחולים',
    whole: 'מספר הכדורים הוא מספר שלם: אין חצי כדור.', neg: 'מספר הכדורים לא יכול להיות שלילי.',
    big: (T) => `בקופסה יש רק [[${T}]] כדורים, ולכן אין בה יותר מ-[[${T}]] כדורים כחולים.`, ok: 'מספר הכדורים' },
  { id: 'books', kind: 'count', total: [15, 30], set: (T) => `על המדף יש [[${T}]] ספרים, חלקם באנגלית.`, q: 'מספר הספרים באנגלית',
    whole: 'מספר הספרים הוא מספר שלם: אין חצי ספר.', neg: 'מספר הספרים לא יכול להיות שלילי.',
    big: (T) => `על המדף יש רק [[${T}]] ספרים, ולכן אין בו יותר מ-[[${T}]] ספרים באנגלית.`, ok: 'מספר הספרים' },
  { id: 'shirts', kind: 'count', total: null, range: [5, 60], set: () => 'בחנות בגדים מכרו היום חולצות.', q: 'מספר החולצות שנמכרו היום',
    whole: 'מספר החולצות הוא מספר שלם: לא מוכרים חצי חולצה.', neg: 'מספר החולצות לא יכול להיות שלילי.', ok: 'מספר החולצות' },
  { id: 'coaches', kind: 'count', total: null, range: [2, 8], set: () => 'לטיול השנתי הזמינו אוטובוסים.', q: 'מספר האוטובוסים שהזמינו',
    whole: 'מספר האוטובוסים הוא מספר שלם: אין חצי אוטובוס.', neg: 'מספר האוטובוסים לא יכול להיות שלילי.', ok: 'מספר האוטובוסים' },

  { id: 'rope', kind: 'measure', total: [8, 20], step: 0.25, set: (T) => `חבל באורך [[${T}]] מטר נחתך לשני חלקים.`, q: 'אורך החלק הראשון, במטרים',
    neg: 'אורך לא יכול להיות שלילי.', big: (T) => `כל החבל באורך [[${T}]] מטר, ולכן חלק ממנו לא יכול להיות ארוך יותר.`,
    frac: 'אורך יכול להיות גם מספר לא שלם.', ok: 'אורך החלק' },
  { id: 'price', kind: 'measure', total: [20, 40], step: 0.5, set: (T) => `על מחברת ועט שילמו יחד [[${T}]] ₪.`, q: 'המחיר של המחברת, בשקלים',
    neg: 'מחיר לא יכול להיות שלילי.', big: (T) => `על שניהם יחד שילמו [[${T}]] ₪, ולכן המחברת לבדה לא יכולה לעלות יותר.`,
    frac: 'מחיר יכול להיות גם מספר לא שלם, למשל חצי שקל.', ok: 'מחיר המחברת' },
  { id: 'fruit', kind: 'measure', total: [4, 10], step: 0.25, set: (T) => `בשקית יש [[${T}]] ק״ג של תפוחים ואגסים.`, q: 'המשקל של התפוחים, בק״ג',
    neg: 'משקל לא יכול להיות שלילי.', big: (T) => `בכל השקית יש [[${T}]] ק״ג, ולכן התפוחים לבדם לא יכולים לשקול יותר.`,
    frac: 'משקל יכול להיות גם מספר לא שלם.', ok: 'משקל התפוחים' },
  { id: 'train', kind: 'measure', total: null, step: 0.5, range: [1, 5], set: () => 'נסיעה ברכבת מחיפה לבאר שבע.', q: 'משך הנסיעה, בשעות',
    neg: 'זמן נסיעה לא יכול להיות שלילי.', frac: 'זמן יכול להיות גם מספר לא שלם, למשל שעה וחצי.', ok: 'משך הנסיעה' },
  { id: 'square', kind: 'measure', total: null, step: 0.5, range: [2, 15], set: () => 'שרטטו ריבוע במחברת.', q: 'אורך הצלע של הריבוע, בס״מ',
    neg: 'אורך לא יכול להיות שלילי.', frac: 'אורך יכול להיות גם מספר לא שלם.', ok: 'אורך הצלע' },

  { id: 'brother', kind: 'age', total: null, range: [3, 15], set: () => 'יוסי מבוגר מאחיו הצעיר ב-[[5]] שנים.', q: 'הגיל של האח הצעיר',
    neg: 'גיל לא יכול להיות שלילי.', ok: 'גיל האח' },

  { id: 'hermon', kind: 'signed', total: null, set: () => 'בחורף מדדו בלילה את הטמפרטורה על החרמון.', q: 'הטמפרטורה שמדדו, במעלות',
    negOk: 'טמפרטורה יכולה להיות מתחת לאפס.', fracOk: 'טמפרטורה יכולה להיות גם מספר לא שלם.' },
  { id: 'number', kind: 'signed', total: null, set: () => 'דנה חשבה על מספר.', q: 'המספר שדנה חשבה עליו',
    negOk: 'אפשר לחשוב על כל מספר, גם על מספר שלילי.', fracOk: 'אפשר לחשוב על כל מספר, גם על מספר לא שלם.' },

  { id: 'lift', kind: 'floor', total: null, set: () => 'בבניין יש קומות מעל הקרקע וקומות חניה מתחת לקרקע.', q: 'מספר הקומה שבה עצרה המעלית',
    whole: 'מספר קומה הוא מספר שלם: אין קומה וחצי.', negOk: 'קומה שמתחת לקרקע היא קומה שלילית: קומה [[-1]], קומה [[-2]].' },
];
export const CONTEXTS = C;

/* case = [weight, look, fits, reason, kinds] ; look: frac | neg | whole ; reason: null | whole | neg | big */
export const CASES = [
  [6, 'frac', true, null, ['measure']],
  [2, 'frac', true, null, ['signed']],
  [4, 'frac', false, 'whole', ['count']],
  [4, 'frac', false, 'whole', ['floor']],
  [4, 'neg', true, null, ['signed']],
  [4, 'neg', true, null, ['floor']],
  [2, 'neg', false, 'neg', ['count']],
  [3, 'neg', false, 'neg', ['measure']],
  [3, 'neg', false, 'neg', ['age']],
  [8, 'whole', true, null, ['count:total']],
  [2, 'whole', true, null, ['measure']],
  [2, 'whole', true, null, ['age']],
  [5, 'whole', false, 'big', ['count:total']],
  [5, 'whole', false, 'big', ['measure:total']],
];

const int = (R, a, b) => a + Math.floor(R() * (b - a + 1));
const pick = (R, arr) => arr[Math.floor(R() * arr.length)];
const fmt = (v) => String(Math.round(v * 100) / 100);

function contextsFor(spec) {
  const [kind, need] = spec.split(':');
  return C.filter((c) => c.kind === kind && (need !== 'total' || c.total));
}

/** one value for a context and a case (null = draw again) */
function valueOf(R, c, look, fits, reason, T) {
  if (look === 'neg') {
    if (c.kind === 'floor') return -int(R, 1, 4);
    if (c.kind === 'signed') return c.id === 'hermon' ? -int(R, 1, 9) : -int(R, 2, 30);
    return -int(R, 2, 15);
  }
  if (look === 'frac') {
    if (c.kind === 'floor') return int(R, 1, 6) + 0.5;
    if (c.kind === 'signed') return int(R, 1, c.id === 'hermon' ? 3 : 20) + 0.5;
    if (c.kind === 'count') return (c.total ? int(R, 2, T - 2) : int(R, c.range[0], c.range[1] - 1)) + 0.5;
    // measure: a step fraction inside the story's range
    const st = c.step || 0.5;
    const lo = c.total ? 1 : c.range[0], hi = c.total ? T - 1 : c.range[1];
    const opts = [];
    for (let v = lo; v < hi; v += st) if (Math.abs(v - Math.round(v)) > 1e-9) opts.push(v);
    return opts.length ? pick(R, opts) : null;
  }
  // whole, positive
  if (reason === 'big') return T + int(R, 2, c.kind === 'measure' ? Math.max(3, Math.round(T / 2)) : 12);
  if (c.total) return int(R, 2, T - 2);
  if (c.range) return int(R, c.range[0], c.range[1]);
  return int(R, 3, 60);
}

/** the verdict, on the rules (sense.test.mjs checks this against its own judge) */
export function judge(c, v, T) {
  const whole = Math.abs(v - Math.round(v)) < 1e-9;
  if ((c.kind === 'count' || c.kind === 'age' || c.kind === 'floor') && !whole) return { fits: false, reason: 'whole' };
  if (v < 0 && c.kind !== 'signed' && c.kind !== 'floor') return { fits: false, reason: 'neg' };
  if (c.total && T != null && v > T) return { fits: false, reason: 'big' };
  return { fits: true, reason: null };
}

/** the sentence that explains the verdict */
export function why(c, v, T, fits, reason) {
  const V = `[[${fmt(v)}]]`;
  if (!fits) {
    if (reason === 'whole') return `${c.whole} לכן ${V} לא יכול להיות התשובה.`;
    if (reason === 'neg') return `${c.neg} לכן ${V} לא יכול להיות התשובה.`;
    return `${c.big(T)} ${V} לא יכול להיות התשובה.`;
  }
  if (c.kind === 'signed' || c.kind === 'floor') {
    if (v < 0) return `${V} מתאים: ${c.negOk}`;
    if (c.kind === 'signed') return `${V} מתאים: ${c.fracOk}`;
    return `${V} מתאים: מספר קומה שלם.`;
  }
  if (c.kind === 'measure' && Math.abs(v - Math.round(v)) > 1e-9) {
    return `${V} מתאים: ${c.total ? `${c.frac.replace(/\.$/, '')}, והוא פחות מ-[[${T}]] שבסיפור.` : c.frac}`;
  }
  const kindOk = c.kind === 'measure' ? 'זה מספר חיובי' : 'זה מספר שלם וחיובי';
  if (c.total) return `${V} מתאים: ${kindOk}, ולא יותר מ-[[${T}]] שבסיפור.`;
  return `${V} מתאים: ${kindOk}, ${c.ok} יכול להיות כזה.`;
}

/** one card { n, id, c, T, v, fits, reason, set, q, why } */
export function makeCard(R = Math.random, { lastId = null, keys = [] } = {}) {
  const W = CASES.reduce((s, k) => s + k[0], 0);
  for (let guard = 0; guard < 200; guard++) {
    let r = R() * W, k = CASES[0];
    for (const cs of CASES) { r -= cs[0]; if (r < 0) { k = cs; break; } }
    const [, look, fits, reason, kinds] = k;
    const list = contextsFor(kinds[0]).filter((c) => c.id !== lastId);
    if (!list.length) continue;
    const c = pick(R, list);
    const T = c.total ? int(R, c.total[0], c.total[1]) : null;
    const v = valueOf(R, c, look, fits, reason, T);
    if (v == null || v === 0 || v === T) continue;
    const j = judge(c, v, T);
    if (j.fits !== fits || j.reason !== reason) continue;
    const key = `${c.id}:${fmt(v)}`;
    if (keys.includes(key)) continue;
    return { id: c.id, key, c, T, v, look, fits, reason,
      set: c.set(T), q: c.q, val: fmt(v), why: why(c, v, T, fits, reason) };
  }
  throw new Error('sense: no card');
}

/** a deck: no context twice in a row, no same story within the last 8 */
export function deck(R = Math.random) {
  const seen = [];
  let k = 0;
  return () => {
    const last = seen[seen.length - 1];
    const card = makeCard(R, { lastId: last ? last.id : null, keys: seen.slice(-8).map((s) => s.key) });
    seen.push({ key: card.key, id: card.id });
    return { ...card, n: ++k };
  };
}

export const WIN = 'כל הכבוד! בדקתם את התשובה מול הסיפור.';
export const endText = (step) => (step === 1 ? 'לא נורא. בתרגיל הבא קראו שוב: מה מסמן [[x]], ומה הוא יכול להיות?' : 'זיהיתם שהמספר לא מתאים. בתרגיל הבא בדקו גם למה.');
