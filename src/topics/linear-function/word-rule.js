/* "כלל ממילים" (qtypes lf-3-1-g), tab "תרגול נוסף" of the engine chapter "3. מבוא לפונקציות".
   A rule in words: step 1 the value for one number (typed), step 2 the rule itself (typed expression, ExprStep,
   checked by value with src/components/expr-step/expr-read.js).
   Pure logic, no React. Tests: node --test src/topics/linear-function/word-rule.test.mjs
   Six wordings (a in 2..6, b in 1..9, a ≠ b; R5's number c in 7..20, its own range — Fable):
     R1 a·x + b   R2 a·x − b   R3 a(x + b)   R4 a(x − b)   R5 c − a·x   R6 −x + b
   x₀ in 2..9; in −5..−1 on 25% of the cards of R3, R4, R6 only (Fable MUST: "the number that is 3 times bigger than
   it" is false for a negative number).
   Step 1 lines never show the rule's shape (no "3 · 4 − 2": that is step 2 with 4 for x); the guard redraws a card
   where two slips, or a slip and the answer, give the same number.
   Step 2: no x → its line; each template's slips by value (only when not equal to the answer); the x part right →
   "the number"; else by value: the typed rule's value at x₀ only when it is a number with at most 2 decimals; when
   it is right at x₀ the line names another x to try, never the right value there (Fable MUST). */
import { ri, pick, checkNums } from './more-kit.js';
import { readExpr, same, constDiff, hasX, niceValue } from '../../components/expr-step/expr-read.js';

export const TEXT = {
  title: 'כלל ממילים',
  label1: 'ערך אחד',
  label2: 'הכלל',
  ask2: 'כתבו את הכלל של הפונקציה: מה מתאים למספר [[x]]?',
  lesson: 'כותבים את המילים לפי הסדר שלהן: מה עושים ל-[[x]] קודם, ומה אחר כך',
};
export const KINDS = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6'];
const NEG_OK = { R3: true, R4: true, R6: true };

/* the rule: words, answer text, value, step-1 slips [value, key], step-2 slips [expr, line] */
export function rule(k, a, b, c) {
  switch (k) {
    case 'R1': return {
      words: `את המספר שגדול ממנו פי [[${a}]], ועוד [[${b}]]`, ans: `${a}x + ${b}`, f: (x) => a * x + b,
      s1: (x) => [[a * (x + b), 'order'], [a * x, 'more'], [a * x - b, 'pm']],
      s2: [[`${a}(x + ${b})`, 'orderBefore+'], [`x + ${a} + ${b}`, 'times'], [`${b}x + ${a}`, 'swap'], [`${a}x - ${b}`, 'pm']],
    };
    case 'R2': return {
      words: `את המספר שגדול ממנו פי [[${a}]], פחות [[${b}]]`, ans: `${a}x - ${b}`, f: (x) => a * x - b,
      s1: (x) => [[a * (x - b), 'order'], [a * x, 'more'], [a * x + b, 'pm'], [b - a * x, 'rev']],
      s2: [[`${a}(x - ${b})`, 'orderBefore-'], [`x + ${a} - ${b}`, 'times'], [`${b}x - ${a}`, 'swap'], [`${b} - ${a}x`, 'rev'], [`${a}x + ${b}`, 'pm']],
    };
    case 'R3': return {
      words: `את מה שמקבלים כשמוסיפים לו [[${b}]] וכופלים את הסכום ב-[[${a}]]`, ans: `${a}(x + ${b})`, f: (x) => a * (x + b),
      s1: (x) => [[a * x + b, 'order'], [x + b, 'more'], [a * (x - b), 'pm']],
      s2: [[`${a}x + ${b}`, 'orderAfter+'], [`x + ${b} + ${a}`, 'timesSum'], [`${b}(x + ${a})`, 'swap'], [`${a}(x - ${b})`, 'pm']],
    };
    case 'R4': return {
      words: `את מה שמקבלים כשמחסירים ממנו [[${b}]] וכופלים את ההפרש ב-[[${a}]]`, ans: `${a}(x - ${b})`, f: (x) => a * (x - b),
      s1: (x) => [[a * x - b, 'order'], [x - b, 'more'], [a * (x + b), 'pm'], [a * (b - x), 'rev']],
      s2: [[`${a}x - ${b}`, 'orderAfter-'], [`x - ${b} + ${a}`, 'timesDiff'], [`${b}(x - ${a})`, 'swap'], [`${a}(${b} - x)`, 'rev'], [`${a}(x + ${b})`, 'pm']],
    };
    case 'R5': return {
      words: `את מה שמקבלים כשמחסירים מ-[[${c}]] את המספר שגדול ממנו פי [[${a}]]`, ans: `${c} - ${a}x`, f: (x) => c - a * x,
      s1: (x) => [[a * x, 'more'], [a * x - c, 'rev'], [c + a * x, 'pm']],
      s2: [[`${a}x - ${c}`, 'rev'], [`${c} + ${a}x`, 'pm'], [`${c} - x - ${a}`, 'times'], [`${a} - ${c}x`, 'swap']],
    };
    default: return {
      words: `את המספר הנגדי לו, ועוד [[${b}]]`, ans: `-x + ${b}`, f: (x) => -x + b,
      s1: (x) => [[-x, 'more'], [x + b, 'opp'], [-x - b, 'pm']],
      s2: [['x + ' + b, 'opp'], [`-x - ${b}`, 'pm']],
    };
  }
}

