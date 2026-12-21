/* "סיפורים" (qtypes ineq-1-1-c "חדר כושר"), chapter "1. אי-שוויון פשוט". A story with "לכל היותר" (MOST: F once + p for each
   one, money B) or "לפחות" (LEAST: F there now + p each time, target B): choose the inequality (a 2 × 2 of roles × sign),
   solve it (the exact number, also 7.5), then answer the story with a whole number (MOST rounds down, LEAST rounds up).
   B = F + p(k + f), k 3…9, f the part after the point: 0.5 with p 20…50 in tens, 0.2 / 0.8 with p 25, 50, so every sum ends in
   0 or 5. Bag of 9: MOST f 0.2, 0.5, 0.8, 0.8; LEAST f 0.2, 0.2, 0.5, 0.8; WHOLE 1 (f = 0, either story).
   "Always round down" = "always round up" = 5/9; school rounding 4/9.
   Pure logic, no React. Tests: ./word-stories.test.mjs */
import { ri, pick, shuffle, bag, deckOf, withFixed, boxes, subMsg, num } from './iq-kit.js';

export const TEXT = {
  title: 'סיפורים', label1: '1. האי-שוויון', ask1: 'איזה אי-שוויון מתאים לסיפור?', label2: '2. פותרים', label3: '3. התשובה לסיפור',
  dec: 'אם התוצאה לא שלמה, כותבים מספר עשרוני',
};
const KINDS = ['M2', 'M5', 'M8', 'L2', 'L5', 'L8', 'W'], WEIGHTS = [1, 1, 2, 2, 1, 1, 1];

/* F, p, B are the card's numbers; at(count text, sum) = one true sentence about a number of months / weeks / … */
export const STORIES = {
  gym: {
    most: true, x: 'מספר החודשים', one: 'חודש אחד', many: 'חודשים', unit: 'שקלים',
    text: (F, p, B) => `דמי הרישום לחדר כושר הם [[${F}]] שקלים, ועוד [[${p}]] שקלים לכל חודש. ליובל יש [[${B}]] שקלים. לכמה חודשים לכל היותר אפשר להירשם?`,
    roles: (F, p) => `את [[${F}]] משלמים פעם אחת, ואת [[${p}]] בכל חודש`,
    at: (n, s) => `${n} עם דמי הרישום עולים [[${s}]] שקלים`,
  },
  park: {
    most: true, x: 'מספר המתקנים', one: 'מתקן אחד', many: 'מתקנים', unit: 'שקלים',
    text: (F, p, B) => `הכניסה לפארק השעשועים עולה [[${F}]] שקלים, ועוד [[${p}]] שקלים לכל מתקן. לנועה יש [[${B}]] שקלים. על כמה מתקנים לכל היותר אפשר לעלות?`,
    roles: (F, p) => `את [[${F}]] משלמים פעם אחת בכניסה, ואת [[${p}]] על כל מתקן`,
    at: (n, s) => `${n} עם הכניסה עולים [[${s}]] שקלים`,
  },
  save: {
    most: false, x: 'מספר השבועות', one: 'שבוע אחד', many: 'שבועות', unit: 'שקלים',
    text: (F, p, B) => `בקופה של דנה יש [[${F}]] שקלים, ובכל שבוע נוספים [[${p}]] שקלים. דנה רוצה שיהיו בקופה לפחות [[${B}]] שקלים. כמה שבועות לפחות צריך לחסוך?`,
    roles: (F, p) => `[[${F}]] שקלים כבר יש בקופה, ו-[[${p}]] נוספים בכל שבוע`,
    at: (n, s) => `אחרי ${n} יהיו בקופה [[${s}]] שקלים`,
  },
  cards: {
    most: false, x: 'מספר החבילות', one: 'חבילה אחת', many: 'חבילות', unit: 'מדבקות',
    text: (F, p, B) => `באלבום של עומר יש [[${F}]] מדבקות, ובכל חבילה יש [[${p}]] מדבקות. עומר רוצה שיהיו באלבום לפחות [[${B}]] מדבקות. כמה חבילות לפחות צריך לקנות?`,
    roles: (F, p) => `[[${F}]] מדבקות כבר יש באלבום, ו-[[${p}]] נוספות בכל חבילה`,
    at: (n, s) => `עם ${n} יהיו [[${s}]] מדבקות`,
  },
};
const MOST = ['gym', 'park'], LEAST = ['save', 'cards'];

