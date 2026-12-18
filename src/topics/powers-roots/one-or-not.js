/* "אחד או לא אחד?" (qtypes pr-3-5-f), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "ה. חזקה אפס").
   A sprint round (./sprint-core.js, screen ./Sprint.jsx): ten expressions; for each pick "שווה 1" or "לא שווה 1".
   Pure logic. Tests: node --test src/topics/powers-roots/one-or-not.test.mjs
   Every letter here is a number greater than 1 (said once under the intro): then no "≠ 1" card is ever 1. "-" is drawn as a real minus by M.

   = 1 (answer 0)                       ≠ 1 (answer 1; `val` = what it equals)
   E1 (k·v^a·w)^0                       N1 k·v^0 → k            N2 v^0 + w^0 → 2       N3 −k^0 → −1
   E2 v^a ÷ v^a    E3 {v^a|v^a}         N4 k^0·v → v            N5 v^1 → v             N6 k·(v^a)^0 → k
   E4 (−k)^0       E5 (v + w)^0         N7 v^0 − w^0 → 0       N8 v^(a+2) ÷ v^a → v^2   N9 v^0 · w → w      N10 {v^(a+1)|v^a} → v
   N11 −(v^a)^0 → −1   (N8–N10 against "has · or ÷ means 1", N11 against "ends with )^0 means 1")
   E6 v^0 · w^0    E7 (v^a)^0    E8 (v^0)^a    E9 k^0 · v^0    E10 k^a ÷ k^a    E11 (v^a + k)^0
   (E9–E11 drawn more often, so "starts with a number" / "has a +" are not giveaways: test)
   A round: five of each, shuffled, never 4 of the same answer in a row, no card twice. */
import { dealRound, longestRun, ROUND } from './sprint-core.js';

export const PAIRS = [['x', 'y'], ['a', 'b']];
export const CHOICES = ['שווה 1', 'לא שווה 1'];
export const ONE = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11'];
export const NOT = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9', 'N10', 'N11'];
const NB = ' ';
const sp = (s) => String(s).replace(/ /g, NB);
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];

/** one card: { key, math, answer, t, v, w, k, a, val } (val = the value as math; '1' for the "= 1" cards) */
export function card(t, v, w, k, a) {
  let math; let val = '1'; let answer = 0;
  switch (t) {
    case 'E1': math = `(${k}${v}^${a}${w})^0`; break;
    case 'E2': math = `${v}^${a} ÷ ${v}^${a}`; break;
    case 'E3': math = `{${v}^${a}|${v}^${a}}`; break;
    case 'E4': math = `(-${k})^0`; break;
    case 'E5': math = `(${v} + ${w})^0`; break;
    case 'E6': math = `${v}^0 · ${w}^0`; break;
    case 'E7': math = `(${v}^${a})^0`; break;
    case 'E8': math = `(${v}^0)^${a}`; break;
    case 'E9': math = `${k}^0 · ${v}^0`; break;
    case 'E10': math = `${k}^${a} ÷ ${k}^${a}`; break;
    case 'E11': math = `(${v}^${a} + ${k})^0`; break;
    case 'N1': answer = 1; math = `${k}${v}^0`; val = String(k); break;
    case 'N2': answer = 1; math = `${v}^0 + ${w}^0`; val = '2'; break;
    case 'N3': answer = 1; math = `-${k}^0`; val = '-1'; break;
    case 'N4': answer = 1; math = `${k}^0 · ${v}`; val = v; break;
    case 'N5': answer = 1; math = `${v}^1`; val = v; break;
    case 'N6': answer = 1; math = `${k}(${v}^${a})^0`; val = String(k); break;
    case 'N7': answer = 1; math = `${v}^0 - ${w}^0`; val = '0'; break;
    case 'N8': answer = 1; math = `${v}^${a + 2} ÷ ${v}^${a}`; val = `${v}^2`; break;
    case 'N9': answer = 1; math = `${v}^0 · ${w}`; val = w; break;
    case 'N10': answer = 1; math = `{${v}^${a + 1}|${v}^${a}}`; val = v; break;
    case 'N11': answer = 1; math = `-(${v}^${a})^0`; val = '-1'; break;
    default: throw new Error(t);
  }
  return { key: math, math: sp(math), answer, t, v, w, k, a, val };
}

