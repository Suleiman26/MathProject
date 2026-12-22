/* Test helpers of the four "match" types (batch M1): reads the maths the student sees and works with its VALUES, so a test
   never trusts the generator. calc('{6|x} + 5', 2) → 8; sidesAt('x^2 = 16', 4) → [16, 16]; tex = the pieces of a text. */
import { readFileSync } from 'node:fs';
export function calc(src, x) {
  const s = src.replace(/\s/g, ''); let i = 0;
  const sum = () => { let v = 0, sg = 1; if (s[i] === '-') { sg = -1; i++; } v = sg * prod(); while (s[i] === '+' || s[i] === '-') { const m = s[i++] === '-' ? -1 : 1; v += m * prod(); } return v; };
  const prod = () => { let v = pow(); for (;;) { if (s[i] === '*') { i++; v *= pow(); } else if (s[i] && /[\d(x{]/.test(s[i])) v *= pow(); else return v; } };
  const pow = () => { const v = atom(); if (s[i] === '^') { i++; if (s[i++] !== '2') throw new Error(src); return v * v; } return v; };
  const atom = () => {
    if (s[i] === '(') { i++; const v = sum(); if (s[i++] !== ')') throw new Error(src); return v; }
    if (s[i] === '{') { i++; const a = sum(); if (s[i++] !== '|') throw new Error(src); const b = sum(); if (s[i++] !== '}') throw new Error(src); return a / b; }
    if (s[i] === 'x') { i++; return x; }
    const m = /^\d+/.exec(s.slice(i)); if (!m) throw new Error(`${src} at ${i}`); i += m[0].length; return Number(m[0]);
  };
  const v = sum(); if (i < s.length) throw new Error(`${src}: ${s.slice(i)}`); return v;
}
export const sidesAt = (eq, x) => eq.split(' = ').map((t) => calc(t, x));
export const isRoot = (eq, x) => { const [l, r] = sidesAt(eq, x); return Math.abs(l - r) < 1e-9; };
/** equal for many x (two polynomials of degree ≤ 4) */
export const sameExpr = (a, b) => [-7.3, -3.1, -0.7, 0.4, 1.9, 5.3, 8.7].every((x) => Math.abs(calc(a, x) - calc(b, x)) < 1e-6);
export const pieces = (t) => [...t.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
/** how the cards of `n` rounds fall into the boxes: { '2-2-1-1': share, … } and the share with 3 in one box */
export function splitsOf(deal, spec, n) {
  const out = {}; let three = 0;
  for (let i = 0; i < n; i++) {
    const s = spec(deal()), k = s.boxes.map((b) => s.cards.filter((c) => c.box === b.id).length).sort((a, b) => b - a);
    out[k.join('-')] = (out[k.join('-')] || 0) + 1; if (k[0] > 2) three++;
  }
  return { splits: Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Number((v / n).toFixed(3))])), three: three / n };
}
/** the type's list entry stays lazy */
export const listed = (id, comp) => readFileSync(new URL('./more.jsx', import.meta.url), 'utf8').includes(`id: '${id}'`) && readFileSync(new URL('./more.jsx', import.meta.url), 'utf8').includes(`lazyType(() => import('./${comp}'))`);
