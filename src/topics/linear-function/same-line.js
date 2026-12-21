/* "אותו ישר בתחפושת" (qtypes lf-7-1-c), tab "תרגול נוסף" of chapter "7. סידור וזיהוי" (no sub-units).
   Four equations: step 1 mark the TWO that are the same line (his idea), step 2 its m and b.
   Pure logic, no React. Tests: node --test src/topics/linear-function/same-line.test.mjs
   Four ways to write y = mx + b (k = 2 or 3), never the plain one for the true pair:
     mul   2y = 4x + 6     left  y - 2x = 3     flip  y = 3 + 2x     all  4x - 2y = -6 (m < 0: 4x + 2y = 6)
   The true pair = two different ways. Two others (Fable MUST: comparing slopes alone must not be enough):
     S  the SAME slope, another free number: −b (sign slip, any way) or k·b (not divided, "left" / "flip")
     O  another slope: −m (sign slip, any way) or m and b swapped (plain / "flip")
   m in ±2..±4, b in ±1..±5; |m| ≠ |b|, |b| ≠ k|m|, |m| ≠ k|b| (no typed value of step 2 fits two messages).
   Sulaiman's own card (2y = 4x + 6, y − 2x = 3, y = 3x + 2, y + 2x = 3) is dealt once among the first 8. */
import { ri, pick, shuffle, lineStr, sumStr, checkNums, makeDeck } from './more-kit.js';
import { withFixed } from '../equations-advanced/more-kit.js';

export const TEXT = {
  title: 'אותו ישר בתחפושת',
  head: 'ארבע משוואות. שתיים מהן מתארות אותו ישר',
  label1: 'אותו ישר',
  ask1: 'סמנו את שתי המשוואות של אותו ישר',
  note1: 'סמנו בדיוק שתי משוואות',
  label2: 'השיפוע והמספר החופשי',
  intro2: 'מה [[m]] ומה [[b]] של הישר הזה?',
  lesson: 'סידור המשוואה לא משנה את הישר. כדי להשוות מביאים את כולן לצורה [[y = mx + b]]',
};
export const WAYS = ['mul', 'left', 'flip', 'all'];
export function write(way, m, b, k) {
  switch (way) {
    case 'mul': return `${k}y = ${sumStr([[k * m, 'x'], [k * b, '']])}`;
    case 'left': return `${sumStr([[1, 'y'], [-m, 'x']])} = ${b}`;
    case 'flip': return lineStr(m, b, true);
    case 'all': return m > 0 ? `${sumStr([[k * m, 'x'], [-k, 'y']])} = ${-k * b}` : `${sumStr([[-k * m, 'x'], [k, 'y']])} = ${k * b}`;
    default: return lineStr(m, b);
  }
}
const eq = (way, m, b, k) => ({ way, m, b, text: write(way, m, b, k) });

export function card(m, b, k, pair, others, order, kinds) {
  const all = [...pair, ...others];
  const opts = order.map((i) => ({ key: `q${i}`, ...all[i] }));
  return { m, b, k, opts, right: ['q0', 'q1'], ways: pair.map((p) => p.way), kinds, sig: `${m},${b},${k},${all.map((e) => e.way[0] + e.m + e.b).join('')}` };
}
export function make(r = Math.random) {
  for (;;) {
    const m = ri(r, 2, 4) * pick(r, [-1, 1]), b = ri(r, 1, 5) * pick(r, [-1, 1]), k = pick(r, [2, 3]);
    const M = Math.abs(m), B = Math.abs(b);
    if (M === B || B === k * M || M === k * B) continue;
    const [w1, w2] = shuffle(r, WAYS);
    const sKind = pick(r, ['sign', 'nodiv']), oKind = pick(r, ['sign', 'swap']);
    const S = sKind === 'sign' ? eq(pick(r, WAYS), m, -b, k) : eq(pick(r, ['left', 'flip']), m, k * b, k);
    const O = oKind === 'sign' ? eq(pick(r, WAYS), -m, b, k) : eq(pick(r, ['plain', 'flip']), b, m, k);
    return card(m, b, k, [eq(w1, m, b, k), eq(w2, m, b, k)], [S, O], shuffle(r, [0, 1, 2, 3]), [sKind, oKind]);
  }
}
export const FIXED = card(2, 3, 2, [eq('mul', 2, 3, 2), eq('left', 2, 3, 2)], [eq('plain', 3, 2, 2), eq('left', -2, 3, 2)], [0, 1, 2, 3], ['swap', 'sign']);
export const deck = (r = Math.random) => withFixed(r, makeDeck(make, r), [(key) => ({ ...FIXED, key })]);

/* step 1 (FigStep): value = the marked keys */
export const toggle = (v, key) => (v.includes(key) ? v.filter((k) => k !== key) : [...v, key].sort());
export const MSG1 = {
  slope: 'סדרו את שתיהן לצורה [[y = mx + b]]: השיפועים שונים',
  free: 'סדרו את שתיהן לצורה [[y = mx + b]]: השיפוע אותו דבר, אבל המספר החופשי שונה',
};
export function check1(it, v) {
  if (v.length !== 2) return { empty: true, note: v.length ? TEXT.note1 : null };
  const [p, q] = v.map((k) => it.opts.find((o) => o.key === k));
  if (p.m === q.m && p.b === q.b) return { ok: true };
  return { ok: false, msg: p.m !== q.m ? MSG1.slope : MSG1.free };
}

/* step 2 */
export const rows2 = () => [{ name: 'm =', unit: '' }, { name: 'b =', unit: '' }];
const NAMES = ['השיפוע', 'המספר החופשי'];
export function msg2(it, i, v, all) {
  const right = i ? it.b : it.m, other = i ? it.m : it.b;
  const divided = it.ways.some((w) => w === 'mul' || w === 'all');
  if (all && all[0] === it.b && all[1] === it.m) return 'החלפתם בין השיפוע לבין המספר החופשי';
  if (v === other) return i ? 'המספר החופשי: זה השיפוע' : 'השיפוע: זה המספר החופשי';
  if (divided && v === it.k * right) return `${NAMES[i]}: צריך לחלק גם אותו ב-[[${it.k}]]`;
  if (v === -right) return `${NAMES[i]}: בדקו את הסימן`;
  return `${NAMES[i]}: לא מתאים לאף אחת משתי המשוואות שסימנתם`;
}
export function check2(it, vals) {
  const r = checkNums([it.m, it.b], vals, (i, v, all) => msg2(it, i, v, all), ['[[m]]', '[[b]]']);
  if (r.msgs) r.msgs = [...new Set(r.msgs)];     // both boxes swapped: one line, not two
  return r;
}
export const solved2 = (it) => `שתי המשוואות הן הישר [[${lineStr(it.m, it.b)}]]`;
