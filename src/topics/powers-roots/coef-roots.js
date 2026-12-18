/* "מקדמים וריבוע" (qtypes pr-4-3-b), tab "תרגול נוסף" of chapter "4. שורשים" (unit "ג. פעולות עם שורשים").
   Roots with coefficients: the square of a√b, and products a√b · c√b and a√b · c√d (b·d a square). The result is a
   whole number; the student types it. Pure logic, no React. Screen: ./RootSteps.jsx (via ./CoefRoots.jsx).
   Tests: node --test src/topics/powers-roots/coef-roots.test.mjs
     SQ   (a√b)² = a²·b           a 2–7, b ∈ B_LIST
     SAME a√b · c√b = a·c·b       a, c 2–6
     PAIR a√b · c√d = a·c·√(b·d)  (b, d) from PAIRS (either order), a, c 2–5
   Kinds by a bag of 3 (one third each); the same item never twice within 10 of its kind.
   SQ with a = 2: 2·a·b = a²·b, so "doubling instead of squaring" gives the right number there (it is right). */
import { sp, readInt, bagOf, BASE_TEXT, countLine } from './root-typed.js';

export const B_LIST = [2, 3, 5, 6, 7, 10, 11];
export const PAIRS = [[2, 8], [2, 18], [3, 12], [3, 27], [5, 20], [2, 32]];
export const KINDS = ['SQ', 'SAME', 'PAIR'];
export const LABEL = { // step names in the answer stats
  SQ: 'מספר כפול שורש, בריבוע',
  SAME: 'כפל עם מקדמים, אותו שורש',
  PAIR: 'כפל עם מקדמים, שורשים שונים',
};
export const TEXT = {
  ...BASE_TEXT,
  title: 'מקדמים וריבוע',
  intro: 'חשבו וכתבו את התוצאה. היא מספר שלם.',
  int: 'כתבו מספר שלם.',
};
export { countLine };
const RULE = 'כופלים מקדם במקדם ושורש בשורש.';

export function items(kind) {
  const out = [];
  if (kind === 'SQ') { for (let a = 2; a <= 7; a++) for (const b of B_LIST) out.push({ kind, a, b, N: a * a * b }); }
  else if (kind === 'SAME') { for (let a = 2; a <= 6; a++) for (let c = 2; c <= 6; c++) for (const b of B_LIST) out.push({ kind, a, c, b, N: a * c * b }); }
  else {
    for (const [x, y] of PAIRS) for (const [b, d] of [[x, y], [y, x]]) for (let a = 2; a <= 5; a++) for (let c = 2; c <= 5; c++) {
      const s = Math.round(Math.sqrt(b * d));
      out.push({ kind, a, c, b, d, s, N: a * c * s });
    }
  }
  return out;
}

export function question(it) {
  if (it.kind === 'SQ') return `(${it.a}√${it.b})^2`;
  if (it.kind === 'SAME') return `${it.a}√${it.b} · ${it.c}√${it.b}`;
  return `${it.a}√${it.b} · ${it.c}√${it.d}`;
}
const sayQ = (it) => {
  if (it.kind === 'SQ') return `${it.a} שורש ${it.b}, בריבוע`;
  return `${it.a} שורש ${it.b} כפול ${it.c} שורש ${it.kind === 'SAME' ? it.b : it.d}`;
};
/** √b · √d = …, the roots part */
const rootsPart = (it) => (it.kind === 'SAME' ? `√${it.b} · √${it.b} = ${it.b}` : `√${it.b} · √${it.d} = √${it.b * it.d} = ${it.s}`);

export function solvedLine(it) {
  const { a, b, c, N } = it;
  if (it.kind === 'SQ') return `${question(it)} = ${a}^2 · (√${b})^2 = ${a * a} · ${b} = ${N}`;
  if (it.kind === 'SAME') return `${question(it)} = ${a} · ${c} · √${b} · √${b} = ${a * c} · ${b} = ${N}`;
  return `${question(it)} = ${a} · ${c} · √(${b} · ${it.d}) = ${a * c} · √${b * it.d} = ${a * c} · ${it.s} = ${N}`;
}
export const lesson = (it) => `${it.kind === 'SQ' ? 'גם המקדם עולה בריבוע, וגם השורש' : RULE.replace(/\.$/, '')}: [[${sp(solvedLine(it))}]]`;

/** { empty } | { note } | { ok } | { msg } */
export function check(it, vals, before = 0) {
  const v = readInt(vals[0]);
  if (v === '') return { empty: true };
  if (Number.isNaN(v) || v < 0) return { note: TEXT.int };
  const { a, b, c, N } = it;
  if (v === N) return { ok: true };
  let msg;
  if (it.kind === 'SQ') {
    if (v === a * b) msg = `העליתם בריבוע רק את [[√${b}]]. גם המקדם [[${a}]] עולה בריבוע.`;
    else if (v === a * a * b * b) msg = `[[${sp(`(√${b})^2 = ${b}`)}]], ולא [[${b * b}]].`;
    else msg = `[[${sp(`(${a}√${b})^2 = ${a}√${b} · ${a}√${b}`)}]]: ${RULE}`;
    if (before >= 1) msg += ` בדקו: [[${sp(`(${a}√${b})^2 = ${a}^2 · (√${b})^2`)}]]`;
  } else {
    const inner = it.kind === 'SAME' ? b * b : b * it.d;
    if (v === a * c) msg = `שכחתם את השורשים: [[${sp(rootsPart(it))}]].`;
    else if (v === a * c * inner) msg = `[[${sp(rootsPart(it))}]], ולא [[${inner}]].`;
    else {
      const d2 = it.kind === 'SAME' ? b : it.d; // the split, without the values: the student finishes it
      msg = `${RULE} [[${sp(`${a}√${b} · ${c}√${d2} = ${a} · ${c} · √${b} · √${d2}`)}]]`;
    }
    if (before >= 1) msg += ` המקדמים: [[${sp(`${a} · ${c} = ${a * c}`)}]]`;
  }
  return { msg };
}

let serial = 0;
export function cardOf(it) {
  serial += 1;
  return {
    key: `cr${serial}`,
    it,
    lesson: lesson(it),
    steps: [{
      label: LABEL[it.kind],
      row: [{ t: 'm', s: `${question(it)} =` }, { t: 'in', wide: true, aria: sayQ(it) }],
      check: (vals, before) => check(it, vals, before),
      solved: solvedLine(it),
    }],
  };
}

export function makeDeck(r = Math.random) {
  const pools = Object.fromEntries(KINDS.map((k) => [k, items(k)]));
  const seen = Object.fromEntries(KINDS.map((k) => [k, []]));
  const nextKind = bagOf(KINDS, r);
  return () => {
    const kind = nextKind();
    const pool = pools[kind].filter((x) => !seen[kind].includes(x));
    const it = pool[Math.floor(r() * pool.length)];
    seen[kind].push(it);
    if (seen[kind].length > 10) seen[kind].shift();
    return cardOf(it);
  };
}
