/* The exponent balance (qtypes pr-3-4-e, pr-3-6-d): shared pure logic, no React. View: ./ExpBalance.jsx.
   A pan's weight = the sum of its exponents. The beam tilts by the difference (left − right).
   Math strings are for M (src/topics/new/rich.jsx): "^{…}" a raised exponent, "−" a real minus sign.
   Test: node --test src/topics/powers-roots/exp-balance-core.test.mjs */

export const MINUS = '−';
/** a number with a real minus sign */
export const num = (n) => (n < 0 ? `${MINUS}${-n}` : String(n));
/** v to the power e, always braced (so "−5" and "12" stay raised whole) */
export const pw = (v, e) => `${v}^{${num(e)}}`;

/** "3 + 5 − 2" from signed parts [3, 5, −2] (the first one keeps its own sign) */
export function signedSum(parts) {
  return parts.map((p, i) => (i === 0 ? num(p) : p < 0 ? ` ${MINUS} ${-p}` : ` + ${p}`)).join('');
}

/** the beam angle in degrees for a difference d = left − right: left heavier → negative (left end down) */
export function tiltDeg(d) {
  if (!d) return 0;
  const a = Math.min(12, 2.5 + 1.1 * Math.abs(d));
  return d > 0 ? -a : a;
}

/** how far the pans move, as a share of the half-beam: left = −sin, right = +sin */
export function panShift(deg) {
  const s = Math.sin((deg * Math.PI) / 180);
  return { L: Number((-s).toFixed(4)), R: Number(s.toFixed(4)) };
}

/** a FigStep check per card: check(card) → (value) → result. The same wrong value again = a note, not a second try.
    `keyOf` = what makes two values the same try. */
export function onceEach(judge, keyOf = String) {
  let key = null; // the card
  let last = null; // its last wrong value
  return (card) => (value) => {
    if (key !== card.key) { key = card.key; last = null; }
    const k = keyOf(value);
    if (k === last) return { empty: true, note: SAME };
    const r = judge(card, value);
    if (!r.ok && !r.empty) last = k;
    return r;
  };
}
export const SAME = 'כבר בדקתם את התשובה הזאת, שנו אותה ובדקו שוב';

export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const LETTERS = ['x', 'a', 'm', 'y', 'b', 'k'];

/** a deck over a card maker: never the same letter twice in a row, never the same card twice within 10 */
export function deckOf(make, r = Math.random) {
  let last = -1;
  const seen = [];
  return () => {
    let i;
    do i = ri(r, 0, LETTERS.length - 1); while (i === last);
    last = i;
    let c;
    do c = make(r, LETTERS[i]); while (seen.includes(c.key));
    seen.push(c.key);
    if (seen.length > 10) seen.shift();
    return c;
  };
}
