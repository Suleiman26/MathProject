/* "פונקציה או לא?" (qtypes lf-3-1-b), tab "תרגול נוסף" of chapter "3. מבוא לפונקציות" (engine chapter
   functions-intro). A table of x over y (4 or 5 columns): step 1 = is it a function (verdict only), step 2 = why
   (4 reasons). The two clashing columns are marked only after step 2 (the verdict must not give the reason away).
   Pure logic, no React. Tests: node --test src/topics/linear-function/fn-or-not.test.mjs
   Card, every feature drawn on its own (so none of them tells the kind):
     kind: function 50% (all x different) / not 50% (exactly one x twice, with two different y)
     cols 4 or 5 (50%); x in −3..9, y in −5..12; a y that repeats (exactly twice, two different x) 50%;
     sorted by x 50%. In a not-function table the two same-x columns sit side by side exactly when it is sorted.
     Never the same (x, y) twice. The points never all lie on one line (so "y does not rise at one steady rate" is true).
   Step 2 options (Fable review): function card = (a) the right reason, (b) "x = X has two values" with an x of the
   table, (b2) a wrong reason in the "is a function" form, (c) a y repeats / a steady rate. Not-function card = (a),
   (b) the right one, (b′) the same sentence with an x that appears once, (c). */
import { ri, pick, shuffle } from './more-kit.js';

export const TEXT = {
  title: 'פונקציה או לא?',
  label1: 'פונקציה או לא?',
  ask1: 'האם הטבלה מתארת פונקציה?',
  yes: 'כן, זו פונקציה',
  no: 'לא, זו לא פונקציה',
  label2: 'הסיבה',
  lesson: 'פונקציה מתאימה לכל [[x]] ערך אחד בלבד של [[y]], וערך של [[y]] שחוזר פעמיים לא מפריע',
};

const distinct = (r, n, lo, hi, not = []) => {
  const out = [];
  while (out.length < n) { const v = ri(r, lo, hi); if (!out.includes(v) && !not.includes(v)) out.push(v); }
  return out;
};
const nonDecreasing = (a) => a.every((v, i) => i === 0 || a[i - 1] <= v);
function collinear(cols) {
  const s = cols.slice().sort((p, q) => p.x - q.x);
  if (new Set(s.map((c) => c.x)).size !== s.length) return false;
  const [a, b] = s;
  return s.every((c) => (c.y - a.y) * (b.x - a.x) === (b.y - a.y) * (c.x - a.x));
}

export function make(r = Math.random) {
  const fn = r() < 0.5;
  const n = r() < 0.5 ? 4 : 5;
  const repY = r() < 0.5;
  const sorted = r() < 0.5;
  for (;;) {
    const xs0 = distinct(r, fn ? n : n - 1, -3, 9);
    const X = fn ? null : xs0[0];
    const xs = fn ? xs0 : [...xs0, X];
    // y: all different, except (repY) one value twice on two columns with different x
    const ys = distinct(r, n, -5, 12);
    let Y = null;
    if (repY) {
      // one y copied onto another column whose x is different
      const i = ri(r, 0, n - 1), j = ri(r, 0, n - 1);
      if (i === j || xs[i] === xs[j]) continue;
      Y = ys[i];
      ys[j] = Y;
    }
    let cols = xs.map((x, i) => ({ x, y: ys[i] }));
    if (new Set(cols.map((c) => `${c.x},${c.y}`)).size !== n) continue;
    if (collinear(cols)) continue;
    if (sorted) {
      cols = shuffle(r, cols).sort((p, q) => p.x - q.x);
    } else {
      let ok = false;
      for (let t = 0; t < 40 && !ok; t++) {
        cols = shuffle(r, cols);
        const xx = cols.map((c) => c.x);
        const at = fn ? [] : xx.map((x, i) => (x === X ? i : -1)).filter((i) => i >= 0);
        ok = !nonDecreasing(xx) && (fn || at[1] - at[0] > 1);
      }
      if (!ok) continue;
    }
    const clash = fn ? [] : cols.map((c, i) => (c.x === X ? i : -1)).filter((i) => i >= 0);
    const Ys = clash.map((i) => cols[i].y);
    const once = [...new Set(cols.map((c) => c.x))].filter((x) => cols.filter((c) => c.x === x).length === 1);
    const it = {
      fn, n, repY, sorted, X, Y, Ys, clash, once,
      xs: cols.map((c) => c.x), ys: cols.map((c) => c.y),
      sig: cols.map((c) => `${c.x},${c.y}`).join(';'),
    };
    it.opts = options(r, it);
    return it;
  }
}

