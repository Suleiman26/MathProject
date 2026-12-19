/* "פישוט עם שתי נוסחאות" (qtypes ea-6-3-c), chapter "2 — פירוק לגורמים", unit "מעורב: פירוק לגורמים"; UI ./TwoFormulas.jsx.
   A square and a difference of squares with a minus between them; x² always cancels. One step: = אx + ב (signed).
   Kinds (bag SD 3 : DS 2), p ∈ ±1..7, b ∈ 1..7:
     SD (x + p)² − (x + b)(x − b) → 2p·x + (p² + b²)
     DS (x + b)(x − b) − (x + p)² → −2p·x − (p² + b²)
   Shortcut, said openly: on SD "x part = 2p from the square" and "number = p² + b²" are right on 100%: that IS the
   math; the skill is the sign after the minus, which DS cards flip (the SD answer typed on a DS card is wrong on
   every card: test). Sulaiman's own card (x + 4)² − (x + 2)(x − 2) is dealt once among the first 8.
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/two-formulas.test.mjs */
import { poly, sum } from '../new/core.js';
import { ri, nz, bag, deckOf, withFixed, plus, noStop, sqStr, dsqStr, minusAll } from './more-kit.js';
import { checkBoxes, readNum } from '../statistics/num-check.js';

export const TEXT = {
  title: 'פישוט עם שתי נוסחאות', head: 'פשטו את הביטוי', label: 'מפשטים',
  hint: 'שתי נוסחאות: [[(a + b)^2]] ו-[[(a + b)(a - b)]]',
};

function build(kind, p, b, key) {
  const sd = kind === 'SD';
  const X = sd ? 2 * p : -2 * p, C = sd ? p * p + b * b : -(p * p + b * b);
  const expr = sd ? `${sqStr(p)} - ${dsqStr(b)}` : `${dsqStr(b)} - ${sqStr(p)}`;
  const open = sd
    ? sum([[1, 'x^2'], [2 * p, 'x'], [p * p, ''], [-1, 'x^2'], [b * b, '']])
    : sum([[1, 'x^2'], [-b * b, ''], [-1, 'x^2'], [-2 * p, 'x'], [-p * p, '']]);
  return { key, kind, p, b, X, C, ans: [X, C], expr, open, result: poly([X, C]), sig: `${kind}|${p}|${b}` };
}
export function make(r = Math.random, kind = 'SD', key = 'c1') { return build(kind, nz(r, -7, 7), ri(r, 1, 7), key); }
export const FIXED = [(key) => build('SD', 4, 2, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['SD', 'DS'], [3, 2]), make, 'c'), FIXED); }

export const rows = () => [{ name: 'א' }, { name: 'ב' }];
export const parts = ['א', 'x + ', 'ב'];
/** ONE message for the row typed, in the plan's order; a pattern counts only when it is not the right value */
export function msg(it, a, c) {
  const { kind, p, b, X, C } = it;
  const okA = a === X, okC = c === C;
  // minus only on x²: (2p, p² − b²) on both kinds (on SD the x part of it is right)
  const slip = [2 * p, p * p - b * b];
  if ((okA || a === slip[0]) && (okC || c === slip[1]) && !(okA && okC)) {
    return kind === 'SD' ? minusAll([1, 0, -b * b]) : minusAll([1, 2 * p, p * p]);
  }
  const sq = sqStr(p);
  if (!okA && (a === p || a === -p)) return `באיבר האמצעי של [[${sq}]] המכפלה מופיעה פעמיים`;
  if (!okC && [p * p + b, p * p - b, -p * p - b, -p * p + b].includes(c)) return 'לפי הנוסחה [[(a + b)(a - b) = a^2 - b^2]]';
  if (okA) return 'המקדם של [[x]] נכון. בדקו את המספר';
  if (okC) return 'המספר נכון. בדקו את המקדם של [[x]]';
  return 'פתחו כל חלק בנוסחה שלו, ואז כנסו: [[x^2]] מתבטל';
}
export function check(it, vals) {
  const res = checkBoxes(it.ans, plus(vals), () => '', ['מקדם של [[x]]', 'מספר']);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  const [a, c] = plus(vals).map(readNum);
  return { ok: res.ok, msgs: [msg(it, a, c)] };
}
export const solved = (it) => `[[${it.expr} = ${it.result}]]`;
/** pieces joined by Hebrew words (math pieces side by side would flow right-to-left) */
export const lesson = (it) => `פותחים כל נוסחה: [[${it.open}]], כלומר [[${it.result}]]`;
