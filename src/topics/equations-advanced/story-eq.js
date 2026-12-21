/* "סיפור ומשוואה" (qtypes ea-4-1-c), chapter "4 — לינארית עם מכנה", unit "שבר פשוט"; UI ./StoryEq.jsx.
   Two parts 1/a, 1/b of a whole x (a ≠ b from 2, 3, 4, 5, 6, 8, 10; 1/a + 1/b < 1 and ≠ 1/2, else a wrong equation would
   have the same solution). x = a multiple of L: ≤ 40 in the class story, ≤ 60 in the others. Step 1 the equation (4 options),
   step 2 the equation × L (Slots), step 3 x.
   Kinds (bag 1 : 1): REST "… and N without" → {x|a} + {x|b} + N = x; TOGETHER "both together M" → … = M.
   Options, balanced 2 × 2 and shuffled: {x|a} or ax × "+ N = x" or "= N", so no half is in the majority. 4 stories (bag).
   His own card (רבע, שליש, 10 בלי חוג → 24) is dealt once among the first 8. x = L on at most ~20%.
   Shortcuts (test): an option 25%; "ends like REST" 50%. Pure logic. Tests: node --test src/topics/equations-advanced/story-eq.test.mjs */
import { num, term } from '../new/core.js';
import { pick, shuffle, bag, deckOf, withFixed, lcm, notMult, mulMsgs, slotBoxes, oneX, POS_WHOLE } from './more-kit.js';

export const TEXT = {
  title: 'סיפור ומשוואה', label1: '1. המשוואה', label2: '2. כופלים', label3: '3. הפתרון',
};
export const DENS = [2, 3, 4, 5, 6, 8, 10];
export const WORDS = { 2: 'חצי', 3: 'שליש', 4: 'רבע', 5: 'חמישית', 6: 'שישית', 8: 'שמינית', 10: 'עשירית' };
/** a part as a subject: חצי, שליש, רבע … הוא; חמישית, שישית, שמינית, עשירית … היא */
export const itIs = (d) => (d >= 5 ? 'היא' : 'הוא');
export const KINDS = ['REST', 'TOGETHER'];
/* text(kind, first part, second part, N) → the story; of: "of the whole"; many: the things counted;
   restWrong / togWrong: the message for the wrong ending; whole: the unknown in words */
export const STORIES = {
  class: {
    max: 40, of: 'מהכיתה', many: 'תלמידים', whole: 'מספר התלמידים בכיתה', all: 'כל הכיתה', bigger: 'מכל הכיתה',
    text: (k, p, q, N) => (k === 'REST'
      ? `${p} מתלמידי הכיתה בחוג ספורט, ${q} בחוג מוזיקה ו-[[${N}]] תלמידים בלי חוג.`
      : `${p} מתלמידי הכיתה בחוג ספורט ו${q} בחוג מוזיקה, ובשני החוגים יחד [[${N}]] תלמידים.`),
    one: 'כל תלמיד נמצא בחוג אחד לכל היותר.', ask: 'כמה תלמידים בכיתה?',
    restWrong: (N) => `[[${N}]] הם התלמידים שבלי חוג, לא אלה שבחוגים`, togWrong: (N) => `[[${N}]] הם כבר התלמידים שבשני החוגים`,
  },
  coins: {
    max: 60, of: 'מהמטבעות', many: 'מטבעות', whole: 'מספר המטבעות באוסף', all: 'כל האוסף', bigger: 'מכל האוסף',
    text: (k, p, q, N) => (k === 'REST'
      ? `באוסף של נועה ${p} מהמטבעות מישראל, ${q} מארצות הברית ו-[[${N}]] מטבעות ממדינות אחרות.`
      : `באוסף של נועה ${p} מהמטבעות מישראל ו${q} מארצות הברית, ומשתי המדינות יחד [[${N}]] מטבעות.`),
    one: 'כל מטבע הוא ממדינה אחת.', ask: 'כמה מטבעות באוסף?',
    restWrong: (N) => `[[${N}]] הם המטבעות ממדינות אחרות, לא אלה מישראל ומארצות הברית`, togWrong: (N) => `[[${N}]] הם כבר המטבעות משתי המדינות`,
  },
  beads: {
    max: 60, of: 'מהחרוזים', many: 'חרוזים', whole: 'מספר החרוזים בשרשרת', all: 'כל השרשרת', bigger: 'מכל השרשרת',
    text: (k, p, q, N) => (k === 'REST'
      ? `בשרשרת ${p} מהחרוזים אדומים, ${q} כחולים ו-[[${N}]] חרוזים לבנים.`
      : `בשרשרת ${p} מהחרוזים אדומים ו${q} כחולים, ויש בה [[${N}]] חרוזים אדומים וכחולים יחד.`),
    one: 'כל חרוז הוא בצבע אחד.', ask: 'כמה חרוזים בשרשרת?',
    restWrong: (N) => `[[${N}]] הם החרוזים הלבנים, לא האדומים והכחולים`, togWrong: (N) => `[[${N}]] הם כבר החרוזים האדומים והכחולים`,
  },
  books: {
    max: 60, of: 'מהספרים', many: 'ספרים', whole: 'מספר הספרים על המדף', all: 'כל הספרים', bigger: 'ממספר כל הספרים',
    text: (k, p, q, N) => (k === 'REST'
      ? `על המדף ${p} מהספרים הם ספרי הרפתקאות, ${q} ספרי מדע ו-[[${N}]] ספרי שירה.`
      : `על המדף ${p} מהספרים הם ספרי הרפתקאות ו${q} ספרי מדע, ומשני הסוגים יחד [[${N}]] ספרים.`),
    one: 'כל ספר הוא מסוג אחד.', ask: 'כמה ספרים על המדף?',
    restWrong: (N) => `[[${N}]] הם ספרי השירה, לא ספרי ההרפתקאות והמדע`, togWrong: (N) => `[[${N}]] הם כבר ספרי ההרפתקאות והמדע`,
  },
};
export const PAIRS = DENS.flatMap((a) => DENS.filter((b) => b !== a && a + b < a * b && 2 * (a + b) !== a * b).map((b) => ({ a, b, L: lcm(a, b) })));

