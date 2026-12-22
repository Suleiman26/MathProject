/* qtype tri-3-1-g "איזה אורך לא ייתכן?": the hypotenuse is given → tick every length that cannot be a leg; then a leg is given → tick every
   length that cannot be the hypotenuse. Any leg shorter than the hypotenuse is possible (and any hypotenuse longer than a leg).
   msg(picked) = the message for a wrong set of ticks (MultiStep of the geometry kit uses it once it has that prop). */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { SETS, rightFig, turnsFor } from './right.js';

export const TEXT = {
  title: 'איזה אורך לא ייתכן?', label1: '1. לא יכול להיות ניצב', label2: '2. לא יכול להיות היתר',
  ask1: 'סמנו את כל האורכים שלא יכולים להיות ניצב', ask2: 'סמנו את כל האורכים שלא יכולים להיות היתר',
  lesson: 'ניצב תמיד קצר מהיתר, גם אם רק קצת. כך בודקים כל תשובה במשולש ישר זווית',
};
/** g = the given length, bad(v) = impossible, how many of the 4 are; `low` = the possible ones are the shorter ones */
function lengths(r, g, low, nBad, withEqual) {
  const near = () => ri(r, 1, 4) / 2;                                   // up to 2 away, in halves: close calls
  const far = () => (r() < 0.5 ? near() : ri(r, 2, Math.min(6, Math.floor(g / 2))));
  const down = () => g - far(), up = () => g + far();
  const out = new Set(withEqual ? [g] : []);
  while (out.size < nBad) out.add(low ? up() : down());
  while (out.size < 4) out.add(low ? down() : up());
  return [...out];
}
const S = (v) => String(v);
export function msgFor(g, bad, step) {
  return (picked) => {
    const vs = picked.map(Number), wrong = vs.filter((v) => !bad.includes(v)), missed = bad.filter((v) => !vs.includes(v));
    if (wrong.length) return step === 1 ? 'סימנתם אורך שקצר מהיתר, והוא כן יכול להיות ניצב' : 'סימנתם אורך שארוך מהניצב, והוא כן יכול להיות היתר';
    const head = missed.length === 1 ? 'חסר עוד אורך' : 'חסרים עוד אורכים', equal = missed.length === 1 && missed[0] === g;
    if (step === 1) return `${head}: ${equal ? 'ניצב קצר מהיתר, לא שווה לו' : 'ניצב תמיד קצר מהיתר'}`;
    return `${head}: ${equal ? 'היתר ארוך מהניצב, לא שווה לו' : 'היתר תמיד ארוך מכל ניצב'}`;
  };
}
const SHAPES = [[3, 4], [4, 3], [5, 8], [8, 5], [5, 7], [7, 5]];
function part(r, step, g, nBad, withEqual, letters) {
  const low = step === 1, four = shuffle(r, lengths(r, g, low, nBad, withEqual)), bad = four.filter((v) => (low ? v >= g : v <= g));
  const [R, p, q] = shuffle(r, letters.split('')), legs = pick(r, SHAPES);
  const fig = rightFig({ r: R, p, q, legs, turn: pick(r, turnsFor(...legs)), marks: low ? { pq: { value: S(g) }, rp: { ask: '?' } } : { rp: { value: S(g) }, pq: { ask: '?' } } });
  return { step, g, fig, opts: four.map((v) => ({ key: S(v), text: `[[${v}]]` })), right: bad.map(S), msg: msgFor(g, bad, step),
    text: low ? `היתר של משולש ישר זווית הוא [[${g}]] ס"מ` : `במשולש ישר זווית אחר, אחד הניצבים הוא [[${g}]] ס"מ`,
    why: low ? `כל ניצב כאן קצר מ-[[${g}]] ס"מ` : `היתר כאן ארוך מ-[[${g}]] ס"מ`,
    figLabel: low ? `משולש ישר זווית: היתר ${g}, ניצב לא ידוע` : `משולש ישר זווית: ניצב ${g}, היתר לא ידוע` };
}
/** kind = how many are impossible in each step */
export function makeCard(r, kind, key) {
  const [s1, s2] = shuffle(r, SETS), h = ri(r, 7, 20);
  let leg; do { leg = ri(r, 6, 16); } while (leg === h);
  const one = part(r, 1, h, +kind[0], r() < 0.6, s1), two = part(r, 2, leg, +kind[1], r() < 0.6, s2);
  const id = (x) => `${x.g}:${x.opts.map((o) => +o.key).sort((a, b) => a - b)}`;
  return { key, kind, one, two, sig: `${id(one)}|${id(two)}` };
}
export const KINDS = ['11', '12', '13', '21', '22', '23', '31', '32', '33'];
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS), makeCard, 'np');