export function make(r = Math.random) {
  const kind = pick(r, KINDS);
  for (;;) {
    const a = ri(r, 2, 6), b = ri(r, 1, 9), c = ri(r, 7, 20);
    if (a === b) continue;
    const neg = NEG_OK[kind] && r() < 0.25;
    const x0 = neg ? ri(r, -5, -1) : ri(r, 2, 9);
    const R = rule(kind, a, b, c);
    const y0 = R.f(x0);
    const vals = [y0, ...R.s1(x0).map((s) => s[0])];
    if (new Set(vals).size !== vals.length) continue;
    if (vals.some((v) => Math.abs(v) > 200)) continue;
    // every step-2 slip is a different rule from the answer and from the others
    const es = [R.ans, ...R.s2.map((s) => s[0])];
    if (es.some((e, i) => es.some((f, j) => j < i && same(e, f)))) continue;
    return { kind, a, b, c, x0, y0, words: R.words, ans: R.ans, s1: R.s1(x0), s2: R.s2, sig: `${kind},${a},${b},${c},${x0}` };
  }
}

export const story = (it) => `פונקציה מתאימה לכל מספר ${it.words}`;

/* step 1 */
export const intro1 = (it) => `מה מתאים למספר [[${it.x0}]]?`;
export const rows1 = () => [{ name: 'התוצאה', unit: '' }];
export const MSG1 = {
  order: 'בדקו את הסדר במילים: מה עושים קודם?',
  more: 'לא סיימתם: יש במילים עוד פעולה',
  pm: 'בדקו: מוסיפים או מחסירים?',
  rev: 'בדקו מה מחסירים ממה',
  other: 'חשבו שוב לפי המילים, צעד אחרי צעד',
};
export function msg1(it, v) {
  const s = it.s1.find((q) => q[0] === v);
  if (!s) return MSG1.other;
  if (s[1] === 'opp') return `המספר הנגדי ל-[[${it.x0}]] הוא [[${-it.x0}]]`;
  return MSG1[s[1]];
}
export const check1 = (it, vals) => checkNums([it.y0], vals, (i, v) => msg1(it, v), ['התוצאה']);
export const solved1 = (it) => `למספר [[${it.x0}]] מתאים [[${it.y0}]]`;

/* step 2 */
export function line2(it, key) {
  switch (key) {
    case 'orderBefore+': return 'בכלל שלכם החיבור נעשה לפני הכפל. בדקו את הסדר במילים';
    case 'orderBefore-': return 'בכלל שלכם החיסור נעשה לפני הכפל. בדקו את הסדר במילים';
    case 'orderAfter+': return 'בכלל שלכם החיבור נעשה אחרי הכפל. בדקו את הסדר במילים';
    case 'orderAfter-': return 'בכלל שלכם החיסור נעשה אחרי הכפל. בדקו את הסדר במילים';
    case 'times': return `"פי [[${it.a}]]" זה כפל, לא חיבור`;
    case 'timesSum': return `כופלים את הסכום ב-[[${it.a}]]: זה כפל, לא חיבור`;
    case 'timesDiff': return `כופלים את ההפרש ב-[[${it.a}]]: זה כפל, לא חיבור`;
    case 'swap': return 'החלפתם בין המספרים: בדקו בכמה כופלים';
    case 'rev': return 'בדקו מה מחסירים ממה';
    case 'pm': return 'בדקו: מוסיפים או מחסירים?';
    case 'opp': return 'המספר הנגדי ל-[[x]] הוא [[-x]]';
    default: return null;
  }
}
export const MSG2 = {
  noX: 'בכלל צריך להופיע [[x]]: הוא המספר שבוחרים',
  num: 'החלק עם [[x]] נכון. בדקו את המספר שמוסיפים או מחסירים',
  generic: 'קראו שוב את המילים: מה עושים ל-[[x]] קודם, ומה אחר כך',
};
/** typed → { empty } | { note } | { ok: true } | { ok: false, msg, why } (why: which rule fired, for the tests) */
export function check2(it, typed) {
  const r = readExpr(typed);
  if (r.empty) return { empty: true };
  if (r.note) return { note: r.note };
  const t = r.ast;
  if (same(t, it.ans)) return { ok: true };
  if (!hasX(t)) return { ok: false, msg: MSG2.noX, why: 'noX' };
  for (const [e, key] of it.s2) if (same(t, e)) return { ok: false, msg: line2(it, key), why: key };
  if (constDiff(t, it.ans)) return { ok: false, msg: MSG2.num, why: 'num' };
  const mine = niceValue(t, it.x0);
  if (mine !== null && Number(mine) !== it.y0) {
    return { ok: false, msg: `בכלל שלכם [[x = ${it.x0}]] נותן [[${mine}]], ולמספר [[${it.x0}]] מתאים [[${it.y0}]]`, why: 'value' };
  }
  if (mine !== null) {
    // right at x₀: name another x to try, never the right value there (it would hand over the rule)
    const f = rule(it.kind, it.a, it.b, it.c).f;
    const x1 = [0, 1, 2, 3].find((x) => x !== it.x0 && niceValue(t, x) !== String(f(x)));
    if (x1 !== undefined) return { ok: false, msg: `הכלל שלכם מתאים ל-[[${it.x0}]], אבל לא לכל מספר: בדקו אותו עם [[${x1}]]`, why: 'other' };
  }
  return { ok: false, msg: MSG2.generic, why: 'generic' };
}
export const solved2 = (it) => `[[y = ${it.ans}]]`;
