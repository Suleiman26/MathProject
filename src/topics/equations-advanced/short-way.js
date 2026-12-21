/* "הדרך הקצרה" (qtypes ea-6-5-b), chapter "6 — הכל יחד", tab "פתרון עם פיתוח"; UI ./ShortWay.jsx (step 1: ./MethodStep.jsx).
   Step 1 which way is the shortest: root / factoring / expanding; every way that works is accepted (a longer one gets a
   note, is not counted, and the student picks again), a way that does not work is a counted error. Step 2 the solutions.
   Kinds (bag 1 : 1 : 1), solutions whole, |x| ≤ 12, never 0:
     ROOT   (x + p)^2 = t²            best: root;      factoring and expanding also work
     FACTOR (x + p)^2 = m(x + p)      m ≠ ±1, 2p, p;   best: factoring; expanding also works; a root does not
     EXPAND (x + p)^2 = x^2 + sx + n  s ≠ 0, 2p;       best: expanding; the others do not work. Dropped: a right side that
            is a square (Fable: difference of squares works there) or has the factor x + p itself (x = -p solves it:
            taking x + p out works there), else "nothing to factor" would be false.
     His (x + 2)^2 - x^2 = 20: expanding and factoring (difference of squares) are both best. His two cards are dealt once.
   Shortcut (test): first tap blind 33%. Pure logic. Tests: node --test src/topics/equations-advanced/short-way.test.mjs */
import { num, poly, factor } from '../new/core.js';
import { nz, ri, bag, deckOf, withFixed, sqStr, rootBoxes, sidesMsg } from './more-kit.js';

export const TEXT = {
  title: 'הדרך הקצרה', head: 'פתרו את המשוואה', label1: '1. בוחרים דרך', ask1: 'איזו דרך הכי קצרה כאן?', label2: '2. פותרים',
};
export const WAYS = [{ key: 'root', text: 'הוצאת שורש' }, { key: 'factor', text: 'פירוק' }, { key: 'expand', text: 'פיתוח' }];
export const KINDS = ['ROOT', 'FACTOR', 'EXPAND'];
const NO_ROOT = 'באגף ימין יש [[x]], ולכן אחרי שורש לא מקבלים מספר';
const LONG = 'גם כך מגיעים לפתרון, אבל בדרך יש משוואה ריבועית מלאה. יש כאן דרך קצרה יותר';
/** kind → way → { best: why } | { also: note } | { no: message } */
export const TABLE = {
  ROOT: {
    root: () => ({ best: 'אגף שמאל הוא ריבוע ואגף ימין הוא מספר, ולכן מוציאים שורש משני האגפים' }),
    factor: () => ({ also: 'גם הפרש ריבועים עובד כאן, אבל יש דרך ישירה יותר' }),
    expand: () => ({ also: LONG }),
  },
  FACTOR: {
    root: () => ({ no: NO_ROOT }),
    factor: (it) => ({ best: `הביטוי [[${bare(it.p)}]] מופיע בשני האגפים, ולכן מוציאים אותו כגורם משותף` }),
    expand: () => ({ also: LONG }),
  },
  EXPAND: {
    root: () => ({ no: NO_ROOT }),
    factor: () => ({ no: 'אחרי שמעבירים הכול לאגף אחד [[x^2]] מתבטל, ואין מה לפרק' }),
    expand: () => ({ best: 'אחרי הפיתוח [[x^2]] מתבטל, ונשארת משוואה בלי ריבועים' }),
  },
  DSQ: {
    root: () => ({ no: 'יש כאן עוד [[x^2]] מחוץ לסוגריים, ולכן שורש לא עוזר' }),
    factor: () => ({ best: 'באגף שמאל יש הפרש ריבועים, וגם הפיתוח קצר כאן באותה מידה' }),
    expand: () => ({ best: 'אחרי הפיתוח [[x^2]] מתבטל, ונשארת משוואה בלי ריבועים. גם הפרש ריבועים קצר כאן באותה מידה' }),
  },
};
export const bare = (p) => poly([1, p]);
export const verdict = (it, way) => TABLE[it.kind][way](it);
export const bestWays = (it) => WAYS.map((w) => w.key).filter((k) => verdict(it, k).best);

