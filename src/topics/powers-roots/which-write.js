/* "איזו כתיבה נכונה?" (qtypes pr-3-6-a), tab "תרגול נוסף" of chapter "3. פרמטרי", group "ו. חזקה שלילית".
   An expression with a negative exponent and two letters; pick, of four, the writing with only positive exponents.
   Forms (weight): N1 v^{-a}w^b → {w^b|v^a} 30 · N2 v^a w^{-b} → {v^a|w^b} 25 · N3 v^{-a}w^{-b} → {1|v^aw^b} 20 ·
   N4 {1|v^{-a}w^b} → {v^a|w^b} 12.5 · N5 {w^b|v^{-a}} → v^aw^b 12.5. a ≠ b, 2–6. Distractors (per form): the other
   letter moved too / both down / the minus as a sign / the minus just dropped. Pure logic, no React.
   Screen: ./PowSteps.jsx choice step (via ./WhichWrite.jsx). Tests: node --test src/topics/powers-roots/which-write.test.mjs */
import { ri, sp, deckOf, weighted, BASE_TEXT, countLine } from './pow-typed.js';

export const PAIRS = [['x', 'y'], ['a', 'b'], ['m', 'n'], ['p', 'q']];
export const FORMS = [['N1', 30], ['N2', 25], ['N3', 20], ['N4', 12.5], ['N5', 12.5]];

function buildItems() {
  const out = [];
  for (const [form] of FORMS) for (let a = 2; a <= 6; a++) for (let b = 2; b <= 6; b++) if (a !== b) out.push({ form, a, b });
  return out;
}
export const ITEMS = buildItems();

const P = (v, e) => `${v}^${e}`;
export function question(it, [v, w]) {
  const { a, b } = it;
  return {
    N1: `${v}^{-${a}}${P(w, b)}`,
    N2: `${P(v, a)}${w}^{-${b}}`,
    N3: `${v}^{-${a}}${w}^{-${b}}`,
    N4: `{1|${v}^{-${a}}${P(w, b)}}`,
    N5: `{${P(w, b)}|${v}^{-${a}}}`,
  }[it.form];
}
/** the four writings: key → math. 'R' is the right one */
export function options(it, [v, w]) {
  const A = P(v, it.a), B = P(w, it.b);
  const vw = `${A}${B}`;
  const o = {
    N1: { R: `{${B}|${A}}`, flip: `{${A}|${B}}`, down: `{1|${vw}}`, neg: `-${vw}` },
    N2: { R: `{${A}|${B}}`, flip: `{${B}|${A}}`, down: `{1|${vw}}`, neg: `-${vw}` },
    N3: { R: `{1|${vw}}`, top: `{${A}|${B}}`, drop: vw, neg: `-${vw}` },
    N4: { R: `{${A}|${B}}`, flip: `{${B}|${A}}`, down: `{1|${vw}}`, drop: vw },
    N5: { R: vw, flip: `{${B}|${A}}`, down: `{1|${vw}}`, neg: `-${vw}` },
  }[it.form];
  return o;
}
const aw = (x, e, neg) => `${x} בחזקת ${neg ? 'מינוס ' : ''}${e}`;
export function aria(it, [v, w]) {
  const { a, b } = it;
  return {
    N1: `${aw(v, a, 1)} כפול ${aw(w, b)}`,
    N2: `${aw(v, a)} כפול ${aw(w, b, 1)}`,
    N3: `${aw(v, a, 1)} כפול ${aw(w, b, 1)}`,
    N4: `1 חלקי ${aw(v, a, 1)} כפול ${aw(w, b)}`,
    N5: `${aw(w, b)} חלקי ${aw(v, a, 1)}`,
  }[it.form];
}

