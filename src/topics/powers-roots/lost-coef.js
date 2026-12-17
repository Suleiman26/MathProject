/* "המקדם שנשכח" (qtypes pr-3-3-b), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "ג. חזקה עם מקדם").
   An exercise (k·v^a)^b and four answers: the right one and three real mistakes. Step 1: pick the right
   answer. Step 2: for each wrong answer pick what its mistake is. Pure logic, no React.
   Tests: node --test src/topics/powers-roots/lost-coef.test.mjs
     right  k^b · v^{a·b}
     E1     k · v^{a·b}        "המקדם לא הועלה בחזקה"
     E2     (k·b) · v^{a·b}    "כפלו את המקדם במעריך"
     E3     k^b · v^{a+b}      "חיברו את המעריכים"
   Numbers: b 2–4; k 2–10 with k^b ≤ 1024 (the chapter's own limit, Topic.jsx coefFor); a 1–5, a·b ≤ 20.
   Never (k, b) = (2, 2) (E2 = right) and never (a, b) = (2, 2) (E3 = right). a = 1 ((3x)^3) in ~35%:
   there the "added exponents" answer has the LARGER exponent, so "largest everything" is not always right. */

export const LETTERS = ['x', 'y', 'a', 'm', 'n', 't'];
export const MISTAKES = [
  { id: 'E1', label: 'המקדם לא הועלה בחזקה' },
  { id: 'E2', label: 'כפלו את המקדם במעריך' },
  { id: 'E3', label: 'חיברו את המעריכים' },
];
export const A1_SHARE = 0.35;
const NB = ' ';
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
const pw = (v, e) => (e === 1 ? v : `${v}^${ex(e)}`);
const sp = (s) => String(s).replace(/ /g, NB);

function buildItems() {
  const out = [];
  for (let b = 2; b <= 4; b++) for (let k = 2; k <= 10; k++) {
    if (k ** b > 1024 || (k === 2 && b === 2)) continue;
    for (let a = 1; a <= 5; a++) {
      if (a * b > 20 || (a === 2 && b === 2)) continue;
      out.push({ k, a, b });
    }
  }
  return out;
}
export const ITEMS = buildItems();

export const question = (it, v) => `(${it.k}${pw(v, it.a)})^${it.b} = ?`;
export const questionAria = (it, v) => `${it.k}${v}${it.a > 1 ? ` בחזקת ${it.a}` : ''}, הכל בחזקת ${it.b}`;

/** the four answers, right first: { kind, c (coefficient), e (exponent), s (math) } */
export function options(it, v) {
  const { k, a, b } = it;
  return [['right', k ** b, a * b], ['E1', k, a * b], ['E2', k * b, a * b], ['E3', k ** b, a + b]]
    .map(([kind, c, e]) => ({ kind, c, e, s: `${c}${pw(v, e)}`, aria: `${c}${v} בחזקת ${e}` }));
}

/** the solved line: (3x^2)^3 = 3^3 · (x^2)^3 = 27x^6 */
export function solvedLine(it, v) {
  const { k, a, b } = it;
  const inner = a === 1 ? `${v}^${b}` : `(${pw(v, a)})^${b}`; // (3x)^3 = 3^3 · x^3, never "(x)^3"
  return `[[${sp(`(${k}${pw(v, a)})^${b} = ${k}^${b} · ${inner} = ${k ** b}${pw(v, a * b)}`)}]]`;
}

/** step 1, a wrong pick: a hint that does not name the mistake (step 2 asks for it) */
export function pickHint(it, v) {
  return `זו לא התשובה הנכונה. בחזקה של מכפלה מעלים בחזקה [[${it.b}]] כל גורם שבסוגריים: גם את המקדם [[${it.k}]] וגם את [[${pw(v, it.a)}]].`;
}

/** step 2, after the right mistake is found (or shown): why this answer is wrong */
export function whyLine(it, v, kind) {
  const { k, a, b } = it;
  if (kind === 'E1') return `המקדם [[${k}]] נשאר כמו שהוא, אבל צריך [[${sp(`${k}^${b} = ${k ** b}`)}]]`;
  if (kind === 'E2') return `[[${k * b}]] יצא מ-[[${sp(`${k} · ${b}`)}]], אבל צריך [[${sp(`${k}^${b} = ${k ** b}`)}]]`;
  if (a === 1) return `[[${b + 1}]] יצא מ-[[${sp(`1 + ${b}`)}]], אבל [[${v}]] הוא [[${v}^1]] וכופלים: [[${sp(`1 · ${b} = ${b}`)}]]`;
  return `[[${a + b}]] יצא מ-[[${sp(`${a} + ${b}`)}]], אבל בחזקה של חזקה כופלים: [[${sp(`${a} · ${b} = ${a * b}`)}]]`;
}

/** step 2, a wrong mistake name for answer `kind` (counted) */
export function nameErr(it, v, kind, picked) {
  const { k, a, b } = it;
  const o = options(it, v).find((x) => x.kind === kind);
  if (kind === 'E3') return `במקדם של [[${o.s}]] אין טעות: [[${sp(`${k}^${b} = ${k ** b}`)}]]. הטעות במעריך של [[${v}]]: [[${a + b}]] במקום [[${a * b}]].`;
  if (picked === 'E3') return `המעריך של [[${v}]] ב-[[${o.s}]] נכון ([[${a * b}]]). הטעות במקדם: [[${o.c}]] במקום [[${k ** b}]].`;
  if (kind === 'E1') return `אם כופלים את [[${k}]] במעריך [[${b}]] יוצא [[${k * b}]], אבל כאן המקדם [[${k}]] לא השתנה בכלל.`;
  return `כאן המקדם השתנה ל-[[${k * b}]], כלומר משהו נעשה בו. [[${k * b}]] הוא [[${sp(`${k} · ${b}`)}]] ולא [[${sp(`${k}^${b}`)}]].`;
}

export function lesson(it) {
  return `בחזקה של מכפלה כל גורם מקבל את החזקה: גם המקדם ([[${sp(`${it.k}^${it.b} = ${it.k ** it.b}`)}]]) וגם האות, שבה כופלים את המעריכים.`;
}

/** a deck: a = 1 in ~35%, never the same item twice within 10, never the same letter twice in a row;
    the four answers shuffled */
export function makeDeck(r = Math.random) {
  const one = ITEMS.filter((it) => it.a === 1);
  const more = ITEMS.filter((it) => it.a > 1);
  const seen = [];
  let lastV = null;
  return () => {
    let it;
    do { const pool = r() < A1_SHARE ? one : more; it = pool[ri(r, 0, pool.length - 1)]; }
    while (seen.includes(it));
    seen.push(it);
    if (seen.length > 10) seen.shift();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    const opts = options(it, v);
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    return { key: `${it.k},${it.a},${it.b},${v},${r()}`, it, v, opts };
  };
}

export const TEXT = {
  title: 'המקדם שנשכח',
  intro: 'לתרגיל ארבע תשובות, ושלוש מהן שגויות. בחרו את הנכונה, ואחר כך מצאו מה הטעות בכל תשובה שגויה.',
  pick: 'בחרו את התשובה הנכונה', // fixed step names (the answer stats)
  name: 'מה הטעות בכל תשובה שגויה?',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
