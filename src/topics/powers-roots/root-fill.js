/* "מה היה בפנים?" (qtypes pr-5-1-e), tab "תרגול נוסף" of chapter "5. הכל יחד".
   Two templates with a root and two missing exponents a, b and the result v^T; each template has its own tiles
   2, 4, 6, 8, 10 (each at most once in it). Every filling that makes the equality true counts (checked by value).
   All tiles are even, so every root is of an even power and every exponent is whole (v > 0, said once on screen).
   A card = one "multiply" family and one "divide" family, in random order, with a reachable T ≥ 1.
   Pure logic, no React. Tests: node --test src/topics/powers-roots/root-fill.test.mjs
   Text convention: math inside Hebrew is [[…]] (M syntax). No full stop right after math. */
import { T, fillings } from './tile-template-core.js';

export const TILES = [2, 4, 6, 8, 10];
export const LETTERS = ['x', 'a', 'y', 'm'];

const ex = (e) => (String(e).length > 1 || e < 0 ? `{${e}}` : String(e));
/** v^e in M syntax (1 → v, 0 → v^0) */
export const pw = (v, e) => (e === 1 ? v : `${v}^${ex(e)}`);
const S = (k, name) => T.slot(k, true, name);
const A = 'המעריך הראשון', B = 'המעריך השני';

/* each family: its look (tokens, the M string for messages) and the exponent it makes (val) and the steps */
export const FAMS = {
  RM: { op: 'mul', val: (a, b) => a / 2 + b,
    toks: (v) => [T.root([T.v(v), S(0, A)]), T.tx('·'), T.v(v), S(1, B)],
    show: (v, a, b) => `√(${pw(v, a)}) · ${pw(v, b)}`,
    mid: (v, a, b) => `${pw(v, a / 2)} · ${pw(v, b)}` },
  PM: { op: 'mul', val: (a, b) => a / 2 + b,
    toks: (v) => [T.tx('('), T.root([T.v(v)]), T.tx(')'), S(0, A), T.tx('·'), T.v(v), S(1, B)],
    show: (v, a, b) => `(√${v})^${ex(a)} · ${pw(v, b)}`,
    mid: (v, a, b) => `${pw(v, a / 2)} · ${pw(v, b)}` },
  RS: { op: 'mul', val: (a, b) => (a + b) / 2,
    toks: (v) => [T.root([T.v(v), S(0, A), T.tx('·'), T.v(v), S(1, B)])],
    show: (v, a, b) => `√(${pw(v, a)} · ${pw(v, b)})`,
    mid: (v, a, b) => `√(${pw(v, a + b)})` },
  RR: { op: 'mul', val: (a, b) => (a + b) / 2,
    toks: (v) => [T.root([T.v(v), S(0, A)]), T.tx('·'), T.root([T.v(v), S(1, B)])],
    show: (v, a, b) => `√(${pw(v, a)}) · √(${pw(v, b)})`,
    mid: (v, a, b) => `${pw(v, a / 2)} · ${pw(v, b / 2)}` },
  RD: { op: 'div', val: (a, b) => a / 2 - b,
    toks: (v) => [T.root([T.v(v), S(0, A)]), T.tx('÷'), T.v(v), S(1, B)],
    show: (v, a, b) => `√(${pw(v, a)}) ÷ ${pw(v, b)}`,
    mid: (v, a, b) => `${pw(v, a / 2)} ÷ ${pw(v, b)}` },
  PD: { op: 'div', val: (a, b) => a / 2 - b,
    toks: (v) => [T.tx('('), T.root([T.v(v)]), T.tx(')'), S(0, A), T.tx('÷'), T.v(v), S(1, B)],
    show: (v, a, b) => `(√${v})^${ex(a)} ÷ ${pw(v, b)}`,
    mid: (v, a, b) => `${pw(v, a / 2)} ÷ ${pw(v, b)}` },
  RQ: { op: 'div', val: (a, b) => (a - b) / 2,
    toks: (v) => [T.root([T.v(v), S(0, A), T.tx('÷'), T.v(v), S(1, B)])],
    show: (v, a, b) => `√(${pw(v, a)} ÷ ${pw(v, b)})`,
    mid: (v, a, b) => `√(${pw(v, a - b)})` },
  XR: { op: 'div', val: (a, b) => a - b / 2,
    toks: (v) => [T.v(v), S(0, A), T.tx('÷'), T.root([T.v(v), S(1, B)])],
    show: (v, a, b) => `${pw(v, a)} ÷ √(${pw(v, b)})`,
    mid: (v, a, b) => `${pw(v, a)} ÷ ${pw(v, b / 2)}` },
};
export const MUL = ['RM', 'PM', 'RS', 'RR'];
export const DIV = ['RD', 'PD', 'RQ', 'XR'];

