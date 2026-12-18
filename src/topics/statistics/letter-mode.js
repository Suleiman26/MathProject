/* "האות השכיחה" (qtypes st-2-2-f), tab "תרגול נוסף" of chapter "2. מדדים סטטיסטיים" (unit "שכיח").
   A short Hebrew sentence; the student taps letters to count them (the table is built as they tap), picks the most
   frequent letter (4 options) and types how many times it appears. The data here are letters, not numbers.
   Final forms count with their letter (ם with מ). Every sentence of the bank has ONE most frequent letter, and that
   letter never has a final form in the sentence, so counting ם apart from מ or together gives the same answer.
   Pure logic, no React. Tests: node --test src/topics/statistics/letter-mode.test.mjs */

export const BANK = [
  'אבא של אלה אוכל אבטיח', 'שרה שרה שיר שמח', 'דודה דינה דגה דגים', 'תמר תולה תמונות בכיתה',
  'נועה נתנה נשיקה לנמר', 'קרן קוראת קומיקס', 'גלעד גוזר גזר גדול', 'חנה חותכת חלה חמה',
  'עדי עונה על עשר שאלות', 'השמש שוקעת שוב מעל השדה', 'מי לא אוהב לאכול גלידה', 'התינוקת ישנה ליד אימא שלה',
  'אני רוצה לנסוע ליום הולדת', 'בלילה ראינו כוכבים רבים בשמיים', 'אחותי הקטנה אוהבת תות', 'היום אכלנו פיתה עם חומוס',
  'רוני קיבל מתנה ליום הולדתו', 'הכלב של דליה נובח בלילה', 'הדייג יצא לים עם סירה ירוקה', 'בקיץ נוסעים לים ובונים ארמון בחול',
  'אריה רץ אחרי ארנב אפור', 'הפרפר פורש כנפיים צבעוניות', 'הלכנו לים וראינו דולפין', 'בחנות יש תפוחים ותפוזים',
  'יונתן כתב מכתב ארוך לסבתא', 'בגינה גדלים פרחים ורודים', 'עומר אוהב לשחק כדורסל', 'נוי נסעה עם המשפחה לאילת',
  'אבי בנה מגדל מקוביות', 'אימא קנתה לי נעליים חדשות',
];
export const FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
export const base = (ch) => FINAL[ch] || ch;
const AB = 'אבגדהוזחטיכלמנסעפצקרשת';
export const abOrder = (a, b) => AB.indexOf(a) - AB.indexOf(b);

/** the sentence as words of tiles: [[{ i, ch, b }]] (i = the letter's place in the whole sentence) */
export function tiles(s) {
  let i = 0;
  return s.split(' ').map((w) => [...w].map((ch) => ({ i: i++, ch, b: base(ch) })));
}
/** letter (base form) → how many times */
export function counts(s) {
  const m = {};
  for (const ch of s) if (/[א-ת]/.test(ch)) { const b = base(ch); m[b] = (m[b] || 0) + 1; }
  return m;
}
const shuffle = (r, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** one exercise: { key, s, words, total, cnt, mode, k, opts (4 letters, shuffled) } */
export function make(r = Math.random, key = 'x1', idx = Math.floor(r() * BANK.length)) {
  const s = BANK[idx];
  const cnt = counts(s);
  const byCount = shuffle(r, Object.keys(cnt)).sort((a, b) => cnt[b] - cnt[a]); // ties in a random order
  const mode = byCount[0];
  if (cnt[byCount[1]] >= cnt[mode]) throw new Error(`no single mode: ${s}`);
  // the sentence's first letter is always one of the options (so "pick the first letter" wins only when it IS the mode)
  const first = base(s[0]);
  const opts = shuffle(r, [mode, ...(first !== mode ? [first] : []), ...byCount.slice(1).filter((l) => l !== first)].slice(0, 4));
  const words = tiles(s);
  return { key, idx, s, words, total: words.flat().length, cnt, mode, k: cnt[mode], opts };
}
/** never the same sentence within 10 */
export function makeDeck(r = Math.random) {
  let n = 0; const recent = [];
  return () => {
    const free = BANK.map((_, i) => i).filter((i) => !recent.includes(i));
    const idx = free[Math.floor(r() * free.length)];
    recent.push(idx); if (recent.length > 10) recent.shift();
    n += 1;
    return make(r, `x${n}`, idx);
  };
}

const N = (v) => `[[${v}]]`;
export const times = (k) => (k === 1 ? 'פעם אחת' : k === 2 ? 'פעמיים' : `${N(k)} פעמים`);
export const TEXT = {
  title: 'האות השכיחה',
  intro: 'לחצו על האותיות במשפט כדי לספור אותן. כל לחיצה נכנסת לטבלה, ולחיצה נוספת מבטלת אותה.',
  label1: 'איזו אות הכי שכיחה?', label2: 'כמה פעמים היא מופיעה?',
  table: 'טבלת שכיחויות', empty: 'האותיות שתספרו יופיעו כאן',
};
export const counted = (n, total) => `נספרו ${N(n)} מתוך ${N(total)} אותיות`;
export const ask1 = 'איזו אות מופיעה במשפט הכי הרבה פעמים?';
export const wrong1 = (it, said) => `האות ${said}׳ מופיעה ${times(it.cnt[said])}, והאות ${it.mode}׳ מופיעה ${times(it.k)}. לחצו על האותיות במשפט כדי לספור.`;
export const why1 = (it) => `האות ${it.mode}׳ מופיעה יותר מכל אות אחרת.`;
export const ROWS = [{ name: 'מספר הפעמים' }];
export const ask2 = (it) => `כמה פעמים מופיעה האות ${it.mode}׳ במשפט?`;

/** the message for a wrong count v (a number) */
export function msgFor(it, v) {
  const other = Object.keys(it.cnt).filter((l) => l !== it.mode && it.cnt[l] === v).sort(abOrder)[0];
  if (v === it.total) return `${N(v)} הוא מספר כל האותיות במשפט. כמה מהן הן ${it.mode}׳?`;
  if (v === it.words.length) return `${N(v)} הוא מספר המילים במשפט. ספרו כמה פעמים מופיעה האות ${it.mode}׳.`;
  if (other) return `האות ${other}׳ מופיעה ${times(v)}. כמה פעמים מופיעה ${it.mode}׳?`;
  if (Math.abs(v - it.k) <= 2) return `ספרו שוב את האות ${it.mode}׳: היא מופיעה גם באמצע מילים, ולפעמים יותר מפעם אחת באותה מילה.`;
  return `לחצו על כל ${it.mode}׳ במשפט, והטבלה תספור אותן.`;
}
export function check(it, vals) {
  const t = String(vals[0] || '').trim();
  if (!t) return { empty: true };
  if (!/^\d{1,3}$/.test(t)) return { missing: [0], note: 'בתיבה של מספר הפעמים כתבו מספר שלם בלבד.' };
  const v = Number(t);
  return v === it.k ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msgFor(it, v)] };
}
export const solvedLine = (it) => `השכיח הוא האות ${it.mode}׳: היא מופיעה ${times(it.k)} במשפט, יותר מכל אות אחרת.`;
export const lesson = 'השכיח הוא הנתון שמופיע הכי הרבה פעמים. כאן כל אות היא נתון, ולכן השכיח הוא אות ולא מספר.';
