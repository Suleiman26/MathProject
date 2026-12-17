/* "שורש של חזקה: מה נכון?" (qtypes pr-5-2-a), tab "תרגול נוסף" of chapter "5. הכל יחד".
   √(c·v^(2n)) with c = k² (k = 1: no coefficient) and four answers: the right one, k·v^n, and three real mistakes.
   Step 1: pick the right answer. Step 2: for each wrong answer pick what its mistake is (the card's three names).
   Pure logic, no React. Tests: node --test src/topics/powers-roots/root-power.test.mjs
     ROOT  k·v^(√2n)      "הוציאו שורש מהמעריך"   (the idea's core mistake, on half the cards)
     SUB2  k·v^(2n−2)     "חיסרו 2 מהמעריך"
     KEEP  k·v^(2n)       "המעריך לא השתנה"
     DBL   k·v^(4n)       "העלו בריבוע במקום שורש"
     COEF  k²·v^n         "לא הוציאו שורש מהמקדם"
     HALF  (k²/2)·v^n     "חילקו את המקדם ב-2"    (k even, k ≥ 4: for k = 2 it equals the right answer)
   2n ∈ {16, 36, 64, 100}: so the "root of the exponent" mistake is a whole number (√16 = 4 …).
   k = 1 (35% of cards): three of ROOT / SUB2 / KEEP / DBL. k 2–10: COEF (or HALF) and two of ROOT / SUB2 / KEEP / DBL.
   ROOT is on exactly half the cards: every other exponent mistake is LARGER than n, so with ROOT always there
   "the second-smallest exponent" would always win (measured in the test). */

export const LETTERS = ['x', 'y', 'a', 'm', 'n', 't'];
export const NAMES = {
  ROOT: 'הוציאו שורש מהמעריך',
  SUB2: 'חיסרו 2 מהמעריך',
  KEEP: 'המעריך לא השתנה',
  DBL: 'העלו בריבוע במקום שורש',
  COEF: 'לא הוציאו שורש מהמקדם',
  HALF: 'חילקו את המקדם ב-2',
};
export const ONE_SHARE = 0.35;
const EXPS = [16, 36, 64, 100];
const NB = ' ';
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
const pw = (v, e) => (e === 1 ? v : `${v}^${ex(e)}`);
const co = (c) => (c === 1 ? '' : String(c));
const sp = (s) => String(s).replace(/ /g, NB);

/** coefficient and exponent of each kind */
export function value(it, kind) {
  const { k, e } = it; // e = 2n
  const n = e / 2, c = k * k;
  switch (kind) {
    case 'right': return [k, n];
    case 'ROOT': return [k, Math.round(Math.sqrt(e))];
    case 'SUB2': return [k, e - 2];
    case 'KEEP': return [k, e];
    case 'DBL': return [k, 2 * e];
    case 'COEF': return [c, n];
    default: return [c / 2, n];
  }
}

const EXP_KINDS = ['ROOT', 'SUB2', 'KEEP', 'DBL'];
function buildItems() {
  const out = [];
  const pairs = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs.push([EXP_KINDS[i], EXP_KINDS[j]]);
  for (const e of EXPS) {
    // k = 1: the three triples with ROOT once each, the one without it three times (ROOT on half)
    for (const p of pairs) if (p[0] !== 'ROOT') out.push({ k: 1, e, wrong: ['ROOT', ...p] });
    for (let n = 0; n < 3; n++) out.push({ k: 1, e, wrong: ['SUB2', 'KEEP', 'DBL'] }); // a ROOT-less triple x3
    for (let k = 2; k <= 10; k++) {
      const coefs = k % 2 === 0 && k >= 4 ? ['COEF', 'HALF'] : ['COEF'];
      for (const c of coefs) for (const p of pairs) out.push({ k, e, wrong: [c, ...p] });
    }
  }
  return out;
}
export const ITEMS = buildItems();

export const question = (it, v) => `√(${co(it.k * it.k)}${pw(v, it.e)}) = ?`;
export const questionAria = (it, v) => `שורש של ${it.k > 1 ? `${it.k * it.k}${v}` : v} בחזקת ${it.e}`;

/** the four answers, right first: { kind, c, x, s (math), aria } */
export function options(it, v) {
  return ['right', ...it.wrong].map((kind) => {
    const [c, x] = value(it, kind);
    return { kind, c, x, s: `${co(c)}${pw(v, x)}`, aria: `${c > 1 ? c : ''}${v} בחזקת ${x}` };
  });
}