export function draw(r, ans) {
  const t = pick(r, ans === 0 ? [...ONE, 'E9', 'E10', 'E11'] : NOT);
  const [v, w] = pick(r, PAIRS);
  return card(t, v, w, ri(r, 2, 9), ri(r, 2, 7));
}

/** a round of ten: five "= 1", five "≠ 1", never 4 of the same answer in a row, no card twice */
export function deal(r = Math.random) {
  let bag = [];
  const shuffle = (rr) => {
    bag = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  };
  return dealRound((rr, cards) => {
    if (cards.length === 0) shuffle(rr);
    return draw(rr, bag[cards.length]);
  }, r, ROUND, (cards) => longestRun(cards) <= 3);
}

/** the wrong-tap message (counted, one line): what it equals and why */
export function wrongText(c) {
  const { v, w, k, a } = c;
  switch (c.t) {
    case 'E1': return 'לא: שווה 1, כי כל מה שבתוך הסוגריים בחזקת 0';
    case 'E2': case 'E3': case 'E10': return 'לא: שווה 1, כי כל מספר (שאינו 0) חלקי עצמו שווה 1';
    case 'E4': return 'לא: שווה 1, כי המינוס בתוך הסוגריים, וכל הסוגריים בחזקת 0';
    case 'E5': case 'E11': return 'לא: שווה 1, כי כל הסוגריים בחזקת 0';
    case 'E6': return `לא: שווה 1, כי [[${sp('1 · 1 = 1')}]]`;
    case 'E7': return `לא: שווה 1, כי [[${sp(`(${v}^${a})^0 = ${v}^0 = 1`)}]]`;
    case 'E8': return `לא: שווה 1, כי [[${sp(`${v}^0 = 1`)}]] ו-[[${sp(`1^${a} = 1`)}]]`;
    case 'E9': return `לא: שווה 1, כי גם המספר וגם [[${v}]] בחזקת 0: [[${sp('1 · 1 = 1')}]]`;
    case 'N1': return `לא: שווה ${k}, כי רק [[${v}]] בחזקת 0: [[${sp(`${k} · 1 = ${k}`)}]]`;
    case 'N2': return `לא: שווה 2, כי [[${sp(`${v}^0 + ${w}^0 = 1 + 1 = 2`)}]]`;
    case 'N3': return `לא: שווה [[-1]], כי החזקה רק על ה-${k}, והמינוס נשאר בחוץ`;
    case 'N4': return `לא: שווה [[${v}]], כי [[${sp(`${k}^0 = 1`)}]] ו-[[${sp(`1 · ${v} = ${v}`)}]]`;
    case 'N5': return `לא: שווה [[${v}]], כי המעריך הוא 1 ולא 0`;
    case 'N6': return `לא: שווה ${k}, כי רק הסוגריים בחזקת 0: [[${sp(`${k} · 1 = ${k}`)}]]`;
    case 'N7': return `לא: שווה 0, כי [[${sp(`${v}^0 - ${w}^0 = 1 - 1 = 0`)}]]`;
    case 'N8': return `לא: שווה [[${v}^2]], כי המעריכים שונים: [[${sp(`${a + 2} - ${a} = 2`)}]]`;
    case 'N9': return `לא: שווה [[${w}]], כי רק [[${v}]] בחזקת 0: [[${sp(`1 · ${w} = ${w}`)}]]`;
    case 'N10': return `לא: שווה [[${v}]], כי המעריכים שונים: [[${sp(`${a + 1} - ${a} = 1`)}]]`;
    case 'N11': return `לא: שווה [[-1]], כי המינוס מחוץ לסוגריים, והוא נשאר`;
    default: return '';
  }
}

/** the end card's line for a missed card */
export const reveal = (c) => sp(`${c.key} = ${c.val}`);

export const TEXT = {
  title: 'אחד או לא אחד?',
  intro: 'עשרה ביטויים, אחד אחרי השני. לכל ביטוי בחרו: שווה 1, או לא שווה 1.',
  note: 'בכל הביטויים כאן האותיות הן מספרים גדולים מ-1', // so x^1, 5^0 · x, x^4 ÷ x^3 … are never 1 (Fable review)
  label: 'שווה 1 או לא שווה 1?', // fixed: it is the step name in the answer stats
};
