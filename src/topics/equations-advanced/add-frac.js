/* "חיבור וחיסור שברים" (qtypes ea-3-1-a), chapter "3 — שברים אלגבריים", unit "תרגול"; UI ./AddFrac.jsx.
   NOT LIVE (Fable 2026-12-19): built and tested, but kept out of MORE3 until Sulaiman confirms that adding algebraic
   fractions with different denominators is in the grade-9 plan (see ./more.jsx, ADD_FRAC).
   {a|d1} ± {b|d2}: step 1 the simplest common denominator (choice of 3, shuffled), step 2 the numerator over it
   (boxes אx + ב, signed; K4 one box). Each numerator is multiplied by what its denominator lacks: d1·m1 = d2·m2 = LCD.
   Kinds (bag K1 4 : K2 3 : K3 2 : K4 2), op + or −, a, b ∈ 1..9:
     K1 {a|x} ± {b|x + q} or {a|x + q} ± {b|x} (q ∈ ±1..6) → x(x + q)
     K2 {a|x + p} ± {b|x + q} (p ≠ q, both ≠ 0)          → (x + p)(x + q)
     K3 {a|x} ± {b|x^2}                                   → x^2, numerator ax ± b
     K4 {a|kx} ± {b|mkx} (k, m ∈ 2..3)                    → mkx, numerator ma ± b (≠ 0, no common factor with mk)
   K1 / K2: both numbers of the numerator ≠ 0; the results never reduce, so "(בלי לצמצם)" is honest.
   Step 1 options: the LCD, the SUM of the denominators (the misconception), and K1/K2 one of the denominators,
   K3/K4 their product. Shortcuts (test): "the product" right on K1/K2 only (7/11), "one of the denominators" right
   on K3/K4 only (4/11), the sum never. Sulaiman's own card {3|x} + {2|x + 1} is dealt once among the first 8.
   Pure logic, no React. Tests: node --test src/topics/equations-advanced/add-frac.test.mjs */
import { num, poly, sum, term, factor } from '../new/core.js';
import { ri, nz, gcd, shuffle, bag, deckOf, withFixed, plus, noStop } from './more-kit.js';
import { checkBoxes, readNum } from '../statistics/num-check.js';

