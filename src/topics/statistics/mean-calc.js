/* "כותבים חישוב" (board #213, Sulaiman): beside the box of a mean the student may write the calculation itself, (2 + 2 + 7 + 9) : 4 in
   one line, or first the sum and then the division. Checked by value AND by what stands in it: every number of the exercise, divided by
   how many there are. No eval: the parser of ../equation-solver/words.js. UI: ./MeanCalc.jsx.
   spec = { what: 'הממוצע' | 'הגובה',
            sets: [[2, 2, 7, 9]]   the numbers of the sum; more than one list when the exercise allows it (all have the same total)
            n                      by how many we divide
            count                  the question when the divisor is wrong ("מחלקים במספר העמודות. כמה עמודות יש?")
            list                   false when the sum is made of products (weighted): no "a number is missing" message
            sum(v), by(v)          optional: the exercise's own message for a wrong sum / divisor
            done }                 the closing line
   Pure logic. Tests: node --test src/topics/statistics/mean-calc.test.mjs */
import { parse, evalAst } from '../equation-solver/words.js';
import { th } from './num-check.js';

const N = (s) => `[[${s}]]`;
const eq = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const strip = (a) => (a.t === 'grp' ? strip(a.a) : a);
const val = (a) => evalAst(a, 0);
const total = (l) => l.reduce((s, v) => s + v, 0);
const has = (a, t) => a.t === t || (!!a.a && has(a.a, t)) || (!!a.b && has(a.b, t));
/** the parts of a sum, brackets opened: (2 + 2) + 7 → [2, 2, 7] */
const addends = (a0) => { const a = strip(a0); return a.t === '+' ? [...addends(a.a), ...addends(a.b)] : [a]; };
export function text(a) {
  switch (a.t) {
    case 'n': return th(a.v);
    case 'grp': return `(${text(a.a)})`;
    case 'neg': return `-${text(a.a)}`;
    case '/': return `${text(a.a)}\u00a0:\u00a0${text(a.b)}`;   // the divisor never stands alone on a line
    default: return `${text(a.a)} ${a.t} ${text(a.b)}`;
  }
}
/** every term is one number of the list or a sum of some of them, each number used once, none left */
export function covers(terms, list) {
  if (!terms.length) return !list.length;
  const [t, ...rest] = terms;
  for (let m = 1; m < 1 << list.length; m++) {
    if (eq(total(list.filter((_, i) => m & (1 << i))), t) && covers(rest, list.filter((_, i) => !(m & (1 << i))))) return true;
  }
  return false;
}

export const TEXT = {
  open: 'כותבים חישוב', short: 'חישוב', close: 'סוגרים', ok: 'אישור',
  empty: 'כתבו כאן את החישוב', bad: 'החישוב לא כתוב נכון. בדקו שלא חסר מספר ליד סימן הפעולה', paren: 'בדקו את הסוגריים: כל סוגר שנפתח צריך להיסגר',
  char: 'כתבו רק מספרים, סוגריים ופעולות חשבון', only: 'כתבו את החישוב עצמו: את המספרים ואת הפעולות', zero: 'אי אפשר לחלק ב-[[0]]',
  order: 'בלי סוגריים החילוק חל רק על החלק האחרון של הסכום. שימו את כל הסכום בתוך סוגריים', first: 'קודם מחברים הכול, ורק אחר כך מחלקים', other: 'בודקים שוב את הסכום: מחברים את כל הנתונים',
};
export const ask1 = (spec) => `כתבו את החישוב של ${spec.what}. אפשר בשורה אחת, ואפשר קודם רק את הסכום`;
export const ask2 = (spec) => `עכשיו כתבו את תרגיל החילוק. הסכום הוא ${N(th(total(spec.sets[0])))}`;

function read(src) {
  const s = String(src == null ? '' : src).replace(/(\d),(?=\d{3}(?!\d))/g, '$1').trim();
  if (!s) return { note: TEXT.empty };
  const sides = s.replace(/=\s*$/, '').split('=').map((x) => parse(x));
  const bad = sides.find((r) => !r.ok);
  if (bad) return { note: bad.err === 'paren' ? TEXT.paren : bad.err === 'char' || bad.err === 'letter' ? TEXT.char : bad.err === 'empty' ? TEXT.empty : TEXT.bad };
  const a = sides.map((r) => r.ast);
  if (a.some((x) => has(x, 'x'))) return { note: TEXT.char };
  if (a.some((x) => !Number.isFinite(val(x)))) return { note: TEXT.zero };
  return { a: a[0], more: a.slice(1) };
}
/** "2 + 2 = 5", or a run of equals signs that are not equal */
function unequal({ a, more }) {
  const k = more.findIndex((m) => !eq(val(m), val(a)));
  if (k < 0) return null;
  return has(more[k], '/') ? `כתבו קודם רק את הסכום, ואחר כך את החילוק: הסכום לא שווה ל-${N(text(more[k]))}` : `חשבו שוב: התוצאה לא שווה ל-${N(text(more[k]))}`;
}

