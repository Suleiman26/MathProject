/* "מכניסים לשורש" (qtypes pr-4-2-g), tab "תרגול נוסף" of chapter "4. שורשים" (unit "ב. פישוט שורשים").
   The reverse of simplifying: a√b written as one root; the student types the number under the root (a²·b).
   Pure logic, no React. Screen: ./RootSteps.jsx (via ./IntoRoot.jsx). Tests: node --test src/topics/powers-roots/into-root.test.mjs
   a 2–9, b square-free from B_LIST (so it is exactly the reverse of the unit's simplification), a²·b ≤ 300. */
import { sp, readInt, deckOf, BASE_TEXT, countLine } from './root-typed.js';

export const B_LIST = [2, 3, 5, 6, 7, 10, 11];
export const LABEL = 'מכניסים לשורש'; // the step name in the answer stats
export const TEXT = {
  ...BASE_TEXT,
  title: 'מכניסים לשורש',
  intro: 'כתבו את המספר כשורש אחד: מה המספר שבתוך השורש?',
  int: 'כתבו מספר שלם.',
  pos: 'המספר שבתוך השורש כאן הוא מספר שלם חיובי.',
};
export { countLine };

export function items() {
  const out = [];
  for (let a = 2; a <= 9; a++) for (const b of B_LIST) if (a * a * b <= 300) out.push({ a, b, s: a * a, N: a * a * b });
  return out;
}

export const solvedLine = (it) => `${it.a}√${it.b} = √${it.s} · √${it.b} = √${it.N}`;
export const lesson = (it) => `[[${sp(`${it.a}√${it.b} = √${it.s} · √${it.b} = √(${it.s} · ${it.b}) = √${it.N}`)}]]. את [[${it.a}]] מכניסים לשורש כ-[[${sp(`${it.a}^2 = ${it.s}`)}]].`;

/** { empty } | { note } | { ok } | { msg } */
export function check(it, vals, before = 0) {
  const v = readInt(vals[0]);
  if (v === '') return { empty: true };
  if (Number.isNaN(v)) return { note: TEXT.int };
  if (v < 0) return { note: TEXT.pos };
  const { a, b, s, N } = it;
  if (v === N) return { ok: true };
  let msg;
  if (v === a * b) msg = `כפלתם [[${sp(`${a} · ${b}`)}]]. אבל [[${a}]] נכנס לשורש בריבוע: [[${sp(`${a} = √${s}`)}]].`;
  else if (v === a + b || v === s + b) msg = `בתוך השורש כופלים, לא מחברים: [[${sp(`${a}√${b} = √${s} · √${b}`)}]].`;
  else if (v === s) msg = `שכחתם את [[${b}]]: גם הוא נשאר בתוך השורש.`;
  else msg = `[[√${v}]] ${v < N ? 'קטן' : 'גדול'} מ-[[${a}√${b}]].`;
  if (before >= 1) msg += ` בדקו: [[${sp(`(${a}√${b})^2 = ${a}^2 · ${b}`)}]].`;
  return { msg };
}

let serial = 0;
export function cardOf(it) {
  serial += 1;
  return {
    key: `ir${serial}`,
    it,
    lesson: lesson(it),
    steps: [{
      label: LABEL,
      row: [{ t: 'm', s: `${it.a}√${it.b} =` }, { t: 'root', parts: [{ t: 'in', aria: `${it.a} כפול שורש ${it.b} שווה לשורש של: המספר שבתוך השורש` }] }],
      check: (vals, before) => check(it, vals, before),
      solved: solvedLine(it),
    }],
  };
}

export function makeDeck(r = Math.random) {
  const pool = items();
  const next = deckOf((rr) => pool[Math.floor(rr() * pool.length)], r, 10, (x, y) => x === y);
  return () => cardOf(next());
}
