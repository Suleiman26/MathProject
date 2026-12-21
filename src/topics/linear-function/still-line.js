/* "הישר לא זז" (qtypes lf-7-1-d), tab "תרגול נוסף" of chapter "7. סידור וזיהוי".
   ky − kmx = kb: step 1 isolate y in the shared EqBox while the graph is drawn again after every step (it never moves),
   step 2 (added: the idea alone only asks to watch): Dana wrote a line after the equation, what happened to the line?
   Pure logic, no React. Tests: node --test src/topics/linear-function/still-line.test.mjs
   Card: k 2 or 3, m in ±1..±3, b in ±1..±4. Dana's line, a third each:
     same   all terms divided "y - 2x = 3", or the x term moved correctly "2y = 4x + 6"
     free   only one side divided "y - 2x = 6", or the x term moved correctly but the number lost its sign
            "2y = 4x - 6": same slope, another free number
     slope  one term not divided "y - 4x = 3", or the x term moved without its sign "2y = -4x + 6"
   Each kind has one "y …" and one "2y = …" form, so the look of her line says nothing.
   Every line can be drawn in the window (more-kit drawable). Sulaiman's own card (2y − 4x = 6) is dealt once among the
   first 8. */
import { ri, pick, lineStr, sumStr, drawable, makeDeck } from './more-kit.js';
import { withFixed } from '../equations-advanced/more-kit.js';
import { parseEquation, isTerm, toNum } from '../../components/eqbox/eq-core.js';

export const TEXT = {
  title: 'הישר לא זז',
  head: 'סדרו את המשוואה ושימו לב לישר: הוא מצויר מחדש אחרי כל צעד',
  label1: 'סידור המשוואה',
  ask1: 'סדרו לצורה [[y = mx + b]]',
  start: 'הישר של המשוואה',
  after: 'אחרי הצעד:',
  label2: 'מה קרה לישר?',
  lesson: 'כשעושים אותה פעולה על כל המשוואה, הישר לא זז. טעות בצעד נותנת ישר אחר',
};
export const KINDS = ['same', 'free', 'slope'];
export const HOWS = { same: ['divided', 'moved'], free: ['oneSide', 'freeSign'], slope: ['oneTerm', 'movedSign'] };

/** Dana's line: { text, m, b } */
export function dana(k, m, b, how) {
  const L = (cy, cx) => sumStr([[cy, 'y'], [cx, 'x']]);
  switch (how) {
    case 'divided': return { text: `${L(1, -m)} = ${b}`, m, b };
    case 'moved': return { text: `${k}y = ${sumStr([[k * m, 'x'], [k * b, '']])}`, m, b };
    case 'oneSide': return { text: `${L(1, -m)} = ${k * b}`, m, b: k * b };
    case 'freeSign': return { text: `${k}y = ${sumStr([[k * m, 'x'], [-k * b, '']])}`, m, b: -b };
    case 'oneTerm': return { text: `${L(1, -k * m)} = ${b}`, m: k * m, b };
    default: return { text: `${k}y = ${sumStr([[-k * m, 'x'], [k * b, '']])}`, m: -m, b };
  }
}
export function card(k, m, b, kind, how) {
  return { k, m, b, kind, how, eq: `${sumStr([[k, 'y'], [-k * m, 'x']])} = ${k * b}`, d: dana(k, m, b, how), sig: `${k},${m},${b},${how}` };
}
export function make(r = Math.random) {
  const kind = pick(r, KINDS), how = pick(r, HOWS[kind]);
  for (;;) {
    const k = pick(r, [2, 3]), m = ri(r, 1, 3) * pick(r, [-1, 1]), b = ri(r, 1, 4) * pick(r, [-1, 1]);
    const it = card(k, m, b, kind, how);
    if (drawable(m, b) && drawable(it.d.m, it.d.b)) return it;
  }
}
export const FIXED = card(2, 2, 3, 'slope', 'oneTerm');
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

/** the line of an equation as EqBox reports it ("2y = 4x + 6") → { m, b }, or null (not two plain sides, or no y) */
export function lineOf(text) {
  const p = parseEquation(text);
  if (!p.ok) return null;
  let X = 0, Y = 0, N = 0;
  for (const [side, s] of [[p.eq.left, 1], [p.eq.right, -1]]) {
    for (const t of side) {
      if (!isTerm(t) || t.pi || t.p > 1 || (t.p && t.v !== 'x' && t.v !== 'y')) return null;
      const c = s * toNum(t.c);
      if (!t.p) N += c; else if (t.v === 'x') X += c; else Y += c;
    }
  }
  return Math.abs(Y) < 1e-9 ? null : { m: -X / Y, b: -N / Y };
}

/** EqBox's plain text for the caption: "2/3x" → a stacked fraction */
export const eqShow = (text) => String(text).replace(/(\d+)\/(\d+)([xy]?)/g, (_, n, d, v) => `{${n === '1' && v ? '' : n}${v}|${d}}`);

/* step 1: EqStep props */
export const accept = (it) => (r) => !!r && r.kind === 'slope' && r.m === it.m && r.b === it.b;
export const line = (it) => `[[${lineStr(it.m, it.b)}]]`;

/* step 2 */
export const ask2 = (it) => `דנה כתבה אחרי [[${it.eq}]] את השורה [[${it.d.text}]]`;   // the question is the label
export const opts2 = () => [
  { key: 'same', text: 'אותו ישר' },
  { key: 'free', text: 'ישר אחר, אותו שיפוע' },
  { key: 'slope', text: 'ישר עם שיפוע אחר' },
];
export function msg2(it) {
  const d = `השורה של דנה בצורה מסודרת היא [[${lineStr(it.d.m, it.d.b)}]]`;
  if (it.kind === 'same') return `${d}, בדיוק הישר שלכם`;
  if (it.kind === 'free') return `${d}: השיפוע אותו דבר, אבל המספר החופשי הוא [[${it.d.b}]] ולא [[${it.b}]]`;
  return `${d}: השיפוע הוא [[${it.d.m}]] ולא [[${it.m}]]`;
}
export const why2 = msg2;
