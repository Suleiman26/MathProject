/* Test helper (not shipped): an independent exact reader of the math strings the typed chapter-3 types show.
   It evaluates a shown string ("(-2x^3)^2", "{(x^2y)^3 · z|x^4yz}", "x^4 · x^0 ÷ x^2" …) with BigInt fractions at
   given letter values, so every test checks the SHOWN question against the expected answer by substitution.
   Grammar: expr = prod (('+' | '-') prod)* (added for chapter 2: sums and differences) ;
   prod = ['-'] term (('·' | '÷') ['-'] term)* ; term = factor+ (side by side = times) ;
   factor = atom ['^' (digits | '-'digits | '{' expr '}')] ; atom = number (decimals too) | letter | '(' expr ')' | '{' expr '|' expr '}'. */

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { if (d === 0n) throw new Error('divide by 0'); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => Q(a.n * b.d, a.d * b.n);
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
function pow(a, e) {
  if (e.d !== 1n) throw new Error('fraction exponent');
  let k = e.n;
  if (k < 0n) { a = Q(a.d, a.n); k = -k; }
  return Q(a.n ** k, a.d ** k);
}
export const eqQ = (a, b) => a.n === b.n && a.d === b.d;
export const toQ = (x) => Q(BigInt(x));

export function evaluate(src, vars) {
  const s = String(src).replace(/[  ]/g, '').replace(/[−–]/g, '-');
  let i = 0;
  const peek = () => s[i];
  const eat = (c) => { if (s[i] !== c) throw new Error(`expected ${c} at ${i} in ${s}`); i++; };
  function expr() {
    let v = prod();
    while (peek() === '+' || peek() === '-') {
      const op = s[i++];
      const t = prod();
      v = add(v, op === '+' ? t : Q(-t.n, t.d));
    }
    return v;
  }
  function prod() {
    let neg = false;
    if (peek() === '-') { neg = true; i++; }
    let v = term();
    if (neg) v = Q(-v.n, v.d);
    while (peek() === '·' || peek() === '÷') {
      const op = s[i++];
      let n2 = false;
      if (peek() === '-') { n2 = true; i++; }
      let t = term();
      if (n2) t = Q(-t.n, t.d);
      v = op === '·' ? mul(v, t) : div(v, t);
    }
    return v;
  }
  function term() {
    let v = factor();
    while (i < s.length && !'·÷)|}+-'.includes(peek())) v = mul(v, factor());
    return v;
  }
  function factor() {
    const b = atom();
    if (peek() !== '^') return b;
    i++;
    let e;
    if (peek() === '{') { i++; e = expr(); eat('}'); } else {
      const m = /^-?\d+/.exec(s.slice(i));
      if (!m) throw new Error(`bad exponent at ${i} in ${s}`);
      i += m[0].length; e = Q(BigInt(m[0]));
    }
    return pow(b, e);
  }
  function atom() {
    const c = peek();
    if (c === '(') { i++; const v = expr(); eat(')'); return v; }
    if (c === '{') { i++; const a = expr(); eat('|'); const b = expr(); eat('}'); return div(a, b); }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if (m) { i += m[0].length; const [w, f = ''] = m[0].split('.'); return Q(BigInt(w + f), 10n ** BigInt(f.length)); } // decimals added for pr-2-6-g
    if (/[a-zA-Z]/.test(c)) { i++; if (!(c in vars)) throw new Error(`no value for ${c}`); return toQ(vars[c]); }
    throw new Error(`unexpected "${c}" at ${i} in ${s}`);
  }
  const v = expr();
  if (i !== s.length) throw new Error(`left over at ${i} in ${s}`);
  return v;
}

/** the shared text checks: no undefined/NaN, no double spaces, [[ ]] balanced, never "]]. [[" */
export function cleanText(assert, s) {
  assert.ok(!/undefined|NaN|null|\[object/.test(s), s);
  assert.ok(!/ {2}/.test(s), s);
  assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
  assert.ok(!/\]\]\. \[\[/.test(s), s);
}

/** a seeded random for the deck tests */
export function seeded(seed = 11) { let r = seed; return () => ((r = (r * 16807) % 2147483647) / 2147483647); }
