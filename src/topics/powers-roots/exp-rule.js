/* "כופלים, מחברים או מחסרים?" (qtypes pr-3-2-e), tab "תרגול נוסף" of chapter "3. פרמטרי" (unit "ב. חזקה של חזקה + כפל").
   A sprint round (./sprint-core.js, screen ./Sprint.jsx): ten expressions of ONE letter; for each, pick what you do
   with the exponents. Pure logic. Tests: node --test src/topics/powers-roots/exp-rule.test.mjs
   Math is the M syntax (src/topics/new/rich.jsx): "^n" raised ("^{12}" when longer), "{a|b}" a fraction.

   Forms (v = the card's letter; a ≠ b; powers of a power 2–6 by 2–4, products 2–7, quotients 3–9 over 2–7):
     כופלים (0)  PP (v^a)^b            PK (k·v^a)^b, k 2–3, b 2–3
     מחברים (1)  MU v^a · v^b          MK k·v^a · m·v^b
     מחסרים (2)  DV v^a ÷ v^b          FR {v^a|v^b}           FK {k·v^a|m·v^b}   (a > b, m divides k)
   Traps (2–3 per round, so one symbol never gives the answer away; Fable review 2026-12-18):
     מחברים      M1 v^a · v  or  v · v^a (a hidden exponent 1)      PB (v^a) · (v^b) (brackets that are not a power)
     מחסרים      D1 v^a ÷ v              F1 {v^a|v}                 (a 3–9, hidden exponent 1)
   One letter per card, so every card has exactly one rule. A coefficient shows up in all three answers. */
import { dealRound, longestRun, ROUND } from './sprint-core.js';

export const LETTERS = ['x', 'y', 'a', 'b'];
export const CHOICES = ['כופלים', 'מחברים', 'מחסרים'];
export const FORMS = { 0: ['PP', 'PK'], 1: ['MU', 'MK'], 2: ['DV', 'FR', 'FK'] };
export const TRAPS = { 1: ['M1', 'PB'], 2: ['D1', 'F1'] };
export const HIDDEN_ONE = new Set(['M1', 'D1', 'F1']);
const NB = ' ';
const sp = (s) => String(s).replace(/ /g, NB);
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, a) => a[Math.floor(r() * a.length)];
const ex = (e) => (String(e).length > 1 ? `{${e}}` : String(e));
const pw = (v, e) => (e === 1 ? v : `${v}^${ex(e)}`); // a result x^1 is written x
const co = (k, rest) => (k === 1 ? rest : `${k}${rest}`);

/** one card of a form: { key, math, answer, form, v, a, b, k, m, res } (res = the simplified result, math) */
export function card(form, v, a, b, k = 1, m = 1) {
  let math; let res; let answer;
  switch (form) {
    case 'PP': answer = 0; math = `(${pw(v, a)})^${ex(b)}`; res = pw(v, a * b); break;
    case 'PK': answer = 0; math = `(${co(k, pw(v, a))})^${ex(b)}`; res = co(k ** b, pw(v, a * b)); break;
    case 'MU': answer = 1; math = `${pw(v, a)} · ${pw(v, b)}`; res = pw(v, a + b); break;
    case 'MK': answer = 1; math = `${co(k, pw(v, a))} · ${co(m, pw(v, b))}`; res = co(k * m, pw(v, a + b)); break;
    case 'DV': answer = 2; math = `${pw(v, a)} ÷ ${pw(v, b)}`; res = pw(v, a - b); break;
    case 'FR': answer = 2; math = `{${pw(v, a)}|${pw(v, b)}}`; res = pw(v, a - b); break;
    case 'M1': answer = 1; math = a === 1 ? `${v} · ${pw(v, b)}` : `${pw(v, a)} · ${v}`; res = pw(v, a + b); break;
    case 'PB': answer = 1; math = `(${pw(v, a)}) · (${pw(v, b)})`; res = pw(v, a + b); break;
    case 'D1': answer = 2; math = `${pw(v, a)} ÷ ${v}`; res = pw(v, a - b); break;
    case 'F1': answer = 2; math = `{${pw(v, a)}|${v}}`; res = pw(v, a - b); break;
    case 'FK': answer = 2; math = `{${co(k, pw(v, a))}|${co(m, pw(v, b))}}`; res = co(k / m, pw(v, a - b)); break;
    default: throw new Error(form);
  }
  return { key: math, math: sp(math), answer, form, v, a, b, k, m, res };
}

