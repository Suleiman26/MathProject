/* "חוצים את האפס" (qtypes pr-2-6-f), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "6. חזקה שלילית".
   A slider lowers the exponent of b^n from 3 to −4; every step divides by b. At n = −1 the student types the
   value of b^g (g = −2 or −3), then brings the slider to the exponent whose value is the target {1|b^k}.
   Pure logic, no React. Values are exact BigInt fractions. Tests: node --test src/topics/powers-roots/cross-zero.test.mjs
   Text convention: math inside Hebrew is [[…]] (M, src/topics/new/rich.jsx); {p|q} a fraction. No full stop
   right after a math piece. */

export const NMAX = 3;
export const NMIN = -4;
export const STOP = -1; // the slider waits here until the guess step opens
export const BASES = [2, 3, 4, 5, 10];
const B = BigInt;
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const eq = (p, q) => p.n === q.n && p.d === q.d;

/** b^n exactly */
export const val = (b, n) => (n >= 0 ? Q(B(b) ** B(n)) : Q(1n, B(b) ** B(-n)));
export const pw = (b, n) => (n < 0 ? `${b}^{${n}}` : `${b}^${n}`);
export const fmt = (q) => (q.d === 1n ? `${q.n}` : `{${q.n}|${q.d}}`);
/** "2^{-3} = {1|8}" */
export const row = (b, n) => `${pw(b, n)} = ${fmt(val(b, n))}`;

/** the typed answer: '' | { q } | { bad } — "1/8", "1:8", "0.125", "-1/8", "8" */
export function readVal(s) {
  const t = String(s == null ? '' : s).replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/,/g, '.');
  if (!t) return '';
  let m = /^(-?)(\d{1,6})[/:](\d{1,6})$/.exec(t);
  if (m) { const d = B(m[3]); if (d === 0n) return { bad: true }; return { q: Q((m[1] ? -1n : 1n) * B(m[2]), d) }; }
  m = /^(-?)(\d{0,6})(?:\.(\d{1,8}))?$/.exec(t);
  if (m && (m[2] || m[3])) {
    const f = m[3] || '';
    return { q: Q((m[1] ? -1n : 1n) * B((m[2] || '0') + f), 10n ** B(f.length)) };
  }
  return { bad: true };
}

const IDEA = { b: 2, g: -3, t: -4 };
/** a card: { b, g, t } — g the typed step, t the slider target; t is drawn on its own (t = g allowed) */
export function makeDeck(rand = Math.random, { idea = false } = {}) {
  const pick = (a) => a[Math.floor(rand() * a.length) % a.length];
  let first = idea;
  const seen = [];
  return () => {
    let c;
    if (first) { first = false; c = { ...IDEA }; } else {
      let guard = 0;
      do c = { b: pick(BASES), g: pick([-2, -3]), t: pick([-2, -3, -4]) };
      while (seen.some((s) => s.b === c.b && s.g === c.g && s.t === c.t) && ++guard < 100);
    }
    seen.push(c); if (seen.length > 8) seen.shift();
    return c;
  };
}

export const TEXT = {
  title: 'חוצים את האפס',
  intro: 'הזיזו את המחוון שמאלה כדי להוריד את המעריך. בכל צעד התוצאה מתחלקת בבסיס, והעמודה קטנה.',
  explore: (b) => `הורידו את המעריך של [[${b}^n]] עד [[n = -1]], וצפו מה קורה לתוצאה`,
  slider: 'המעריך',
  label1: 'מה התוצאה?',
  label2: 'הביאו את המחוון למטרה',
  ph: 'למשל 1/2',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  win: 'כל הכבוד!',
  empty: 'כתבו מספר או שבר, למשל 1/2',
  bad: 'כתבו מספר שלם, שבר כמו 1/2 או מספר עשרוני',
  hidden: 'עוד לא ראינו',
  ladder: 'התוצאות בכל צעד',
  prev: 'הצעד הקודם',
  cur: 'עכשיו',
};