/* the card: right = the coefficients of the right side (left is (x + p)^2, for DSQ minus x^2) */
function build(kind, p, v, key) {
  const it = { key, kind, p, ...v, sig: `${kind}|${p}|${JSON.stringify(v)}` };
  if (kind === 'ROOT') { it.right = [0, 0, v.t * v.t]; it.roots = [-p - v.t, -p + v.t]; it.eq = `${sqStr(p)} = ${v.t * v.t}`; }
  if (kind === 'FACTOR') { it.right = [0, v.m, v.m * p]; it.roots = [-p, v.m - p].sort((a, b) => a - b); it.eq = `${sqStr(p)} = ${num(v.m)}${factor(p)}`; }
  if (kind === 'EXPAND') { it.right = [1, v.s, v.n]; it.roots = [(v.n - p * p) / (2 * p - v.s)]; it.eq = `${sqStr(p)} = ${poly([1, v.s, v.n])}`; }
  if (kind === 'DSQ') { it.right = [0, 0, v.N]; it.roots = [(v.N - p * p) / (2 * p)]; it.eq = `${sqStr(p)} - x^2 = ${v.N}`; }
  return it;
}
export function make(r = Math.random, kind = 'ROOT', key = 'w1') {
  for (let i = 0; i < 2000; i++) {
    const p = nz(r, -9, 9);
    let v;
    if (kind === 'ROOT') v = { t: ri(r, 1, 9) };
    else if (kind === 'FACTOR') { const m = nz(r, -9, 9, [1, -1]); if (m === 2 * p) continue; v = { m }; }
    else {
      const x = nz(r, -10, 10), s = nz(r, -12, 12), n = p * p + (2 * p - s) * x; // (x + p)^2 = x^2 + sx + n at x
      if (s === 2 * p || Math.abs(n) > 60 || s * s === 4 * n || x === -p) continue;
      v = { s, n };
    }
    const it = build(kind, p, v, key);
    if (it.roots.some((x) => !Number.isInteger(x) || x === 0 || Math.abs(x) > 12)) continue;
    return it;
  }
  return FIXED[0](key);
}
export const FIXED = [(key) => build('ROOT', -4, { t: 5 }, key), (key) => build('DSQ', 2, { N: 20 }, key)];
export function makeDeck(r = Math.random) { return withFixed(r, deckOf(r, bag(r, KINDS), make, 'w'), FIXED); }

/* step 2 */
export const leftAt = (it, x) => (x + it.p) ** 2 - (it.kind === 'DSQ' ? x * x : 0);
export const rightAt = (it, x) => it.right[0] * x * x + it.right[1] * x + it.right[2];
export const rows2 = (it) => it.roots.map(() => ({ name: 'x =' }));
export const check2 = (it, vals) => rootBoxes(it.roots, vals, (x) => leftAt(it, x), 0,
  it.roots.length === 1 ? ['פתרון'] : ['פתרון הראשון', 'פתרון השני'], (i, v) => sidesMsg(v, leftAt(it, v), rightAt(it, v)));
export const solved2 = (it) => it.roots.map((v) => `[[x = ${num(v)}]]`).join(' או ');
export function lesson(it) {
  const b = bare(it.p), xs = (vs) => `ולכן ${vs.map((v) => `[[x = ${num(v)}]]`).join(' או ')}`, end = xs(it.roots);
  if (it.kind === 'ROOT') return `בהוצאת שורש: [[${b} = ${it.t}]] או [[${b} = -${it.t}]], ${xs([it.t - it.p, -it.t - it.p])}`;
  if (it.kind === 'FACTOR') return `בפירוק: [[${factor(it.p)}${factor(it.p - it.m)} = 0]], ${xs([-it.p, it.m - it.p])}`;
  if (it.kind === 'EXPAND') return `בפיתוח [[x^2]] מתבטל: [[${poly([2 * it.p, it.p * it.p])} = ${poly([it.s, it.n])}]], ${end}`;
  return `בפיתוח [[x^2]] מתבטל: [[${poly([2 * it.p, it.p * it.p])} = ${it.N}]], ${end}`;
}