export const TEXT = {
  title: 'חיבור וחיסור שברים', label1: '1. המכנה המשותף', ask1: 'מה המכנה המשותף הפשוט ביותר?', label2: '2. המונה',
};
const lin = (v) => factor(v).slice(1, -1);              // x + 3
/** c · (multiplier text): 3(x + 1), 3x, 3, 2 * 3 */
function times(c, m) {
  if (m.t === '1') return num(c);
  if (m.t === 'x') return term(c, 'x');
  if (m.num) return `${c} * ${m.t}`;
  return `${c === 1 ? '' : c}(${m.t})`;
}
function build(kind, o, key) {
  const { a, b, op, d1, d2, m1, m2, lcd } = o;
  const it = { key, kind, ...o };
  // numerator a·m1 ± b·m2 as [x coefficient, number] (m: [x coef, number])
  it.ans = kind === 'K4' ? [a * m1.c[1] + op * b * m2.c[1]] : [a * m1.c[0] + op * b * m2.c[0], a * m1.c[1] + op * b * m2.c[1]];
  it.q = `{${a}|${d1.t}} ${op > 0 ? '+' : '-'} {${b}|${d2.t}}`;
  it.numTxt = kind === 'K4' ? num(it.ans[0]) : poly(it.ans);
  it.mid = `${times(a, m1)} ${op > 0 ? '+' : '-'} ${times(b, m2)}`;
  it.lcd = lcd;
  it.sig = `${kind}|${it.q}`;
  // step 1 options
  const third = o.third;
  it.opts = [{ key: 'lcd', text: `[[${lcd.t}]]` }, { key: 'sum', text: `[[${o.sum}]]` }, { key: third.key, text: `[[${third.t}]]` }];
  return it;
}
const X = { t: 'x', c: [1, 0] }, ONE = { t: '1', c: [0, 1] };
const L = (v) => ({ t: lin(v), c: [1, v] });
function draw(r, kind, op) {
  for (let t = 0; t < 500; t++) {
    const a = ri(r, 1, 9), b = ri(r, 1, 9);
    if (kind === 'K1') {
      const q = nz(r, -6, 6), first = r() < 0.5; // first: {a|x} ± {b|x + q}
      const [d1, d2] = first ? [X, L(q)] : [L(q), X];
      const o = { a, b, op, d1, d2, m1: d2, m2: d1, lcd: { t: `x(${lin(q)})` }, sub: first ? 'a' : 'b',
        sum: sum([[2, 'x'], [q, '']]), sumTxt: first ? `x + (${lin(q)})` : `(${lin(q)}) + x`,
        third: { key: 'one', t: lin(q) } };
      const it = build('K1', o, '');
      if (it.ans.every((v) => v !== 0)) return o;
    }
    if (kind === 'K2') {
      const p = nz(r, -6, 6), q = nz(r, -6, 6, [p]);
      const one = r() < 0.5 ? p : q;
      const o = { a, b, op, d1: L(p), d2: L(q), m1: L(q), m2: L(p), lcd: { t: `(${lin(p)})(${lin(q)})` },
        sum: sum([[2, 'x'], [p + q, '']]), sumTxt: `(${lin(p)}) + (${lin(q)})`, third: { key: 'one', t: lin(one) }, other: lin(one === p ? q : p) };
      const it = build('K2', o, '');
      if (it.ans.every((v) => v !== 0)) return o;
    }
    if (kind === 'K3') {
      return { a, b, op, d1: X, d2: { t: 'x^2', c: null }, m1: X, m2: ONE, lcd: { t: 'x^2' }, sum: 'x^2 + x', sumTxt: 'x + x^2', third: { key: 'prod', t: 'x^3' } };
    }
    if (kind === 'K4') {
      const k = ri(r, 2, 3), m = ri(r, 2, 3), n = a * m + op * b;
      if (n === 0 || gcd(n, m * k) !== 1 || gcd(a, k) !== 1 || gcd(b, m * k) !== 1) continue;
      return { a, b, op, k, m, d1: { t: `${k}x` }, d2: { t: `${m * k}x` }, m1: { t: String(m), num: true, c: [0, m] }, m2: ONE,
        lcd: { t: `${m * k}x` }, sum: `${k + m * k}x`, sumTxt: `${k}x + ${m * k}x`, third: { key: 'prod', t: `${m * k * k}x^2` } };
    }
  }
  return null;
}
export function make(r = Math.random, kind = 'K1', key = 'a1') {
  const op = r() < 0.5 ? 1 : -1;
  const o = draw(r, kind, op) || draw(r, kind, 1);
  const it = build(kind, o, key);
  it.opts = shuffle(r, it.opts);
  return it;
}
export const FIXED = [(key) => {
  const o = { a: 3, b: 2, op: 1, d1: X, d2: L(1), m1: L(1), m2: X, lcd: { t: 'x(x + 1)' }, sub: 'a', sum: '2x + 1', sumTxt: 'x + (x + 1)', third: { key: 'one', t: 'x + 1' } };
  const it = build('K1', o, key);
  it.opts = [it.opts[2], it.opts[0], it.opts[1]];
  return it;
}];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, ['K1', 'K2', 'K3', 'K4'], [4, 3, 2, 2]), make, 'a'), FIXED); }

/* step 1 */
export const why1 = (it) => (it.kind === 'K1' || it.kind === 'K2'
  ? `[[${it.lcd.t}]] מתחלק גם ב-[[${it.d1.t}]] וגם ב-[[${it.d2.t}]]`
  : `[[${it.d2.t}]] כבר מתחלק ב-[[${it.d1.t}]], ולכן הוא המכנה המשותף`);
