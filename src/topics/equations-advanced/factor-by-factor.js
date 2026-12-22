/* "גורם אחרי גורם" (qtypes ea-2-1-f), tab "תרגול נוסף" of chapter "2 — פירוק לגורמים", group "לפני הסוגריים".
   g(px + q) or gx(px + q) written out; endless tiles 2, 3, 4, 5, x. Step 1 (MoveStep): every tap takes one common factor
   out and the bracket shrinks at once; any order; "אין עוד גורם משותף" when the student decides it is over. Step 2: one
   number instead of the numbers outside. g ∈ 6, 8, 9, 10, 12, 15, 18, 20 (never a tile itself, so at least two numbers go
   out); p, q ∈ 2..9 with nothing in common, all numbers ≤ 90; second term negative in 4 of 10; x common in 7 of 10.
   Pure logic, no React. Screen: ./FactorByFactor.jsx, src/components/tiles/MoveStep.jsx.
   Tests: node --test src/topics/equations-advanced/factor-by-factor.test.mjs */
import { sum, term, num } from '../new/core.js';
import { checkBoxes } from '../statistics/num-check.js';
import { gcd, pick } from './more-kit.js';
import { deckOf } from '../../components/tiles/tile-step-core.js';
import { joined } from '../../components/tiles/move-core.js';

export const GS = [6, 8, 9, 10, 12, 15, 18, 20];
export const NUMS = [2, 3, 4, 5];
const MAX = 90;
const PAIRS = Object.fromEntries(GS.map((g) => {
  const out = [];
  for (let p = 2; p <= 9; p++) for (let q = 2; q <= 9; q++) if (gcd(p, q) === 1 && g * p <= MAX && g * q <= MAX) out.push([p, q]);
  return [g, out];
}));
/** ten kinds a round: x common in 7, a minus in 4 */
export const KINDS = ['x+', 'x+', 'x+', 'x+', 'x-', 'x-', 'x-', 'n+', 'n+', 'n-'];
const inside = (a, b, withX) => (withX ? sum([[a, 'x^2'], [b, 'x']]) : sum([[a, 'x'], [b, '']]));

export function make(r = Math.random, kind = 'x+') {
  const g = pick(r, GS), [p, q0] = pick(r, PAIRS[g]);
  const x = kind[0] === 'x', q = kind[1] === '-' ? -q0 : q0;
  return { sig: `${g}|${p}|${q}|${x}`, g, p, q, x, A: g * p, B: g * q, expr: inside(g * p, g * q, x), inner: sum([[p, 'x'], [q, '']]) };
}
export const makeDeck = (r = Math.random) => deckOf(KINDS, make, r);

const N = (s) => `[[${s}]]`;
const TRAY = [...NUMS.map((n) => ({ id: `t${n}`, math: num(n), say: num(n), tap: true })), { id: 'tx', math: 'x', say: 'x', tap: true }];

/* state: { out: [numbers taken out, in order], x: x is out, a, b: the coefficients inside NOW } */
export const rules = {
  start: (it) => ({ out: [], x: false, a: it.A, b: it.B }),
  view(s, it) {
    const xIn = it.x && !s.x;                       // both terms still have an x
    const body = inside(s.a, s.b, xIn);
    if (!s.out.length && !s.x) return { lead: '', line: [{ id: 'in', math: body, look: 'body' }], tray: TRAY };
    const outs = [...s.out.map((n, i) => ({ id: `o${i}`, math: num(n), look: 'out' })), ...(s.x ? [{ id: 'ox', math: 'x', look: 'out' }] : [])];
    return { lead: `${it.expr} =`, line: [...joined(outs), { id: 'in', math: `(${body})`, look: 'body' }], tray: TRAY };
  },
  move(s, [id], it) {
    if (id === 'tx') return it.x && !s.x ? { state: { ...s, x: true } } : { err: `ב-${N(num(Math.abs(s.b)))} אין ${N('x')}` };
    const n = Number(id.slice(1));
    const no = [s.a, s.b].find((c) => c % n !== 0);
    if (no !== undefined) return { err: `${N(n)} לא מחלק את ${N(num(Math.abs(no)))} בלי שארית` };
    return { state: { ...s, out: [...s.out, n], a: s.a / n, b: s.b / n } };
  },
  done: (s, it) => gcd(s.a, s.b) === 1 && (s.x || !it.x),
  early: () => 'יש עוד גורם שמחלק את שני האיברים',
  fin: (s) => ({ g: s.out.reduce((m, n) => m * n, 1), x: s.x, a: s.a, b: s.b }),
};

export const TEXT = {
  title: 'גורם אחרי גורם',
  step1: {
    label: 'מוציאים גורם אחרי גורם',
    ask: 'לחצו על גורם שמחלק את שני האיברים, והוא יצא אל מחוץ לסוגריים. כשאין עוד גורם כזה, לחצו על הכפתור.',
    finish: 'אין עוד גורם משותף', show: 'הצגת התשובה', tray: 'הגורמים',
  },
  label2: 'כותבים את הגורם המשותף',
  line2: 'כתבו מספר אחד במקום המספרים שמחוץ לסוגריים',
};
/* ── step 2: □x(px + q); out = the numbers the student took out (st[0].said.out) ── */
export const rows = [{ name: 'א' }];
export const parts = (it) => ['א', `${it.x ? 'x' : ''}(${it.inner})`];
export function msg2(it, out, v) {
  if (!Number.isInteger(v)) return 'כאן צריך מספר שלם';
  if (v <= 0) return 'כל המספרים שמחוץ לסוגריים חיוביים, וגם המכפלה שלהם חיובית';
  if (out.includes(v)) return `${N(v)} הוא רק אחד מהמספרים שמחוץ לסוגריים`;
  if (v === out.reduce((m, n) => m + n, 0)) return `${N(`${out.join(' + ')} = ${v}`)}, אבל בין הגורמים יש כפל ולא חיבור`;
  if (v > 99) return 'המספר הזה גדול מדי';
  const [o, big] = it.x ? ['x', 'x^2'] : ['', 'x'];
  return `${N(`${term(v, o)} · ${term(it.p, 'x')} = ${term(v * it.p, big)}`)}, ולא ${N(term(it.A, big))}`;
}
export const check2 = (it, out, vals) => checkBoxes([it.g], vals, (i, v) => msg2(it, out, v), ['מספר']);
export const G = (it) => (it.x ? term(it.g, 'x') : num(it.g));
export const solved = (it) => N(`${it.expr} = ${G(it)}(${it.inner})`);
export const lesson = (it, out) => `${N(`${[...out, ...(it.x ? ['x'] : [])].join('·')} = ${G(it)}`)}, וזה הגורם המשותף הגדול ביותר בביטוי ${N(it.expr)}`;