/** a random card with the given answer (`trap`: one of the trap forms; answers 1 and 2 only) */
export function draw(r, ans, trap = false) {
  const form = pick(r, trap && TRAPS[ans] ? TRAPS[ans] : FORMS[ans]);
  const v = pick(r, LETTERS);
  if (form === 'M1') { const e = ri(r, 2, 7); return r() < 0.5 ? card(form, v, e, 1) : card(form, v, 1, e); }
  if (form === 'D1' || form === 'F1') return card(form, v, ri(r, 3, 9), 1);
  for (;;) {
    if (form === 'PB') { const a = ri(r, 2, 7); const b = ri(r, 2, 7); if (a !== b) return card(form, v, a, b); continue; }
    if (form === 'PP') { const a = ri(r, 2, 6); const b = ri(r, 2, 4); if (a !== b) return card(form, v, a, b); continue; }
    if (form === 'PK') { const a = ri(r, 2, 5); const b = ri(r, 2, 3); if (a !== b) return card(form, v, a, b, ri(r, 2, 3)); continue; }
    if (form === 'MU' || form === 'MK') {
      const a = ri(r, 2, 7); const b = ri(r, 2, 7);
      if (a === b) continue;
      return form === 'MU' ? card(form, v, a, b) : card(form, v, a, b, ri(r, 2, 5), ri(r, 2, 5));
    }
    const a = ri(r, 3, 9); const b = ri(r, 2, 7);
    if (a <= b) continue;
    if (form === 'FK') { const m = ri(r, 2, 4); const q = ri(r, 2, 4); return card(form, v, a, b, m * q, m); }
    return card(form, v, a, b);
  }
}

/** the answers of a round: each 3 or 4 times */
function answerBag(r) {
  const bag = [0, 0, 0, 1, 1, 1, 2, 2, 2, ri(r, 0, 2)];
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  return bag;
}

/** 2 or 3 positions of the bag (answers 1 and 2 only) that get a trap form */
function trapSpots(r, bag) {
  const can = bag.map((a, i) => (a === 0 ? -1 : i)).filter((i) => i >= 0);
  for (let i = can.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [can[i], can[j]] = [can[j], can[i]]; }
  return new Set(can.slice(0, ri(r, 2, 3)));
}

/** a round of ten: no card twice, each answer 3–4 times, never 4 of the same answer in a row, 2–3 trap cards */
export function deal(r = Math.random) {
  let bag = answerBag(r);
  let traps = trapSpots(r, bag);
  return dealRound((rr, cards) => {
    if (cards.length === 0) { bag = answerBag(rr); traps = trapSpots(rr, bag); }
    return draw(rr, bag[cards.length], traps.has(cards.length));
  }, r, ROUND, (cards) => longestRun(cards) <= 3);
}

/** the wrong-tap message (counted, one line): the rule and the real result */
export function wrongText(c) {
  const eq = `[[${sp(`${c.key} = ${c.res}`)}]]`;
  const one = `[[${c.v}]] הוא [[${c.v}^1]]`;
  if (c.form === 'M1') return `לא, ${one}, ובכפל מחברים את המעריכים: ${eq}`;
  if (c.form === 'D1' || c.form === 'F1') return `לא, ${one}, ובחילוק מחסרים את המעריכים: ${eq}`;
  if (c.form === 'PB') return `לא, אין כאן חזקה של חזקה. בכפל מחברים את המעריכים: ${eq}`;
  if (c.answer === 0) return `לא, בחזקה של חזקה כופלים את המעריכים: ${eq}`;
  if (c.answer === 1) return `לא, בכפל מחברים את המעריכים: ${eq}`;
  return `לא, בחילוק מחסרים את המעריכים: ${eq}`;
}

/** the end card's line for a missed card: the full equality */
export const reveal = (c) => sp(`${c.key} = ${c.res}`);

export const TEXT = {
  title: 'כופלים, מחברים או מחסרים?',
  intro: 'עשרה ביטויים, אחד אחרי השני. לכל ביטוי בחרו מה עושים עם המעריכים: כופלים, מחברים או מחסרים.',
  label: 'מה עושים עם המעריכים?', // fixed: it is the step name in the answer stats
};