function build(key, story, F, p, k, f10, order) {      // f10 = the digit after the point (0, 2, 5, 8): no float sums
  const S = STORIES[story], B = F + (p * (10 * k + f10)) / 10, x = (10 * k + f10) / 10;
  const op = S.most ? '<=' : '>=';
  const it = { key, story, S, most: S.most, F, p, k, f10, B, x, op, ans: f10 === 0 ? k : S.most ? k : k + 1, sig: `${story}|${F}|${p}|${B}` };
  it.text = S.text(F, p, B);
  const line = (a, b, o) => `${a} + ${b}x ${o} ${B}`;
  const all = [
    { key: 'ok', text: `[[${line(F, p, op)}]]`, role: true, sign: true },
    { key: 'sign', text: `[[${line(F, p, S.most ? '>=' : '<=')}]]`, role: true, sign: false },
    { key: 'role', text: `[[${line(p, F, op)}]]`, role: false, sign: true },
    { key: 'both', text: `[[${line(p, F, S.most ? '>=' : '<=')}]]`, role: false, sign: false },
  ];
  it.opts = order.map((i) => all[i]);
  it.ineq = line(F, p, op);
  return it;
}
export function make(r = Math.random, kind = 'M5', key = 'c1') {
  const f10 = kind === 'W' ? 0 : Number(kind[1]);
  const story = pick(r, kind === 'W' ? [...MOST, ...LEAST] : kind[0] === 'M' ? MOST : LEAST);
  const p = pick(r, f10 === 5 ? [20, 30, 40, 50] : f10 ? [25, 50] : [20, 25, 30, 40, 50]);
  let F; do { F = 10 * ri(r, 2, 8); } while (F === p);
  return build(key, story, F, p, ri(r, 3, 9), f10, shuffle(r, [0, 1, 2, 3]));
}
export const FIXED = [(key) => build(key, 'gym', 50, 30, 7, 5, [2, 0, 3, 1])];
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, KINDS, WEIGHTS), make, 'c'), FIXED);

export const sumAt = (it, n) => it.F + it.p * n;
const cnt = (it, n) => (n === 1 ? it.S.one : `[[${n}]] ${it.S.many}`);

/* step 1 */
export function wrong1(it, said) {
  const o = it.opts.find((q) => q.key === said), out = [];
  if (!o.sign) out.push(it.most ? `אסור לעבור את [[${it.B}]] שקלים` : `צריך להגיע ל-[[${it.B}]] ${it.S.unit} או יותר`);
  if (!o.role) out.push(it.S.roles(it.F, it.p));
  return out.join('\n');
}
export const why1 = (it) => it.S.roles(it.F, it.p);

/* step 2: the exact number */
export const ask2 = (it) => `כתבו את המספר שבמקום הריק: [[${it.most ? 'x <= ?' : '? <= x'}]]`;
const near = (a, b) => Math.abs(a - b) < 0.006;       // a typed quotient may be cut after two digits
export function msg2(it, v) {
  const { F, p, B, x } = it, D = B - F;
  if (it.f10 && (v === Math.floor(x) || v === Math.ceil(x))) return 'כאן כותבים את התוצאה המדויקת, בלי לעגל';
  if (near(v, (B + F) / p)) return `מחסרים את [[${F}]] משני האגפים, לא מוסיפים`;
  if (v === D) return `נשאר לחלק ב-[[${p}]]`;
  if (near(v, B / p)) return `קודם מחסרים את [[${F}]] משני האגפים`;
  const got = sumAt(it, v);
  return num(got) === num(B) ? 'כתבו את התוצאה המדויקת' : subMsg(v, got, B);
}
export const check2 = (it, vals) => boxes([it.x], vals, (i, v) => msg2(it, v), ['מספר']);
export const solved2 = (it) => `[[${it.most ? `x <= ${num(it.x)}` : `${num(it.x)} <= x`}]]`;

/* step 3: the whole number that answers the story */
export const ask3 = (it) => (it.most ? `${it.S.x} הגדול ביותר שמתאים לסיפור` : `${it.S.x} הקטן ביותר שמתאים לסיפור`);
export function msg3(it, v) {
  if (!Number.isInteger(v) || v <= 0) return 'כתבו מספר שלם, גדול מ-[[0]]';
  const s = num(sumAt(it, v));
  if (it.most) return v > it.ans ? `${it.S.at(cnt(it, v), s)}, יותר מ-[[${it.B}]]` : 'יש מספר גדול יותר שמתאים';
  return v < it.ans ? `${it.S.at(cnt(it, v), s)}, פחות מ-[[${it.B}]]` : 'יש מספר קטן יותר שמתאים';
}
export const check3 = (it, vals) => boxes([it.ans], vals, (i, v) => msg3(it, v), ['תשובה']);
export function solved3(it) {
  const n = it.ans, s = num(sumAt(it, n));
  if (it.f10 === 0) return `${it.S.at(cnt(it, n), s)}, בדיוק כמו בסיפור`;
  const o = it.most ? n + 1 : n - 1, t = num(sumAt(it, o));
  return it.most ? `${it.S.at(cnt(it, n), s)}. ${it.S.at(cnt(it, o), t)}, וזה יותר מדי` : `${it.S.at(cnt(it, n), s)}. ${it.S.at(cnt(it, o), t)}, וזה עוד לא מספיק`;
}
export function lesson(it) {
  if (it.f10 === 0) return 'התוצאה יצאה מספר שלם, ולכן לא צריך לעגל';
  return it.most ? `לא עוברים את [[${it.B}]] שקלים, ולכן מעגלים למטה` : `צריך להגיע לפחות ל-[[${it.B}]] ${it.S.unit}, ולכן מעגלים למעלה`;
}
