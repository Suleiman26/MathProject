/* "מינוס במעריך או בבסיס?" (qtypes pr-2-6-c), tab "תרגול נוסף" of chapter "2. חוקי חזקות", group "6. חזקה שלילית".
   Four expressions with the same a and n where the minus sits each time somewhere else; for each one the student picks
   its value from the same four buttons a^n, −a^n, 1/a^n, −1/a^n (as numbers, random order per card).
   Forms: F1 a^{−n} · F2 (−a)^n · F3 (−a)^{−n} (always on the card) + F4 −a^{−n} or F5 −a^n (50/50), in random order.
   a 2–5, n 2–3 (even / odd 50/50), a^n ≤ 125. Look rules stay near half (tested): "any minus → negative, a minus in the
   exponent → a fraction" ≈ 50%, "ignore the minus in the exponent" ≈ 38%; random picking 25%.
   Pure logic, no React. Screen: ./PowSteps.jsx choice steps (via ./MinusWhere.jsx).
   Tests: node --test src/topics/powers-roots/minus-where.test.mjs */
import { ri, sp, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

export const FORMS = ['F1', 'F2', 'F3', 'F4', 'F5'];
/** the shown expression of a form */
export function expr(f, a, n) {
  if (f === 'F1') return `${a}^{-${n}}`;
  if (f === 'F2') return `(-${a})^${n}`;
  if (f === 'F3') return `(-${a})^{-${n}}`;
  if (f === 'F4') return `-${a}^{-${n}}`;
  return `-${a}^${n}`;
}
const odd = (n) => n % 2 === 1;
/** the value key: P a^n · NP −a^n · S 1/a^n · NS −1/a^n */
export function valueKey(f, n) {
  const small = f === 'F1' || f === 'F3' || f === 'F4';
  const negative = f === 'F4' || f === 'F5' || ((f === 'F2' || f === 'F3') && odd(n));
  return (negative ? 'N' : '') + (small ? 'S' : 'P');
}
export const keyMath = (k, A) => ({ P: `${A}`, NP: `-${A}`, S: `{1|${A}}`, NS: `-{1|${A}}` }[k]);

export function solvedLine(f, a, n) {
  const A = a ** n, e = expr(f, a, n), v = keyMath(valueKey(f, n), A);
  const times = (x) => Array(n).fill(x).join(' · ');
  if (f === 'F1') return `${e} = {1|${a}^${n}} = ${v}`;
  if (f === 'F2') return `${e} = ${times(`(-${a})`)} = ${v}`;
  if (f === 'F3') return `${e} = {1|(-${a})^${n}} = ${v}`;
  if (f === 'F4') return `${e} = -{1|${a}^${n}} = ${v}`;
  return `${e} = -(${times(a)}) = ${v}`;
}
const ORD = ['הביטוי הראשון', 'הביטוי השני', 'הביטוי השלישי', 'הביטוי הרביעי'];

/** a wrong pick → its message */
export function why(f, a, n, key) {
  const want = valueKey(f, n), e = sp(expr(f, a, n));
  const out = [];
  if (want.endsWith('S') !== key.endsWith('S')) {
    out.push(want.endsWith('S')
      ? `מינוס במעריך הופך את החזקה למכנה: [[${sp(solvedLine(f, a, n).split(' = ').slice(0, 2).join(' = '))}]].`
      : `כאן המעריך חיובי, ולכן אין שבר: [[${sp(solvedLine(f, a, n).split(' = ').slice(0, 2).join(' = '))}]].`);
  }
  if (want.startsWith('N') !== key.startsWith('N')) {
    if (f === 'F1') out.push(`מינוס במעריך לא הופך את המספר לשלילי: [[${e}]] חיובי.`);
    else if (f === 'F4' || f === 'F5') out.push(`אין כאן סוגריים: רק [[${a}]] עולה בחזקה, והמינוס שלפניו נשאר. התוצאה שלילית.`);
    else if (odd(n)) out.push(`המינוס בתוך הסוגריים, והמעריך [[${f === 'F3' ? `-${n}` : n}]] אי-זוגי: התוצאה שלילית.`);
    else out.push(`המינוס בתוך הסוגריים, והמעריך [[${f === 'F3' ? `-${n}` : n}]] זוגי: מינוס כפול מינוס הוא פלוס.`);
  }
  return out.join(' ');
}

export const lesson = () => 'מינוס במעריך הופך את החזקה למכנה, ולא הופך את המספר לשלילי: [[2^{-3} = {1|8}]]. מינוס בתוך הסוגריים נשאר רק במעריך אי-זוגי, ומינוס בלי סוגריים תמיד נשאר.';

export const TEXT = {
  ...BASE_TEXT,
  title: 'מינוס במעריך או בבסיס?',
  intro: 'ארבעה ביטויים עם אותם מספרים, והמינוס בכל פעם במקום אחר. לכל ביטוי בחרו את הערך שלו.',
};
export { countLine };

function buildItems() {
  const out = [];
  for (let a = 2; a <= 5; a++) for (let n = 2; n <= 3; n++) if (a ** n <= 125) for (const last of ['F4', 'F5']) out.push({ a, n, last });
  return out;
}
export const ITEMS = buildItems();

export function makeDeck(r = Math.random) {
  const by = [ITEMS.filter((x) => !odd(x.n)), ITEMS.filter((x) => odd(x.n))];
  const next = deckOf((rr) => { const pool = by[rr() < 0.5 ? 0 : 1]; return pool[ri(rr, 0, pool.length - 1)]; }, r, 4, (x, y) => x === y);
  const shuffle = (arr) => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = ri(r, 0, i); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  return () => {
    const it = next();
    const { a, n } = it;
    const A = a ** n;
    const forms = shuffle(['F1', 'F2', 'F3', it.last]);
    const choices = shuffle(['P', 'NP', 'S', 'NS']).map((k) => ({ key: k, s: keyMath(k, A) }));
    return {
      key: `mw,${a},${n},${forms.join('')},${r()}`,
      it, forms, choices,
      q: forms.map((f) => expr(f, a, n)),
      qJoin: '',
      qAria: `ארבעה ביטויים: ${forms.map((f) => expr(f, a, n).replace(/\^\{?(-?)(\d)\}?/, (m, s, d) => ` בחזקת ${s ? 'מינוס ' : ''}${d}`).replace(/-/g, 'מינוס ')).join(', ')}`,
      lesson: lesson(),
      steps: forms.map((f, i) => ({
        label: ORD[i],
        ask: `כמה זה [[${sp(expr(f, a, n))}]]?`,
        choices,
        check: (key) => (key === valueKey(f, n) ? { ok: true } : { msg: why(f, a, n, key) }),
        solved: solvedLine(f, a, n),
      })),
    };
  };
}
