/* Test helper of the chapter-4 typed types (pr-4-1-a, pr-4-2-g, pr-4-2-h, pr-4-3-b): an independent exact reader of
   the written math (M syntax), by SQUARES (every value shown is ≥ 0, so equal squares ⇔ equal values).
   Rationals are [n, d] BigInt. Forms: 12, 0.36, 3^2, (X)^2, {A|B}, √N, c√N, √(X), c√(X), products "a · b · c". */
const B = BigInt;
const g = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const norm = ([n, d]) => { const k = g(n, d) || 1n; return [n / k, d / k]; };
const mul = (x, y) => norm([x[0] * y[0], x[1] * y[1]]);
const div = (x, y) => norm([x[0] * y[1], x[1] * y[0]]);
export const eqR = (x, y) => x[0] * y[1] === y[0] * x[1];
function dec(s) {
  const m = /^(\d+)(?:\.(\d+))?$/.exec(s);
  if (!m) throw new Error(`not a number: ${s}`);
  const f = m[2] || '';
  return norm([B(m[1] + f), 10n ** B(f.length)]);
}
/** split at top-level " · " */
function factors(s) {
  const out = [];
  let depth = 0, cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(' || ch === '{') depth++;
    if (ch === ')' || ch === '}') depth--;
    if (depth === 0 && s.startsWith(' · ', i)) { out.push(cur); cur = ''; i += 2; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim());
}
/** the plain value of a root-free product (inside a root) */
function val(s) {
  return factors(s).reduce((acc, f) => {
    let m;
    if ((m = /^\{(.+)\|(.+)\}$/.exec(f))) return mul(acc, div(val(m[1]), val(m[2])));
    if ((m = /^(\d+(?:\.\d+)?)\^2$/.exec(f))) { const v = dec(m[1]); return mul(acc, mul(v, v)); }
    if (f.includes('√')) throw new Error(`root inside: ${s}`);
    return mul(acc, dec(f));
  }, [1n, 1n]);
}
/** the SQUARE of one side */
export function sq(s) {
  s = String(s).replace(/\u00a0/g, ' ').trim();
  return factors(s).reduce((acc, f) => {
    let m;
    if ((m = /^\((.+)\)\^2$/.exec(f))) { const v = sq(m[1]); return mul(acc, mul(v, v)); }
    if ((m = /^(\d+(?:\.\d+)?)\^2$/.exec(f))) { const v = dec(m[1]); return mul(acc, mul(mul(v, v), mul(v, v))); }
    if ((m = /^\{(.+)\|(.+)\}$/.exec(f))) return mul(acc, div(sq(m[1]), sq(m[2])));
    if ((m = /^(\d*)√\((.+)\)$/.exec(f))) { const c = m[1] ? dec(m[1]) : [1n, 1n]; return mul(acc, mul(mul(c, c), val(m[2]))); }
    if ((m = /^(\d*)√(\d+(?:\.\d+)?)$/.exec(f))) { const c = m[1] ? dec(m[1]) : [1n, 1n]; return mul(acc, mul(mul(c, c), dec(m[2]))); }
    const v = dec(f);
    return mul(acc, mul(v, v));
  }, [1n, 1n]);
}
/** every "=" of a chain true */
export const chainTrue = (s) => { const p = String(s).replace(/\u00a0/g, ' ').split(' = '); return p.slice(1).every((x, i) => eqR(sq(p[i]), sq(x))); };
export const lastSide = (s) => { const p = String(s).replace(/\u00a0/g, ' ').split(' = '); return p[p.length - 1]; };
export const allMath = (t) => [...String(t).matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
/** text checks: clean, [[ ]] balanced, every claimed chain true, every "[[A]], ולא/אבל [[B]]" really differs */
export function textOk(assert, t) {
  assert.ok(!/undefined|NaN|null|\[object/.test(t), t);
  assert.ok(!/ {2}/.test(t), `double space: ${t}`);
  assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
  assert.ok(!/\]\]\. \[\[/.test(t), t);
  for (const m of allMath(t)) if (m.includes(' = ')) assert.ok(chainTrue(m), `false: ${m} in ${t}`);
  for (const m of String(t).matchAll(/\[\[([^\]]*)\]\], (?:ולא|אבל) \[\[([^\]]*)\]\]/g)) {
    assert.ok(!eqR(sq(lastSide(m[1])), sq(lastSide(m[2]))), `not different: ${m[0]}`);
  }
}
export function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
