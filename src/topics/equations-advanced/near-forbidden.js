/* "ליד האסור" (qtypes ea-4-3-e "מה קורה ליד האסור?"), chapter "4 — לינארית עם מכנה", its third level "נעלם במכנה" (slider plan
   2026-12-21 + Fable). A column shows the value of {k|x - p} at eight uneven places around p: p ± 1, 0.5, 0.2, 0.1 (every value whole);
   p itself is not one of them until the exercise is over. The slider only shows facts. Step 1 (typed): the values at p + 0.01 and
   p - 0.01. Step 2 (typed): where the value is 1 or -1 (past the slider). Step 3 (tap): the value at p itself.
   Changed: his two targets (3 and -6) are read off the slider, so the questions lie closer and further than it reaches.
   Cards: k = 2..9, p = ±1..±9, target ±1. Pure logic. Tests: node --test …/near-forbidden.test.mjs */
import { num, signed } from '../new/core.js';
import { ri, nz, pick, shuffle, plus, noStop, lin } from './more-kit.js';
import { checkBoxes } from '../statistics/num-check.js';
import { show } from '../../components/slide/slide-core.js';
import { firstDeck } from './sl2-kit.js';

export const TEXT = {
  title: 'ליד האסור', slider: 'המספר ⁦x⁩', table: 'הערכים שראיתם', names: ['x', 'ערך'], label1: '1. עוד יותר קרוב', label2: '2. רחוק מהאסור', label3: '3. במספר עצמו',
};
const OFF = [-1, -0.5, -0.2, -0.1, 0.1, 0.2, 0.5, 1];
const r2 = (v) => +v.toFixed(2);
export const STEP = 0.01;
/** the value at p + d */
export const valueOff = (it, d) => r2(it.k / d);
export const valueAt = (it, x) => { const d = r2(x - it.p); return d === 0 ? null : valueOff(it, d); };
export function card(k, p, t, order, key) {
  return { key, k, p, t, order, frac: `{${k}|${lin(-p)}}`, ans: [100 * k, -100 * k], far: p + t * k, sig: `${k},${p},${t}` };
}
export const make = (r = Math.random, key = 'n1') => card(ri(r, 2, 9), nz(r, -9, 9), pick(r, [1, -1]), shuffle(r, ['none', 'zero', 'big']), key);
export const FIRST = card(6, 2, 1, ['zero', 'none', 'big'], 'first');
export const makeDeck = (r = Math.random) => firstDeck(FIRST, make, r, 'n');

export const stops = (it, open) => (open ? [...OFF.slice(0, 4), 0, ...OFF.slice(4)] : OFF).map((d) => r2(it.p + d));
export const slider = (it, open) => ({ label: TEXT.slider, stops: stops(it, open), start: r2(it.p + 1), every: true, ...(open && it.p < 0 && { tick: (x) => (Math.abs(Math.abs(x - it.p) - 0.5) < 1e-9 ? '' : num(x).replace('-', '−')) }) }); // nine numbers with a minus: two of them stay without a label
/** columns longer than 6k are cut at the frame: only the two nearest places (10k) */
export const frame = (it) => [-6 * it.k, 6 * it.k];
/** the number put in: "1.5 - 2" */
const put = (it, x) => `${num(x)} ${signed(-it.p)}`;
export function line(it, x) {
  const v = valueAt(it, x);
  if (v === null) return `[[${put(it, x)} = 0]], ולכן אין ערך`;
  return { a: `{${it.k}|${put(it, x)}} = {${it.k}|${num(r2(x - it.p))}} =`, hot: num(v) };
}
/** the copy beside the boxes: the two ends and the four places near the forbidden number (eight do not fit on a small phone) */
export const trail = (it, got) => stops(it).filter((x, i) => i !== 1 && i !== 6).map((x) => (got.includes(x) ? { x, y: valueAt(it, x) } : { x }));
export const head = (it) => `המכנה של [[${it.frac}]] מתאפס ב-[[x = ${num(it.p)}]], ולכן המספר הזה אסור. הזיזו את [[x]] לעברו משני הצדדים, ועקבו אחרי ערך השבר`;

