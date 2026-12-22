/* Small pure helpers of slider batch 2 (qtypes ea-6-5-e, ea-2-2-f, ea-4-3-e, ea-6-2-d, ea-7-3-d; list ./more.jsx).
   The slider: src/components/slide. Tests: every type's own test + ./sl2-kit.test.mjs. */
import { readNum } from '../statistics/num-check.js';
import { deckOf, bag } from './more-kit.js';
import { SEEN, valuesOf, passed } from '../../components/slide/slide-core.js';

export const SEEN2 = 'כבר בדקתם את המספרים האלה';
/** a number step: the same wrong value again is not a new try. mem = a Set kept for the page; key = the exercise + the step.
    The note repeats what was said about it; it is not counted. */
export function onceOnly(mem, key, check) {
  return (vals) => {
    const r = check(vals);
    if (!r.ok || r.ok.every(Boolean)) return r;
    const k = `${key}|${vals.map(readNum).join('|')}`;
    if (!mem.has(k)) { mem.add(k); return r; }
    return { missing: [r.ok.indexOf(false)], note: `${vals.length > 1 ? SEEN2 : SEEN}: ${r.msgs[0]}` };
  };
}
/** his (or the chosen) card first, then the deck; the first card does not come back */
export function firstDeck(first, make, r, prefix) {
  const again = (q, kind, key) => { let it = make(q, key); while (it.sig === first.sig) it = make(q, key); return it; };
  const deck = deckOf(r, bag(r, ['x']), again, prefix);
  let n = 0;
  return () => { n += 1; return n === 1 ? first : deck(); };
}
/** whole numbers a..b */
export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** the places of a LOOK slider passed so far */
export const seenOf = (slider, far) => passed(valuesOf(slider), slider.start, far);
export const WHOLE = 'מחפשים מספר שלם';