/** the message of a wrong pick */
export function why(it, L, key) {
  const [v, w] = L;
  const { a, b } = it;
  const negV = `[[${sp(`${v}^{-${a}}`)}]]`;
  if (key === 'neg') return 'מעריך שלילי לא הופך את הביטוי לשלילי. הוא מעביר את החזקה לצד השני של קו השבר.';
  // N4 "drop" = x³y² on top: x³ moved up right, but y² (positive, already below) moved up too
  if (key === 'drop' && it.form === 'N4') return `רק ${negV} עולה למונה, כי רק לה יש מעריך שלילי. [[${sp(P(w, b))}]] נשארת במכנה.`;
  if (key === 'drop') return 'לא מספיק למחוק את המינוס: מעריך שלילי מעביר את החזקה לצד השני של קו השבר, ושם המעריך שלה חיובי.';
  // N3 "top" = x³ over y²: the letter that wrongly stayed on top is v
  if (key === 'top') return `גם ל-[[${v}]] יש מעריך שלילי, ולכן גם [[${sp(P(v, a))}]] יורדת למכנה.`;
  // N5 "flip" = y² over x³: here the minus was only erased (x did not move)
  if (key === 'flip' && it.form === 'N5') return `לא מספיק למחוק את המינוס: מעריך שלילי מעביר את החזקה לצד השני של קו השבר, ולכן [[${sp(P(v, a))}]] עולה למונה.`;
  const neg = it.form === 'N2' ? `[[${sp(`${w}^{-${b}}`)}]]` : negV;
  const stay = it.form === 'N2' ? `[[${sp(P(v, a))}]]` : `[[${sp(P(w, b))}]]`;
  const where = it.form === 'N4' ? 'במכנה' : it.form === 'N5' ? 'במונה' : 'במונה';
  if (key === 'flip') return `רק ${neg} עוברת לצד השני של קו השבר, כי רק לה יש מעריך שלילי. ${stay} נשארת ${where}.`;
  // 'down': both letters went down
  if (it.form === 'N4') return `${negV} נמצאת במכנה ובמעריך שלילי, ולכן היא עולה למונה. רק [[${sp(P(w, b))}]] נשארת במכנה.`;
  if (it.form === 'N5') return `${negV} נמצאת במכנה ובמעריך שלילי, ולכן היא עולה למונה, ליד [[${sp(P(w, b))}]]`;
  return `${stay} במעריך חיובי, ולכן היא נשארת במונה. רק ${neg} יורדת למכנה.`;
}
export function solvedText(it, L) {
  const eq = `[[${sp(`${question(it, L)} = ${options(it, L).R}`)}]]`;
  if (it.form === 'N3') return `${eq}: לשתי האותיות מעריך שלילי, ולכן שתיהן יורדות למכנה.`;
  if (it.form === 'N4' || it.form === 'N5') return `${eq}: החזקה עם המעריך השלילי עולה מהמכנה למונה.`;
  return `${eq}: רק האות עם המעריך השלילי יורדת למכנה.`;
}
export const lesson = () => 'מעריך שלילי מעביר את החזקה לצד השני של קו השבר, ושם המעריך שלה חיובי. חזקה במעריך חיובי נשארת במקומה, והמינוס במעריך לא הופך את הביטוי לשלילי.';

export const TEXT = {
  ...BASE_TEXT,
  title: 'איזו כתיבה נכונה?',
  intro: 'בחרו את הכתיבה ששווה לביטוי ויש בה רק מעריכים חיוביים.',
  label: 'בחרו את הכתיבה הנכונה',
};
export { countLine };

export function makeDeck(r = Math.random) {
  let lastL = null;
  const by = {};
  for (const it of ITEMS) (by[it.form] = by[it.form] || []).push(it);
  const next = deckOf((rr) => { const pool = by[weighted(rr, FORMS)]; return pool[ri(rr, 0, pool.length - 1)]; }, r, 10, (x, y) => x === y);
  const shuffle = (arr) => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = ri(r, 0, i); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  return () => {
    const it = next();
    let L;
    do L = PAIRS[ri(r, 0, PAIRS.length - 1)]; while (L === lastL);
    lastL = L;
    const opts = options(it, L);
    const choices = shuffle(Object.keys(opts)).map((k) => ({ key: k, s: opts[k] }));
    return {
      key: `ww,${it.form},${it.a},${it.b},${L.join('')},${r()}`,
      it, L, choices,
      q: question(it, L),
      qAria: aria(it, L),
      lesson: lesson(),
      steps: [{
        label: TEXT.label,
        choices,
        check: (key) => (key === 'R' ? { ok: true } : { msg: why(it, L, key) }),
        solved: '',
        solvedText: solvedText(it, L),
      }],
    };
  };
}
