/* "מכפלה ואפס" (qtypes qs-2-1-c), chapter "2. גורם משותף"; UI ./ZeroProduct.jsx. Two kinds of card, one step each (bag 9):
   READ 3    a product that equals 0: type the two solutions. (x + 2)(x - 5) = 0, x(x + 4) = 0, (2x - 6)(x + 1) = 0.
   CHECK 6   (x + p)(x + q) = N and two numbers Maya wrote: how many of them are solutions? (substitute)
     NONE 2   N ≠ 0, she set every factor equal to N          LUCK 1   the same, and one of them fits by chance
     SIGN 1   N = 0, one sign read wrong                      BOTH0 1  N = 0, read correctly
     BOTHN 1  N ≠ 0 and both her numbers are right (Fable 2026-12-21: without it "0 → both, else none" won 60%)
   N ∈ 6..30, p, q ∈ −9..9. Sulaiman's own two cards are dealt once among the first 8.
   Shortcuts (CHECK): blind 1/3; "equals 0 → both, else → none" 50% (the test prints it).
   Pure logic, no React. Tests: zero-product.test.mjs */
import { num, bag, deckOf, withFixed, ri, nz, pick, shuffle, roots, fac, prod, X2 } from './qs-kit.js';

export const TEXT = {
  title: 'מכפלה ואפס', headRead: 'פתרו את המשוואה', headCheck: 'בדקו את הפתרון של מאיה',
  labelRead: 'הפתרונות', labelCheck: 'מה נכון?', askCheck: 'הציבו כל מספר במשוואה, ובחרו',
};
export const OPTS = [
  { key: 2, text: 'שני המספרים פתרונות' },
  { key: 1, text: 'רק אחד מהם פתרון' },
  { key: 0, text: 'אף אחד מהם לא פתרון' },
];

/* READ: factors [m, q] = mx + q, roots −q/m */
function read(fs, key) {
  const eq = `${fs[0][0] === 1 && fs[1][0] === 1 ? prod(fs[0][1], fs[1][1]) : fs.map(([m, q]) => fac(q, m)).join('')} = 0`;
  return { key, kind: 'READ', fs, roots: fs.map(([m, q]) => 0 - q / m), eq, sig: eq };
}
/* CHECK: (x + p)(x + q) = N, Maya's numbers m1, m2 (in the order shown) */
function check(kind, p, q, N, maya, key) {
  const val = (x) => (x + p) * (x + q);
  return { key, kind, p, q, N, maya, count: maya.filter((x) => val(x) === N).length, eq: `${prod(p, q)} = ${N}`, sig: `${prod(p, q)} = ${N}|${[...maya].sort().join()}` };
}
export function make(r = Math.random, kind = 'READ', key = 'z1') {
  for (let t = 0; t < 4000; t++) {
    if (kind === 'READ') {
      const form = pick(r, ['TWO', 'X', 'COEF']);
      const a = nz(r, -9, 9), b = nz(r, -9, 9, [a]);
      if (form === 'X') return read([[1, 0], [1, a]], key);
      if (form === 'TWO') return read([[1, a], [1, b]], key);
      const m = ri(r, 2, 4), u = nz(r, -6, 6), w = nz(r, -6, 6, [u]);
      return read(shuffle(r, [[m, m * u], [1, w]]), key);
    }
    const p = r() < 0.5 ? 0 : nz(r, -9, 9), q = nz(r, -9, 9, [p]);
    if (kind === 'SIGN') { if (q === -p) continue; return check(kind, p, q, 0, shuffle(r, [0 - p, q]), key); }
    if (kind === 'BOTH0') return check(kind, p, q, 0, shuffle(r, [0 - p, -q]), key);
    if (kind === 'LUCK') {
      const N = 1 - (q - p); // N − p is a solution when N·(N − p + q) = N
      if (N < 6 || N > 30) continue;
      const it = check(kind, p, q, N, shuffle(r, [N - p, N - q]), key);
      if (it.count === 1) return it; continue;
    }
    if (kind === 'NONE') {
      const N = ri(r, 6, 30), it = check(kind, p, q, N, shuffle(r, [N - p, N - q]), key);
      if (it.count === 0) return it; continue;
    }
    const x1 = nz(r, -9, 9), x2 = nz(r, -9, 9, [x1]), q2 = -(x1 + x2) - p, N = p * q2 - x1 * x2; // BOTHN
    if (q2 === p || Math.abs(q2) > 9 || N < 6 || N > 30) continue;
    return check(kind, p, q2, N, [x1, x2], key);
  }
  return FIXED[1](key);
}
export const FIXED = [(key) => read([[1, 2], [1, -5]], key), (key) => check('NONE', 0, -3, 10, [10, 13], key)];
export function makeDeck(r = Math.random) {
  return withFixed(r, deckOf(r, bag(r, ['READ', 'NONE', 'LUCK', 'SIGN', 'BOTH0', 'BOTHN'], [3, 2, 1, 1, 1, 1]), make, 'z'), FIXED);
}

/* READ */
export const rowsRead = X2;
export const readAt = (it, x) => it.fs.reduce((s, [m, q]) => s * (m * x + q), 1);
export function extraRead(it, v) {
  if (it.roots.includes(v)) return null;
  for (const [m, q] of it.fs) if (m > 1 && v === -q) return `[[${m}x = ${num(-q)}]], ונשאר לחלק ב-[[${m}]]`;
  for (const [m, q] of it.fs) if (q !== 0 && v === q / m) return `מתי [[${m === 1 ? '' : m}x ${q < 0 ? '-' : '+'} ${Math.abs(q)}]] שווה [[0]]? בדקו את הסימן`;
  return null;
}
export const checkRead = (it, vals) => roots(it.roots, vals, (x) => readAt(it, x), 0, (i, v) => extraRead(it, v));
export const solvedRead = (it) => `[[x = ${num(it.roots[0])}]] או [[x = ${num(it.roots[1])}]]`;

/* CHECK */
export const maya = (it) => `מאיה כתבה: [[x = ${num(it.maya[0])}]] או [[x = ${num(it.maya[1])}]]`;
export const valueAt = (it, x) => (x + it.p) * (x + it.q);
export const why = (it) => `עם [[x = ${num(it.maya[0])}]] יוצא [[${num(valueAt(it, it.maya[0]))}]], ועם [[x = ${num(it.maya[1])}]] יוצא [[${num(valueAt(it, it.maya[1]))}]], וצריך לצאת [[${it.N}]]`;

export function lesson(it) {
  if (it.kind === 'READ' || it.kind === 'BOTH0') return 'מכפלה שווה [[0]] רק כשאחד הגורמים שווה [[0]]';
  if (it.kind === 'BOTHN') return 'בודקים בהצבה: שני המספרים מתאימים';
  if (it.kind === 'SIGN') { const q = it.q; return `[[x ${q < 0 ? '-' : '+'} ${Math.abs(q)}]] שווה [[0]] כאשר [[x = ${num(-q)}]]`; }
  return `לא משווים כל גורם ל-[[${it.N}]]: זה עובד רק כשהמכפלה שווה [[0]]`;
}