/** step 2's four options [{ key, text, form }] (form: 'pos' argues "a function", 'neg' argues "not") */
function options(r, it) {
  const o = [{ key: 'a', text: 'לכל ערך של [[x]] מתאים ערך אחד בלבד של [[y]]', form: 'pos' }];
  if (it.fn) {
    o.push({ key: 'b', text: `ל-[[x = ${pick(r, it.xs)}]] מתאימים שני ערכים של [[y]]`, form: 'neg' });
    if (it.repY) o.push({ key: 'b2y', text: 'לכל ערך של [[y]] מתאים ערך אחד בלבד של [[x]]', form: 'pos' });
    else if (it.sorted) o.push({ key: 'b2s', text: 'ערכי ה-[[x]] מסודרים מהקטן לגדול', form: 'pos' });
    else o.push({ key: 'b2d', text: 'כל ערכי ה-[[y]] שונים זה מזה', form: 'pos' });
  } else {
    o.push({ key: 'b', text: `ל-[[x = ${it.X}]] מתאימים שני ערכים של [[y]]`, form: 'neg' });
    o.push({ key: 'b1', text: `ל-[[x = ${pick(r, it.once)}]] מתאימים שני ערכים של [[y]]`, form: 'neg' });
  }
  if (it.repY) o.push({ key: 'cy', text: `הערך [[y = ${it.Y}]] מופיע פעמיים`, form: 'neg' });
  else o.push({ key: 'cr', text: 'ערכי ה-[[y]] לא עולים בקצב אחיד', form: 'neg' });
  return shuffle(r, o);
}

const xOf = (text) => Number(/x = (-?\d+)/.exec(text)[1]);
export const right2 = (it) => (it.fn ? 'a' : 'b');

/** is the option's sentence true for this table? (only the right one is a true REASON; some others are true facts) */
export function says(it, o) {
  const count = (x) => it.xs.filter((v) => v === x).length;
  switch (o.key) {
    case 'a': return it.fn;
    case 'b': case 'b1': return count(xOf(o.text)) === 2;
    case 'b2y': return !it.repY;
    default: return null;
  }
}

export const msg1 = (it) => (it.fn ? 'זו פונקציה' : 'זו לא פונקציה');
export const ask2 = (it) => (it.fn ? 'למה זו פונקציה? בחרו את הסיבה' : 'למה זו לא פונקציה? בחרו את הסיבה');

export function msg2(it, key) {
  const o = it.opts.find((p) => p.key === key);
  switch (key) {
    case 'a': return `לא כאן: ל-[[x = ${it.X}]] מתאימים [[${it.Ys[0]}]] וגם [[${it.Ys[1]}]]`;
    case 'b': case 'b1': return `בטבלה [[x = ${xOf(o.text)}]] מופיע רק פעם אחת`;
    case 'b2y': return `כאן [[y = ${it.Y}]] מתאים לשני ערכי [[x]], וזה מותר`;
    case 'b2s': return 'הסדר בטבלה לא קובע';
    case 'b2d': return 'גם כש-[[y]] חוזר זו פונקציה: בודקים רק את [[x]]';
    case 'cy': return 'ערך של [[y]] שחוזר לא קובע: בודקים אם [[x]] כלשהו מופיע עם שני ערכים';
    default: return 'קצב אחיד לא קשור לשאלה אם זו פונקציה';
  }
}
export function why2(it) {
  if (!it.fn) return `ל-[[x = ${it.X}]] מתאימים שני ערכים: [[${it.Ys[0]}]] וגם [[${it.Ys[1]}]]`;
  return it.repY ? 'כל [[x]] מופיע בטבלה פעם אחת. מותר ששני ערכי [[x]] יקבלו אותו [[y]]' : 'כל [[x]] מופיע בטבלה פעם אחת';
}