export const points1 = (it) => [r2(it.p + STEP), r2(it.p - STEP)];
export const ask1 = 'מתקרבים עוד יותר. מה יהיה ערך השבר?';
export const rows1 = (it) => points1(it).map((x) => ({ name: `ב-⁦x = ${show(x)}⁩` }));
export function msg1(it, i, v) {
  const x = points1(it)[i], den = i ? -STEP : STEP, at = `ב-[[x = ${num(x)}]]`, near = [1, 0.5, 0.2, 0.1].find((d) => valueOff(it, d) === Math.abs(v));
  if (v === 0) return `שבר שווה [[0]] רק כשהמונה שווה [[0]], וכאן המונה הוא [[${it.k}]]`;
  if (v === -it.ans[i]) return `${at} המכנה הוא [[${num(den)}]], מספר ${i ? 'שלילי' : 'חיובי'}. בדקו את הסימן`;
  if (Math.abs(v - it.k * den) < 1e-9) return `[[${num(v)}]] מתקבל כשכופלים ${i ? 'במספר ' : 'ב-'}[[${num(den)}]], אבל כאן מחלקים`;
  if (near) { const y = r2(it.p + Math.sign(v) * near); return `[[${num(v)}]] הוא הערך ב-[[x = ${num(y)}]], ושם המכנה הוא [[${num(r2(y - it.p))}]]`; }
  return `${at} המכנה הוא [[${num(den)}]], ובו מחלקים את [[${it.k}]]`;
}
export const check1 = (it, vals) => noStop(checkBoxes(it.ans, plus(vals), (i, v) => msg1(it, i, v), points1(it).map((x) => `ערך ב-⁦x = ${show(x)}⁩`)));
export const solved1 = (it) => `[[{${it.k}|${STEP}} = ${it.ans[0]}]] וגם [[{${it.k}|-${STEP}} = ${it.ans[1]}]]`;

export const ask2 = (it) => `ועכשיו מתרחקים. באיזה [[x]] ערך השבר הוא [[${it.t}]]?`;
export const rows2 = [{ name: 'x =' }];
export function msg2(it, v) {
  const at = `ב-[[x = ${num(v)}]]`, d = +(v - it.p).toFixed(4);
  if (d === 0) return `${at} המכנה הוא [[0]]: זה המספר האסור`;
  if (Math.abs(v) > 9999 || r2(v) !== v) return `מחפשים מספר שלם שבו [[${it.frac} = ${it.t}]]`;
  return Number.isInteger(it.k / d) ? `${at} המכנה הוא [[${num(d)}]], והערך הוא [[${num(it.k / d)}]]` : `${at} המכנה הוא [[${num(d)}]], והשבר [[{${it.k}|${num(d)}}]] לא שווה [[${it.t}]]`;
}
export const check2 = (it, vals) => noStop(checkBoxes([it.far], plus(vals), (i, v) => msg2(it, v), ['מספר']));
export const solved2 = (it) => `ב-[[x = ${num(it.far)}]] מקבלים [[{${it.k}|${num(it.t * it.k)}} = ${it.t}]]`;

const OPT = { none: 'אין ערך', zero: '[[0]]', big: 'מספר גדול מאוד' };
export const step3 = (it) => ({
  label: TEXT.label3, ask: `ומה ערך השבר ב-[[x = ${num(it.p)}]] בדיוק?`, opts: it.order.map((key) => ({ key, text: OPT[key] })), right: 'none',
  why: `המכנה הוא [[${put(it, it.p)} = 0]], ואסור לחלק ב-[[0]]`,
  wrong: (said) => (said === 'zero' ? `שבר שווה [[0]] רק כשהמונה שווה [[0]], וכאן המונה הוא [[${it.k}]] והמכנה [[0]]`
    : `רק ליד המספר האסור הערכים מתרחקים מ-[[0]], אבל ב-[[x = ${num(it.p)}]] עצמו המכנה הוא [[0]], ואסור לחלק בו`),
});
export const lesson = 'ככל שמתקרבים למספר האסור, המכנה קרוב יותר ל-[[0]] והערך רחוק יותר מ-[[0]], ובמספר האסור עצמו אין ערך';
export const facts = (it) => (x) => [{ q: `value at ${x}`, value: valueAt(it, x) }];
export const asks = (it) => [...points1(it).map((x, i) => ({ q: `value at ${x}`, value: it.ans[i] })), { q: `place of ${it.t}`, value: it.far }, { q: `value at ${it.p}`, value: null }];
