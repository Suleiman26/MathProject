/* "בלי מספר חופשי" (qtypes ea-7-3-d "העלימו את המספר החופשי"), chapter "6 — הכל יחד", group "ריבועים" (slider plan 2026-12-21).
   {(x + a)^2|d} + kx = c. The slider moves c, and the arranged equation x^2 + bx + (a^2 - dc) = 0 follows; it stops 2, 3 or 4
   places before the c that leaves no free number (never always the same distance: "last place + 2" would be the answer; his card:
   c = -3..1, free number 18, 15, 12, 9, 6). Step 1 (typed): that c. Step 2 (typed): the
   two solutions of x^2 + bx = 0. Cards: d = 2..9 divides a^2, c = a^2 : d ≤ 20, k = ±1..±5, 0 < |b| ≤ 20; the
   answer equals the denominator on about a third of the cards only. When the exercise is
   over the slider reaches past the answer. Pure logic. Tests: node --test …/no-free.test.mjs */
import { num, poly, signed } from '../new/core.js';
import { pick, plus, noStop, rootBoxes, sqStr, lin } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';
import { valuesOf, windowAt } from '../../components/slide/slide-core.js';
import { firstDeck, seenOf, WHOLE } from './sl2-kit.js';

export const TEXT = {
  title: 'בלי מספר חופשי', slider: 'המספר ⁦c⁩', table: 'המספר החופשי לכל ⁦c⁩', names: ['c', 'המספר החופשי'], sorted: 'אחרי שמסדרים:',
  label1: '1. מוצאים את ⁦c⁩', label2: '2. פותרים', ask1: 'עבור איזה [[c]] לא יישאר מספר חופשי במשוואה המסודרת?',
};
const PLACES = 5;
export function card(a, d, k, away, key) {
  return { key, a, d, k, away, b: 2 * a + d * k, c: (a * a) / d, sig: `${a},${d},${k},${away}` };
}
export const ALL = [];
for (let a = -9; a <= 9; a++) for (let d = 2; d <= 9; d++) for (let k = -5; k <= 5; k++) {
  const it = card(a, d, k, 2);
  if (a && k && Number.isInteger(it.c) && it.c <= 20 && it.b && Math.abs(it.b) <= 20) ALL.push([a, d, k]);
}
const same = ALL.filter(([a, d]) => Math.abs(a) === d), other = ALL.filter(([a, d]) => Math.abs(a) !== d);
export const make = (r = Math.random, key = 'c1') => card(...pick(r, r() < 0.3 ? same : other), pick(r, [2, 3, 4]), key);
export const FIRST = card(3, 3, 2, 2, 'first');
export const makeDeck = (r = Math.random) => firstDeck(FIRST, make, r, 'c');

export const free = (it, c) => it.a * it.a - it.d * c;
export const slider = (it, open) => ({ label: TEXT.slider, min: it.c - it.away - PLACES + 1, max: open ? it.c + 1 : it.c - it.away, start: it.c - it.away - PLACES + 1, every: true });
export const left = (it) => `{${sqStr(it.a)}|${it.d}} ${it.k < 0 ? '-' : '+'} ${Math.abs(it.k) === 1 ? '' : Math.abs(it.k)}x`;
/** the arranged equation, its free number apart (it is the part that moves); none when it is 0 */
export function line(it, c) {
  const f = free(it, c), a = poly([1, it.b, 0]);
  return f ? { a, hot: signed(f), b: '= 0' } : { a: '', hot: a, b: '= 0' };
}
export function trail(it, { v, far, open }) {
  if (open) return windowAt(valuesOf(slider(it, true)), v).map((x) => ({ x, y: free(it, x), axis: x === it.c }));
  const s = slider(it), got = seenOf(s, Math.min(far, s.max)), all = valuesOf(s).map((x) => (got.includes(x) ? { x, y: free(it, x) } : { x }));
  return [...all, { gap: true }, { x: '?', y: 0, axis: true }];
}
export const head = 'המספר [[c]] נמצא באגף ימין. הזיזו אותו, ועקבו אחרי המספר החופשי במשוואה המסודרת';
export const rows1 = [{ name: 'c =' }];
export function msg1(it, v) {
  if (!Number.isInteger(v)) return WHOLE;
  return `עם [[c = ${num(v)}]] המספר החופשי הוא [[${num(free(it, v))}]], ולא [[0]]`;
}
export const check1 = (it, vals) => noStop(checkBoxes([it.c], plus(vals), (i, v) => msg1(it, v), ['מספר']));
export const rest = (it) => `${poly([1, it.b, 0])} = 0`;
export const solved1 = (it) => `עם [[c = ${it.c}]] לא נשאר מספר חופשי`;

export const ask2 = (it) => `פתרו את המשוואה שנשארה: [[${rest(it)}]]`;
export const rows2 = [{ name: 'x =' }, { name: 'x =' }];
export const check2 = (it, vals) => rootBoxes([0, -it.b], vals, (x) => x * x + it.b * x, 0, ['פתרון הראשון', 'פתרון השני'],
  (i, v, all) => (all.includes(-it.b) ? 'הוציאו [[x]] גורם משותף: מכפלה מתאפסת גם כשהגורם הראשון שווה [[0]]' : null));
export const solved2 = (it) => `[[x${lin(it.b).replace(/^x (.*)$/, '(x $1)')} = 0]], ולכן [[x = 0]] או [[x = ${num(-it.b)}]]`;
export const lesson = 'כשאין מספר חופשי מוציאים [[x]] גורם משותף, ואחד הפתרונות הוא תמיד [[0]]';
export const facts = (it) => (c) => [{ q: `free at ${c}`, value: free(it, c) }];
export const asks = (it) => [{ q: `free at ${it.c}`, value: 0 }, { q: 'solutions', value: -it.b }];