function build(p, kind, story, x, order, key) {
  const { a, b, L } = p, S = STORIES[story], parts = x / a + x / b, c = kind === 'REST' ? x - parts : parts;
  const F = `{x|${a}} + {x|${b}}`, K = `${a}x + ${b}x`;
  const o = { FR: `${F} + ${c} = x`, FT: `${F} = ${c}`, KR: `${K} + ${c} = x`, KT: `${K} = ${c}` };
  const m = `${term(L / a, 'x')} + ${term(L / b, 'x')}`;
  return {
    key, a, b, L, kind, story, x, c, sig: `${kind}|${story}|${a}|${b}|${x}`,
    text: `${S.text(kind, WORDS[a], WORDS[b], c)} ${S.one} ${S.ask}`,
    opts: order.map((k) => ({ key: k, text: `[[${o[k]}]]` })), right: kind === 'REST' ? 'FR' : 'FT',
    parts: kind === 'REST' ? ['א', 'x + ', 'ב', 'x + ', 'ג', ` = ${L}x`] : ['א', 'x + ', 'ב', 'x = ', 'ג'],
    mult: kind === 'REST' ? `${m} + ${c * L} = ${L}x` : `${m} = ${c * L}`,
  };
}
const ORDER = ['FR', 'FT', 'KR', 'KT'];
export function make(r = Math.random, kind = 'REST|class', key = 's1') {
  const [k, story] = kind.split('|');
  for (let t = 0; t < 600; t++) {
    const p = pick(r, PAIRS), n = Math.floor(STORIES[story].max / p.L);
    if (n < 1) continue;
    const x = p.L * (1 + Math.floor(r() * n)), parts = x / p.a + x / p.b, c = k === 'REST' ? x - parts : parts;
    if (c < 2 || (x === p.L && r() < 0.75)) continue;
    return build(p, k, story, x, shuffle(r, ORDER), key);
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build({ a: 4, b: 3, L: 12 }, 'REST', 'class', 24, ['KR', 'FT', 'FR', 'KT'], key)];
export function makeDeck(r = Math.random) {
  const nk = bag(r, KINDS, [1, 1]), ns = bag(r, Object.keys(STORIES));
  return withFixed(r, deckOf(r, () => `${nk()}|${ns()}`, make, 's'), FIXED);
}

/* step 1 */
export const ask1 = (it) => `[[x]] הוא ${STORIES[it.story].whole}. איזו משוואה מתאימה?`;
export const why1 = (it) => (it.kind === 'REST' ? `שני החלקים ועוד [[${it.c}]] הם יחד ${STORIES[it.story].all}` : `שני החלקים הם יחד [[${it.c}]] ${STORIES[it.story].many}`);
export function wrong1(it, said) {
  const S = STORIES[it.story];
  if (said[0] === 'K') return `${WORDS[it.a]} ${S.of} ${itIs(it.a)} [[{x|${it.a}}]], ו-[[${it.a}x]] גדול ${S.bigger}`;
  return it.kind === 'REST' ? S.restWrong(it.c) : S.togWrong(it.c);
}
/* step 2 */
export const line2 = (it) => `כופלים את שני האגפים ב-[[${it.L}]]:`;
export const check2 = (it, vals) => slotBoxes([it.L / it.a, it.L / it.b, it.c * it.L], vals, (vs) => mulMsgs(it, vs));
export const solved2 = (it) => `[[${it.mult}]]`;
/* step 3 */
export function msg3(it, v) {
  const S = STORIES[it.story];
  if (!Number.isInteger(v)) return `${S.whole} הוא מספר שלם`;
  if (v <= 0) return POS_WHOLE;
  const nd = notMult(v, [it.a, it.b]);
  if (nd) { const d = v % it.a ? it.a : it.b; return `${nd}, ו${WORDS[d]} ${S.of} ${itIs(d)} מספר שלם`; }
  const p = v / it.a, q = v / it.b;
  return it.kind === 'REST'
    ? `עם [[${v}]] ${S.many} מקבלים [[${p} + ${q} + ${it.c} = ${p + q + it.c}]], לא [[${v}]]`
    : `עם [[${v}]] ${S.many} מקבלים [[${p} + ${q} = ${p + q}]], לא [[${it.c}]]`;
}
export const check3 = (it, vals) => oneX(it.x, vals, (v) => msg3(it, v));
export const solved3 = (it) => `[[x = ${num(it.x)}]]`;
export function lesson(it) {
  const S = STORIES[it.story], p = it.x / it.a, q = it.x / it.b;
  const eq = it.kind === 'REST' ? `${p} + ${q} + ${it.c} = ${it.x}` : `${p} + ${q} = ${it.c}`;
  return `${S.whole} הוא [[${it.x}]], ובודקים בסיפור: ${WORDS[it.a]} הם [[${p}]] ו${WORDS[it.b]} הם [[${q}]], ואכן [[${eq}]]`;
}