/** the message for the sum, or null when it is right */
export function sumMsg(spec, a) {
  const terms = addends(a), vs = terms.map(val), S = total(spec.sets[0]), v = total(vs);
  if (eq(v, S)) return (vs.length === 1 || spec.sets.some((l) => covers(vs, l))) ? null : 'חלק מהמספרים בסכום לא לקוחים מהתרגיל. העתיקו אותם שוב';
  const own = spec.sum && spec.sum(v, vs);
  if (own) return own;
  if (spec.list === false || terms.some((t) => t.t !== 'n')) return TEXT.other;
  // against the list that is nearest to what was written
  const [{ left, extra, size }] = spec.sets.map((l) => {
    const rest = l.slice(), more = [];
    for (const x of vs) { const i = rest.findIndex((y) => eq(x, y)); if (i < 0) more.push(x); else rest.splice(i, 1); }
    return { left: rest, extra: more, size: l.length };
  }).sort((p, q) => p.extra.length + p.left.length - q.extra.length - q.left.length);
  if (extra.length) return spec.sets.some((l) => l.some((y) => eq(y, extra[0]))) ? `המספר ${N(th(extra[0]))} כתוב בסכום יותר מדי פעמים` : `המספר ${N(th(extra[0]))} לא מופיע בנתונים. בדקו שהעתקתם נכון`;
  const twice = left.find((y) => vs.some((x) => eq(x, y)));
  if (twice !== undefined) return `המספר ${N(th(twice))} מופיע בנתונים יותר מפעם אחת. כותבים אותו בסכום כל פעם מחדש`;
  return `${left.length === 1 ? 'חסר מספר אחד' : 'חסרים מספרים'} בסכום: יש ${N(size)} נתונים, וכתבתם ${N(vs.length)}`;
}
function byMsg(spec, d) { return eq(d, spec.n) ? null : (spec.by && spec.by(d)) || `${spec.count} חילקתם ב-${N(th(d))}`; }
const mean = (spec) => total(spec.sets[0]) / spec.n;
const last = (spec) => `${th(total(spec.sets[0]))} : ${spec.n} = ${th(mean(spec))}`;
const turned = (spec, a) => eq(val(a.a), spec.n) && eq(val(a.b), total(spec.sets[0])) && !eq(spec.n, total(spec.sets[0]));
const TURNED = 'מחלקים את הסכום, ולא מחלקים בו';

/** the first line → { note } (yellow) | { msg } (a mistake) | { sum: line } (now the division) | { lines, value } (all of it) */
export function checkCalc(spec, src) {
  const r = read(src);
  if (r.note) return r;
  const a = strip(r.a), S = total(spec.sets[0]);
  if (a.t === 'n' && !eq(a.v, S)) return { note: TEXT.only };
  let out;
  if (a.t === '/') {
    if (turned(spec, a)) return { msg: TURNED };
    if (has(a.a, '/')) return { msg: TEXT.first };
    const m = sumMsg(spec, a.a) || byMsg(spec, val(a.b));
    if (m) return { msg: m };
    out = { lines: [text(a), last(spec)], value: String(mean(spec)) };
  } else {
    const ts = addends(a), end = ts[ts.length - 1];
    if (ts.some((t) => has(t, '/'))) {
      if (ts.every((t) => t.t === '/' && eq(val(t.b), spec.n) && !has(t.a, '/')) && spec.sets.some((l) => covers(ts.map((t) => val(t.a)), l))) out = { lines: [text(a), last(spec)], value: String(mean(spec)) };
      else if (end.t === '/' && !ts.slice(0, -1).some((t) => has(t, '/')) && eq(total(ts.slice(0, -1).map(val)) + val(end.a), S)) return { msg: TEXT.order };
      else return { msg: TEXT.first };
    } else {
      const m = sumMsg(spec, a);
      if (m) return { msg: m };
      out = { sum: a.t === 'n' ? th(S) : `${text(a)} = ${th(S)}` };
    }
  }
  const no = unequal(r);
  return no ? { msg: no } : out;
}
/** the division, after the sum → { note } | { msg } | { lines, value } */
export function checkDivision(spec, src) {
  const r = read(src);
  if (r.note) return r;
  const a = strip(r.a), S = total(spec.sets[0]), out = { lines: [last(spec)], value: String(mean(spec)) };
  if (a.t !== '/') return eq(val(a), mean(spec)) && a.t === 'n' ? out : { note: `כתבו תרגיל חילוק: את הסכום ${N(th(S))} חלקי מספר` };
  if (turned(spec, a)) return { msg: TURNED };
  if (!eq(val(a.a), S)) return { msg: `מחלקים את הסכום, ${N(th(S))}` };
  const m = byMsg(spec, val(a.b)) || unequal(r);
  return m ? { msg: m } : out;
}