/** the T's a family can reach with two different tiles (T ≥ 1), with their solutions */
export function reach(fam) {
  const out = new Map();
  for (const [a, b] of fillings(TILES, 2)) {
    const t = FAMS[fam].val(a, b);
    if (t >= 1 && Number.isInteger(t)) { if (!out.has(t)) out.set(t, []); out.get(t).push([a, b]); }
  }
  return out;
}

const pick = (rand, a) => a[Math.floor(rand() * a.length) % a.length];

/** one template: { fam, T, toks, rhs (M), sols: [[a, b]] } */
export function makeTemplate(rand, fam, v) {
  const r = reach(fam);
  const t = pick(rand, [...r.keys()].sort((x, y) => x - y));
  return { fam, T: t, v, tiles: TILES.slice(), toks: [...FAMS[fam].toks(v), T.tx('='), T.m(pw(v, t))], rhs: pw(v, t), sols: r.get(t) };
}

/** a card: { v, temps: [two templates] } */
export function makeCard(rand = Math.random) {
  const v = pick(rand, LETTERS);
  const a = makeTemplate(rand, pick(rand, MUL), v), b = makeTemplate(rand, pick(rand, DIV), v);
  return { v, temps: rand() < 0.5 ? [a, b] : [b, a] };
}
export const cardKey = (c) => c.temps.map((t) => `${t.fam}${t.T}`).join('|');

export function makeDeck(rand = Math.random) {
  const seen = [];
  return () => {
    let c, g = 0;
    do c = makeCard(rand); while (seen.includes(cardKey(c)) && ++g < 60);
    seen.push(cardKey(c)); while (seen.length > 10) seen.shift();
    return c;
  };
}

export const holds = (tp, [a, b]) => a !== b && FAMS[tp.fam].val(a, b) === tp.T;

/** the steps of what the student built and the right side it should be: "√(x^8) · x^4 = x^4 · x^4 = x^8, ולא x^6" */
export function note(tp, [a, b]) {
  const f = FAMS[tp.fam];
  const got = f.val(a, b);
  return `[[${f.show(tp.v, a, b)} = ${f.mid(tp.v, a, b)} = ${pw(tp.v, got)}]], ולא [[${tp.rhs}]]`;
}

/** the closing lines: the rule, then another filling that is also right (when a template has one).
    used[k] = the filling shown or built in template k */
const SYM = ['RS', 'RR'];
export function lesson(card, used) {
  const v = card.v;
  const out = [`שורש מחלק את המעריך ב-2: [[√(${pw(v, 8)}) = ${pw(v, 4)}]], ו-[[(√${v})^6 = ${pw(v, 3)}]]`];
  for (let k = 0; k < card.temps.length; k++) {
    const t = card.temps[k];
    const mine = used && used[k] ? used[k].join() : '';
    const same = (s) => s.join() === mine || (SYM.includes(t.fam) && s.slice().reverse().join() === mine);
    const alt = t.sols.find((s) => !same(s));
    if (alt) { out.push(`גם [[${FAMS[t.fam].show(v, alt[0], alt[1])} = ${t.rhs}]] נכון`); break; }
  }
  return out;
}

export const TEXT = {
  title: 'מה היה בפנים?',
  intro: 'גררו אריחים למקומות הריקים, או לחצו על אריח ואז על מקום, כך ששני השוויונות יתקיימו. בכל תבנית כל אריח משמש פעם אחת לכל היותר.',
  note: (v) => `בכל התבניות כאן [[${v}]] הוא מספר חיובי`,
  label: 'השלימו את המעריכים',
  fill: 'השלימו את שני המקומות בכל שוויון',
  check: 'בדיקה',
  show: 'הצגת התשובה',
  wrong: (n) => (n === 2 ? 'שני השוויונות לא מתקיימים' : 'השוויון המסומן לא מתקיים'),
  win: 'כל הכבוד! שני השוויונות מתקיימים',
  next: 'תרגיל חדש',
  other: 'תרגיל אחר',
  tray: 'אריחי המעריכים',
};