/** √(16x^36) = √16 · √(x^36) = 4x^18 ; √(x^36) = x^18 */
export function solvedLine(it, v) {
  const n = it.e / 2;
  if (it.k === 1) return `[[${sp(`√(${pw(v, it.e)}) = ${pw(v, n)}`)}]], כי [[${sp(`(${pw(v, n)})^2 = ${pw(v, it.e)}`)}]]`;
  return `[[${sp(`√(${it.k * it.k}${pw(v, it.e)}) = √${it.k * it.k} · √(${pw(v, it.e)}) = ${it.k}${pw(v, n)}`)}]]`;
}

export const pickHint = (it, v) => (it.k === 1
  ? `זו לא התשובה הנכונה. בדקו בריבוע: איזו חזקה, כפול עצמה, נותנת [[${pw(v, it.e)}]]?`
  : `זו לא התשובה הנכונה. מוציאים שורש מכל גורם: מהמקדם [[${it.k * it.k}]] ומ-[[${pw(v, it.e)}]]. בדקו בריבוע.`);

/** why the answer of `kind` is wrong (after its name was found or shown) */
export function whyLine(it, v, kind) {
  const n = it.e / 2, c = it.k * it.k;
  const r = Math.round(Math.sqrt(it.e));
  switch (kind) {
    case 'ROOT': return `[[${r}]] הוא [[${sp(`√${it.e}`)}]]. אבל השורש מחלק את המעריך ב-2: [[${sp(`${it.e} ÷ 2 = ${n}`)}]]`;
    case 'SUB2': return `[[${it.e - 2}]] יצא מ-[[${sp(`${it.e} - 2`)}]]. אבל השורש מחלק את המעריך ב-2: [[${sp(`${it.e} ÷ 2 = ${n}`)}]]`;
    case 'DBL': return `[[${it.e * 2}]] יצא מ-[[${sp(`${it.e} · 2`)}]]: זה ריבוע, לא שורש. השורש מחלק את המעריך ב-2: [[${sp(`${it.e} ÷ 2 = ${n}`)}]]`;
    case 'KEEP': return `המעריך נשאר [[${it.e}]], אבל [[${sp(`(${pw(v, it.e)})^2 = ${pw(v, it.e * 2)}`)}]], לא [[${pw(v, it.e)}]]`;
    case 'COEF': return `המקדם נשאר [[${c}]], אבל גם ממנו מוציאים שורש: [[${sp(`√${c} = ${it.k}`)}]]`;
    default: return `[[${c / 2}]] יצא מ-[[${sp(`${c} ÷ 2`)}]]. מהמקדם מוציאים שורש: [[${sp(`√${c} = ${it.k}`)}]]`;
  }
}

/** a wrong name for the answer of `kind` (counted) */
export function nameErr(it, v, kind, picked) {
  const [c, x] = value(it, kind);
  const coefKinds = ['COEF', 'HALF'];
  if (coefKinds.includes(kind) && !coefKinds.includes(picked)) return `המעריך של [[${v}]] כאן נכון ([[${x}]]). הטעות במקדם: [[${c}]].`;
  if (!coefKinds.includes(kind) && coefKinds.includes(picked)) return `המקדם כאן נכון. הטעות במעריך של [[${v}]]: [[${x}]] במקום [[${it.e / 2}]].`;
  return `לא זו הטעות כאן. מאיפה הגיע [[${coefKinds.includes(kind) ? c : x}]]?`;
}

export const lesson = (it, v) => `שורש של חזקה מחלק את המעריך ב-2, כי [[${sp(`(${pw(v, it.e / 2)})^2 = ${pw(v, it.e)}`)}]]. מהמקדם מוציאים שורש רגיל.`;

/** a deck: k = 1 in ~35%, never the same item twice within 10, never the same letter twice in a row; shuffled */
export function makeDeck(r = Math.random) {
  const one = ITEMS.filter((it) => it.k === 1);
  const more = ITEMS.filter((it) => it.k > 1);
  const seen = [];
  let lastV = null;
  return () => {
    let it;
    do { const pool = r() < ONE_SHARE ? one : more; it = pool[ri(r, 0, pool.length - 1)]; } while (seen.includes(it));
    seen.push(it);
    if (seen.length > 10) seen.shift();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    const opts = options(it, v);
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    const names = it.wrong.slice();
    for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
    return { key: `${it.k},${it.e},${it.wrong.join('')},${v},${r()}`, it, v, opts, names };
  };
}

export const TEXT = {
  title: 'שורש של חזקה',
  intro: 'לתרגיל ארבע תשובות, ושלוש מהן שגויות. בחרו את הנכונה, ואחר כך מצאו מה הטעות בכל תשובה שגויה.',
  pick: 'בחרו את התשובה הנכונה',
  name: 'מה הטעות בכל תשובה שגויה?',
  win: 'כל הכבוד!',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
};
export const countLine = (n) => (n === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${n} תרגילים`);
