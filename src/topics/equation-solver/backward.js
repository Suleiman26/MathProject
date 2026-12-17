/* "מהסוף להתחלה" (qtypes es-4-2-f) in tab "תרגול נוסף" of chapter "4. פתרון משוואות".
   The student starts from the last line of a solution (x = 3) and, in the shared EqBox, does operations on both
   sides until the line is exactly the target equation (2x + 5 = 11: × 2, + 5, then "פשט" on 6 + 5).
   Solving = undoing the operations that built the equation.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/backward.test.mjs
   Component: ./BackwardTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-4-2-f.md.

   Families (whole numbers; x0 −5…9, not 0):
     B1  x + b = x0 + b  (b ±1…9)  or  ax = a·x0  (a 2…6), 50/50       1 operation
     B2  ax + b = a·x0 + b  (a 2…6, b ±1…9)                            × a, ± b
     B3  ax + b = cx + d  (c 1…3, k = a − c 1…4, d = k·x0 + b ≠ 0)      (× k), + cx, ± b
   No number side is 0. Text convention as in the chapter engine: [[…]] math, "-" drawn "−". */
import { makeR, term, sum, num } from '../new/core.js';
import * as C from '../../components/eqbox/eq-core.js';

export const TAG = 'מהסוף להתחלה';
export const ask = (x0) => `מתחילים מהשורה [[x = ${num(x0)}]]. בצעו את אותה פעולה על שני האגפים, עד שמגיעים בדיוק למשוואת המטרה.`;
export const GOAL_T = 'משוואת המטרה';
export const opsLine = (n) => (n === 1 ? 'אפשר להגיע בפעולה אחת' : `אפשר להגיע ב-${n} פעולות`);
export const LABEL = 'שלב 1: בונים את המשוואה';
export const HINT = 'בחרו פעולה ומספר. הפעולה נעשית בשני האגפים.';
export const NEAR = 'כמעט! כנסו איברים דומים: לחצו עליהם ועל ״פשט״.';
export const WIN = 'כל הכבוד! הגעתם למשוואת המטרה';
export const HINT_BTN = 'רמז';
export const BAG = ['B1', 'B2', 'B2', 'B3'];

/* an operation of the path: { op: '×' | '+' | '−', n (positive), x: the x chip } */
export const opText = (o) => (o.op === '×' ? `כופלים את שני האגפים ב-[[${o.n}]]`
  : o.op === '+' ? `מוסיפים [[${o.x ? term(o.n, 'x') : o.n}]] לשני האגפים` : `מחסרים [[${o.x ? term(o.n, 'x') : o.n}]] משני האגפים`);
const undoText = (o) => (o.op === '×' ? `מחלקים ב-[[${o.n}]]` : o.op === '+' ? `מחסרים [[${o.x ? term(o.n, 'x') : o.n}]]` : `מוסיפים [[${o.n}]]`);
const pm = (b) => ({ op: b > 0 ? '+' : '−', n: Math.abs(b) });

export function make(fam, R = makeR()) {
  for (let t = 0; t < 1000; t++) {
    const x0 = R.nz(-5, 9);
    if (fam === 'B1') {
      if (R.bool()) { const b = R.nz(-9, 9); if (x0 + b === 0) continue; return build(fam, x0, { a: 1, b, c: 0, d: x0 + b }, [pm(b)]); }
      const a = R.int(2, 6);
      return build(fam, x0, { a, b: 0, c: 0, d: a * x0 }, [{ op: '×', n: a }]);
    }
    if (fam === 'B2') {
      const a = R.int(2, 6), b = R.nz(-9, 9);
      if (a * x0 + b === 0) continue;
      return build(fam, x0, { a, b, c: 0, d: a * x0 + b }, [{ op: '×', n: a }, pm(b)]);
    }
    const c = R.int(1, 3), k = R.int(1, 4), b = R.nz(-9, 9), d = k * x0 + b;
    if (d === 0 || k * x0 === 0) continue;
    const path = [...(k > 1 ? [{ op: '×', n: k }] : []), { op: '+', n: c, x: true }, pm(b)];
    return build(fam, x0, { a: c + k, b, c, d, dFirst: R.bool() }, path);
  }
  throw new Error('no item ' + fam);
}

