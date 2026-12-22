/* Shared by the four "match" types of equations-advanced (qtypes ea-6-4-e, ea-5-1-e, ea-6-3-d + ea-2-3-f, ea-5-3-f; batch M1):
   answers = the boxes, questions = the cards of the shared sorting step (src/components/sort, layout 'stack'); a box may take
   several cards or stay empty. Polynomials: [c2, c1, c0]. Pure, no React. Test helpers: ./match-testkit.mjs */
import { shuffle } from './more-kit.js';
import { firstThen } from '../../components/sort/sort-core.js';

const mono = (c, d) => (d === 0 ? String(c) : `${c === 1 ? '' : c}${d === 2 ? 'x^2' : 'x'}`);
/** a polynomial with its terms in a chosen order of powers: ([1, -12, 36], [0, 2, 1]) → "36 + x^2 - 12x" */
export const inOrder = (coefs, order = [2, 1, 0]) => order.filter((d) => coefs[2 - d]).map((d, i) => {
  const c = coefs[2 - d];
  return `${i ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : ''}${mono(Math.abs(c), d)}`;
}).join('');
/** the spoken text of a card: a fraction is "a/(b)" */
const wrap = (s) => (/[ ]/.test(s) ? `(${s})` : s);
export const spoken = (math) => math.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, a, b) => `${wrap(a)}/${wrap(b)}`).replace(/\^2/g, '²').replace(/-/g, '−');
/** a finished round: the cards shuffled, with ids; sig = the same round, whatever the order */
export const roundOf = (r, it, cards) => ({
  ...it, cards: (r ? shuffle(r, cards) : cards).map((c, i) => ({ ...c, id: `k${i}`, say: spoken(c.math) })), sig: cards.map((c) => c.math).sort().join('|'),
});
/** looks = [card text → true / false]: does one of them alone (either way round) sort a whole round of two boxes? Then it is dealt again */
export const looksSolve = (looks, cards, first) => looks.some((f) => { const hit = cards.map((c) => f(c.math) === (c.box === first)); return hit.every(Boolean) || !hit.some(Boolean); });
/** the deck of a type: its fixed first rounds, then make(r); never the same round twice in a row */
export function matchDeck(first, make, r = Math.random) {
  let n = 0, last = '';
  return firstThen(first, () => {
    let it = make(r);
    for (let t = 0; t < 30 && it.sig === last; t++) it = make(r);
    last = it.sig;
    return { ...it, key: `c${++n}` };
  });
}
