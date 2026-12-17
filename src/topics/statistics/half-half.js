/* "חצי-חצי של יוסי" (qtypes st-3-1-c), tab "תרגול נוסף" of chapter "3. הסתברות" (no sub-units).
   Yossi says: "either X happens or it does not, so the chance of X is a half". Step 1: is he right (נכון / לא נכון)?
   Step 2: which reason is right (three reasons, each with numbers)? Step 3: type the right probability (a fraction).
   Yossi is RIGHT in about 40% of the exercises (X really has half of the equally likely outcomes: even on a die,
   one head and one tail with two coins, as many red as blue balls…), so "לא נכון" alone does not win. In those
   exercises the "קורה או לא קורה" reason is still wrong: right answer, wrong reason.
   Reasons: right = "out of n equally likely outcomes, k fit and n − k do not"; near = the same with the two numbers
   swapped (Yossi wrong) or one moved (Yossi right); the fallacy = "two possibilities, so always a half".
   Pure logic, no React. Tests: node --test src/topics/statistics/half-half.test.mjs */
import { checkMixed, sameQ } from './num-check.js';
import { frEq } from '../new/chapters/data/util.js';

const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}
const isPrime = (x) => { if (x < 2) return false; for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; };
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

export const TEXT = { title: 'חצי-חצי של יוסי', label1: 'האם יוסי צודק?', label2: 'למה?', label3: 'מה ההסתברות הנכונה?' };

/* events on the numbers 1..n: [what Yossi says happens, test] */
const DIE_EVENTS = [
  ['יוצא [[6]]', (x) => x === 6], ['יוצא [[1]]', (x) => x === 1], ['יוצא מספר גדול מ-[[4]]', (x) => x > 4],
  ['יוצא מספר קטן מ-[[3]]', (x) => x < 3], ['יוצא מספר שמתחלק ב-[[3]]', (x) => x % 3 === 0],
  ['יוצא מספר גדול מ-[[1]]', (x) => x > 1], ['יוצא מספר זוגי', (x) => x % 2 === 0], ['יוצא מספר אי-זוגי', (x) => x % 2 === 1],
  ['יוצא מספר ראשוני', isPrime], ['יוצא מספר קטן מ-[[4]]', (x) => x < 4], ['יוצא מספר גדול מ-[[3]]', (x) => x > 3],
];
const CARD_EVENTS = [
  ['יוצא מספר זוגי', () => (x) => x % 2 === 0], ['יוצא מספר ראשוני', () => isPrime],
  ['יוצא מספר שמתחלק ב-[[3]]', () => (x) => x % 3 === 0], ['יוצא מספר שמתחלק ב-[[4]]', () => (x) => x % 4 === 0],
  ['GT', (k) => (x) => x > k],
];
const COINS2 = ['עץ ועץ', 'עץ ופלי', 'פלי ועץ', 'פלי ופלי'];

/** every situation Yossi can talk about: { setup, ev, n, k, outs (the fitting outcomes, or null) } */
export function situations() {
  const out = [];
  for (const [ev, t] of DIE_EVENTS) {
    const fit = range(6).filter(t);
    out.push({ kind: 'die', setup: 'מטילים קובייה הוגנת.', ev, n: 6, k: fit.length, outs: fit.join(', ') });
  }
  for (const n of [8, 10, 12]) {
    for (const [ev0, mk] of CARD_EVENTS) {
      const ks = ev0 === 'GT' ? [2, 3, 4, n / 2, n - 3] : [0];
      for (const k0 of ks) {
        const ev = ev0 === 'GT' ? `יוצא מספר גדול מ-[[${k0}]]` : ev0;
        const fit = range(n).filter(mk(k0));
        out.push({ kind: 'cards', setup: `בקופסה [[${n}]] כרטיסים עם המספרים [[1]] עד [[${n}]]. מוציאים כרטיס אחד בלי להסתכל.`, ev, n, k: fit.length, outs: fit.join(', ') });
      }
    }
  }
  for (let rd = 2; rd <= 7; rd++) for (let bl = 2; bl <= 7; bl++) {
    out.push({ kind: 'bag', setup: `בשקית [[${rd}]] כדורים אדומים ו-[[${bl}]] כדורים כחולים. מוציאים כדור אחד בלי להסתכל.`, ev: 'יוצא כדור אדום', either: 'או שיוצא כדור אדום או שיוצא כדור כחול', n: rd + bl, k: rd, outs: null });
  }
  out.push({ kind: 'coins', setup: 'מטילים שני מטבעות הוגנים.', ev: 'יוצא עץ בשני המטבעות', n: 4, k: 1, outs: 'עץ ועץ', all: COINS2 });
  out.push({ kind: 'coins', setup: 'מטילים שני מטבעות הוגנים.', ev: 'יוצא עץ במטבע אחד ופלי במטבע השני', n: 4, k: 2, outs: 'עץ ופלי, פלי ועץ', all: COINS2 });
  out.push({ kind: 'coins', setup: 'מטילים שני מטבעות הוגנים.', ev: 'יוצא לפחות עץ אחד', n: 4, k: 3, outs: 'עץ ועץ, עץ ופלי, פלי ועץ', all: COINS2 });
  return out.filter((s) => s.k >= 1 && s.k < s.n && (2 * s.k !== s.n || s.k >= 2));
}
const ALL = situations();
export const TRUE_SHARE = 0.4;

