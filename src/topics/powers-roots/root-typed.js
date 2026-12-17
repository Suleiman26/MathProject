/* Shared helpers of the typed chapter-4 types (qtypes pr-4-1-a, pr-4-2-g, pr-4-3-b): the screen is ./RootSteps.jsx;
   each type's own logic file builds its cards. Pure logic, no React.
   card = { key, lesson, steps: [{ label, ask?, row: [piece], check(vals), solved }] }
   piece = { t: 'm', s } fixed math (M syntax: "√(…)" = the shared <Root>, "{a|b}" a fraction)
         | { t: 'in', aria, wide?, dec? } a number box | { t: 'frac', aria: [top, bottom] } two boxes as a fraction
         | { t: 'root', parts: [piece] } the parts under one root bar.
   check(vals) → { empty } | { note } (not counted) | { ok } | { msg } (a counted mistake). */
export { ri, sp, NB, readInt, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';

const B = BigInt;
export const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };

/** a typed decimal ("0.6", ".6", "0,6", "12") → { n, d } exact (BigInt, d a power of 10) | '' (empty) | NaN */
export function readDec(s) {
  const t = String(s == null ? '' : s).replace(/,/g, '.').trim();
  if (!t) return '';
  const m = /^(\d{0,6})(?:\.(\d{1,4}))?$/.exec(t);
  if (!m || (!m[1] && !m[2]) || /^\d*\.$/.test(t)) return NaN;
  const f = m[2] || '';
  return { n: B((m[1] || '0') + f), d: 10n ** B(f.length) };
}
/** exact decimal text of n / 10^k (no trailing zeros) */
export function decText(n, k) {
  n = B(n);
  if (k === 0) return n.toString();
  const s = n.toString().padStart(k + 1, '0');
  const out = `${s.slice(0, -k)}.${s.slice(-k)}`.replace(/0+$/, '').replace(/\.$/, '');
  return out;
}
/** a bag of `kinds`, shuffled; each kind once per round */
export function bagOf(kinds, r = Math.random) {
  let bag = [];
  return () => {
    if (!bag.length) {
      bag = kinds.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    return bag.shift();
  };
}