export function build(fam, x0, { a, b, c, d, dFirst = false }, path) {
  const left = sum([[a, 'x'], [b, '']]);
  const right = c ? sum(dFirst ? [[d, ''], [c, 'x']] : [[c, 'x'], [d, '']]) : num(d);
  const target = `${left} = ${right}`;
  return { fam, x0, a, b, c, d, start: `x = ${num(x0)}`, target, path, steps: steps(x0, path, target) };
}

/* "דרך הפתרון": the build path line by line (after joining like terms), then the way back */
export function steps(x0, path, target) {
  let A = 1, B = 0, Cx = 0, D = x0;   // left Ax + B, right Cx + D
  const out = path.map((o, i) => {
    if (o.op === '×') { A *= o.n; B *= o.n; Cx *= o.n; D *= o.n; }
    else if (o.x) { A += o.n; Cx += o.n; }
    else { const v = o.op === '+' ? o.n : -o.n; B += v; D += v; }
    const merge = o.op !== '×';   // EqBox appends the moved term: x + x, 6 + 5 (never a 0 side here)
    const line = i === path.length - 1 ? target : `${sum([[A, 'x'], [B, '']])} = ${Cx ? sum([[D, ''], [Cx, 'x']]) : num(D)}`;
    return `${opText(o)}${merge ? ' ומכנסים' : ''}: [[${line}]]`;
  });
  const back = [...path].reverse().map(undoText);
  out.push(`ובכיוון ההפוך פותרים: ${back.join(', ')}, וחוזרים ל-[[x = ${num(x0)}]].`);
  return out;
}

/* ── is the student's line the target? ── */
const sideKey = (side) => (side.every(C.isTerm) ? C.polyKey(side) : null);
function mergedKey(side) {
  if (!side.every(C.isTerm)) return null;
  const by = new Map();
  for (const t of side) { const f = `${C.fam(t)}${t.v || ''}`; by.set(f, by.has(f) ? C.add(by.get(f), t.c) : t.c); }
  return [...by].filter(([, c]) => !C.isZero(c)).map(([f, c]) => `${f}:${c.n}/${c.d}`).sort().join('|');
}
const parsed = new Map();
function parse(s) {
  if (!parsed.has(s)) { const p = C.parseEquation(s); parsed.set(s, p.ok ? p.eq : null); }
  return parsed.get(s);
}
/** line: EqBox's step text ("2x + 5 = 6 + 5"); target: the item's target. → 'exact' | 'merge' | null.
    Order inside a side is free and the sides may be swapped; unjoined like terms are 'merge' (one "פשט" away). */
export function match(line, target) {
  const e = parse(String(line || '')), t = parse(target);
  if (!e || !t) return null;
  const same = (k) => { const [l, r, tl, tr] = [k(e.left), k(e.right), k(t.left), k(t.right)]; return l !== null && r !== null && ((l === tl && r === tr) || (l === tr && r === tl)); };
  if (same(sideKey)) return 'exact';
  if (same(mergedKey)) return 'merge';
  return null;
}

/* ── the deck: the idea's own example first, then shuffled bags; never the same target twice in a row ── */
export function deck(R = makeR()) {
  let bag = [], n = 0, last = null;
  return () => {
    let it;
    if (n === 0) it = build('B2', 3, { a: 2, b: 5, c: 0, d: 11 }, [{ op: '×', n: 2 }, { op: '+', n: 5 }]);
    else {
      for (let t = 0; t < 50; t++) {
        if (!bag.length) bag = R.shuffle(BAG);
        it = make(bag.pop(), R);
        if (it.target !== last) break;
      }
    }
    last = it.target;
    return { ...it, n: ++n };
  };
}