const fits = (k) => (k === 1 ? 'מתאימה' : 'מתאימות');
export const reasonText = (n, k) => `מתוך [[${n}]] תוצאות שוות סיכוי, [[${k}]] ${fits(k)} ו-[[${n - k}]] לא.`;
export const FALLACY = 'לכל מאורע יש [[2]] אפשרויות, קורה או לא קורה, ולכן הסיכוי תמיד חצי.';

export function make(r = Math.random, key = 'h1') {
  const truth = r() < TRUE_SHARE;
  const pool = ALL.filter((s) => (2 * s.k === s.n) === truth && (truth || r() < 0.5 || s.kind !== 'bag'));
  const s = pick(r, pool);
  const { n, k } = s;
  const near = truth ? [k + 1, k - 1] : [n - k, k];
  const opts = shuffle(r, [
    { key: 'right', text: reasonText(n, k) },
    { key: 'near', text: reasonText(n, near[0]) },
    { key: 'fallacy', text: FALLACY },
  ]);
  return { key, ...s, truth, opts, either: s.either || `או ש${s.ev} או שלא` };
}
export function makeDeck(r = Math.random) {
  let n = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `h${n + 1}`); if (it.ev + it.setup !== last) break; }
    last = it.ev + it.setup; n += 1;
    return it;
  };
}

export const claim = (it) => `"${it.either}, ולכן הסיכוי ש${it.ev} הוא חצי."`;
export const tfOpts = [{ key: 'yes', text: 'נכון' }, { key: 'no', text: 'לא נכון' }];
export const tfRight = (it) => (it.truth ? 'yes' : 'no');
export const tfWrong = (it) => (it.truth ? 'הפעם יוסי צודק. בשלב הבא נראה למה.' : 'יוסי טועה. בשלב הבא נראה למה.');
export const outsLine = (it) => (it.outs ? `התוצאות המתאימות: [[${it.outs}]]` : `[[${it.k}]] מתוך [[${it.n}]] הכדורים אדומים.`);
export function reasonWrong(it, said) {
  if (said === 'fallacy') {
    return `"קורה או לא קורה" הן שתי אפשרויות, אבל לא תמיד יש להן אותו סיכוי. סופרים תוצאות שוות סיכוי. ${outsLine(it)}`;
  }
  return `ספרו שוב. ${outsLine(it)}`;
}
export const reasonWhy = (it) => outsLine(it);

/** step 3: the message for a wrong fraction f = { n, d } */
export function msgFor(it, f) {
  const { n, k, truth } = it;
  if (!truth && sameQ(f, 1, 2)) return 'זו בדיוק הטעות של יוסי. ההסתברות: מספר התוצאות המתאימות חלקי מספר כל התוצאות.';
  if (sameQ(f, k, n - k)) return `מחלקים במספר כל התוצאות ([[${n}]]), לא במספר התוצאות שלא מתאימות.`;
  if (sameQ(f, n - k, n)) return 'זו ההסתברות שזה לא יקרה.';
  if (k > 1 && sameQ(f, 1, n)) return 'יש יותר מתוצאה אחת שמתאימה. ספרו את כולן.';
  return 'ההסתברות: מספר התוצאות המתאימות חלקי מספר כל התוצאות.';
}
export const check = (it, vals) => checkMixed([[it.k, it.n]], vals, (i, f) => msgFor(it, f), ['ההסתברות']);
export const solvedLine = (it) => `ההסתברות ש${it.ev}: [[${frEq(it.k, it.n)}]]`;
export const lesson = (it) => (it.truth
  ? `הפעם זה באמת חצי, כי [[${it.k}]] מתוך [[${it.n}]] התוצאות מתאימות, ולא כי "קורה או לא קורה".`
  : '"קורה או לא קורה" זה לא חצי-חצי. סופרים את התוצאות שוות הסיכוי.');