/** step 1: "ראיתם ש-2^1 = 2, 2^0 = 1 ו-2^{-1} = {1|2} …: כמה זה 2^{-3}?" */
export const ask1 = ({ b, g }) => `ראיתם ש-[[${row(b, 1)}]], [[${row(b, 0)}]] ו-[[${row(b, -1)}]], ובכל צעד מחלקים ב-[[${b}]]: כמה זה [[${pw(b, g)}]]?`;
/** step 2 */
export const ask2 = ({ b, t }) => `הביאו את המחוון למעריך שבו התוצאה היא [[${fmt(val(b, t))}]]`;

/** step 1 check: typed text → { empty } | { note } | { ok, msg } | { trap, msg } */
export function check1({ b, g }, text) {
  const r = readVal(text);
  if (r === '') return { empty: true, note: TEXT.empty };
  if (r.bad) return { note: TEXT.bad };
  const v = r.q;
  const want = val(b, g);
  const m = -g;
  if (eq(v, want)) return { ok: true, msg: `נכון: [[${row(b, g)}]]` };
  const P = fmt(v);
  if (v.n < 0n) return { trap: 'neg', msg: `המינוס במעריך לא הופך את המספר לשלילי. ממשיכים לחלק ב-[[${b}]]: [[${row(b, -1)}]], ובכל צעד התוצאה קטנה עוד, אבל נשארת חיובית` };
  if (eq(v, val(b, m))) return { trap: 'flip', msg: `[[${P}]] הוא [[${pw(b, m)}]], גדול מ-1. מתחת לאפס ממשיכים לחלק ב-[[${b}]], ולכן התוצאה קטנה מ-1` };
  if (eq(v, Q(1n, B(b * m)))) return { trap: 'times', msg: `[[${P}]] יוצא אם כופלים את [[${b}]] במעריך. אבל בכל צעד מחלקים שוב ב-[[${b}]], ${m} פעמים אחרי [[${pw(b, 0)} = 1]]` };
  if (eq(v, val(b, g + 1))) return { trap: 'early', msg: `[[${P}]] הוא [[${pw(b, g + 1)}]], צעד אחד לפני. חלקו ב-[[${b}]] עוד פעם` };
  if (eq(v, val(b, g - 1))) return { trap: 'late', msg: `[[${P}]] הוא [[${pw(b, g - 1)}]], צעד אחד אחרי. חלקו ב-[[${b}]] פעם אחת פחות` };
  return { trap: 'other', msg: `בכל צעד שמאלה מחלקים ב-[[${b}]]: התחילו מ-[[${row(b, -1)}]], וחלקו ב-[[${b}]] עד שמגיעים ל-[[${pw(b, g)}]]` };
}

/** step 2 check: the slider at n → { ok, msg } | { trap, msg } */
export function check2({ b, t }, n) {
  const T = fmt(val(b, t));
  if (n === t) return { ok: true, msg: `נכון: [[${row(b, t)}]]` };
  if (n >= 0) return { trap: 'pos', msg: `[[${row(b, n)}]], ולא מספר קטן מ-1. התוצאה [[${T}]] קטנה מ-1, ולכן המעריך שלילי` };
  if (n > t) return { trap: 'high', msg: `[[${pw(b, n)}]] עדיין גדול מ-[[${T}]]: צריך לחלק ב-[[${b}]] עוד. הזיזו שמאלה` };
  return { trap: 'low', msg: `[[${pw(b, n)}]] כבר קטן מ-[[${T}]]: חילקתם ב-[[${b}]] יותר מדי פעמים. הזיזו ימינה` };
}

/** the closing line */
export function lesson({ b, t }) {
  return `כל צעד שמאלה מחלק ב-[[${b}]], גם אחרי שעוברים את האפס: [[${row(b, 0)}]], [[${row(b, -1)}]], [[${row(b, -2)}]] וכן הלאה. ` +
    `לכן [[${pw(b, t)}]] הוא 1 חלקי [[${pw(b, -t)}]]: [[${pw(b, t)} = {1|${pw(b, -t)}} = ${fmt(val(b, t))}]]`;
}