export function wrong1(it, said) {
  if (said === 'sum') return `[[${it.sumTxt}]] הוא סכום המכנים. מכנה משותף הוא ביטוי שמתחלק בכל אחד מהמכנים`;
  if (said === 'one') {
    const other = it.kind === 'K1' ? 'x' : it.other;
    return `[[${it.third.t}]] לא מתחלק ב-[[${other}]]`;
  }
  return `גם [[${it.third.t}]] מתחלק בשניהם, אבל [[${it.d2.t}]] כבר מתחלק ב-[[${it.d1.t}]]`;
}
/* step 2 */
export const rows2 = (it) => (it.kind === 'K4' ? [{ name: 'א' }] : [{ name: 'א' }, { name: 'ב' }]);
export const parts2 = (it) => (it.kind === 'K4' ? ['א'] : ['א', 'x + ', 'ב']);
/** the patterns of the plan, each [x, number] (K4: [number]); null when it does not apply to the card */
export function patterns(it) {
  const { kind, a, b, op, d1, d2, m1, m2 } = it;
  const lin2 = (p, q) => (kind === 'K4' ? [p[1] + q[1]] : [p[0] + q[0], p[1] + q[1]]);
  const sc = (c, v) => [c * v[0], c * v[1]];
  const P = {};
  P.straight = kind === 'K4' ? [a + op * b] : [0, a + op * b];
  P.first = kind === 'K3' || kind === 'K4' ? null : lin2(sc(a, m1.c), [0, op * b]);
  P.minus = op < 0 && m2.c[0] === 1 && m2.c[1] !== 0 ? lin2(sc(a, m1.c), [-b, b * m2.c[1]]) : null;
  P.own = kind === 'K1' || kind === 'K2' ? lin2(sc(a, d1.c), sc(op * b, d2.c)) : null;
  return P;
}
export function msg2(it, vals) {
  const R = it.ans, same = (P) => P && P.length === R.length && P.some((v, i) => v !== R[i]) && P.every((v, i) => v === vals[i]);
  const P = patterns(it);
  if (same(P.straight)) return 'לא מחברים מונים לפני שמרחיבים: כל מונה נכפל במה שחסר במכנה שלו';
  if (same(P.first)) return `גם את המונה [[${it.b}]] כופלים במה שחסר במכנה שלו`;
  if (same(P.minus)) return `המינוס לפני השבר חל על כל המונה המורחב: [[-${times(it.b, it.m2)} = ${sum([[-it.b, 'x'], [-it.b * it.m2.c[1], '']])}]]`;
  if (same(P.own)) return 'כל מונה נכפל במה שחסר במכנה שלו, לא במכנה שלו עצמו';
  if (R.length === 2 && vals[0] === R[0]) return 'המקדם של [[x]] נכון. בדקו את המספר';
  if (R.length === 2 && vals[1] === R[1]) return 'המספר נכון. בדקו את המקדם של [[x]]';
  return 'מרחיבים כל שבר: המונה נכפל במה שחסר במכנה שלו';
}
export function check2(it, vals) {
  const names = it.kind === 'K4' ? ['מונה'] : ['מקדם של [[x]]', 'מספר'];
  const res = checkBoxes(it.ans, plus(vals), () => '', names);
  if (!res.ok) return noStop(res);
  if (res.ok.every(Boolean)) return res;
  return { ok: res.ok, msgs: [msg2(it, plus(vals).map(readNum))] };
}
export const intro2 = (it) => `המונה מעל המכנה [[${it.lcd.t}]] (בלי לצמצם):`;
export const solved2 = (it) => `[[${it.q} = {${it.numTxt}|${it.lcd.t}}]]`;
export function lesson(it) {
  const mid = `{${it.mid}|${it.lcd.t}}`, fin = `{${it.numTxt}|${it.lcd.t}}`; // Hebrew between the pieces (no "[[A]] [[= B]]": it flows right-to-left)
  return mid === fin ? `מרחיבים כל שבר ${it.op > 0 ? 'ומחברים' : 'ומחסרים'}: [[${fin}]]` : `מרחיבים כל שבר: [[${mid}]], כלומר [[${fin}]]`;
}
