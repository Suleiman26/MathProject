/* The equation of a right triangle, written by the student and solved line by line (fixes board #208, #209, Sulaiman).
   Pure logic, no React. Screen: ./PythSteps.jsx. Tests: node --test src/components/eqbox/pyth-core.test.mjs

   A spec says what is known in this exercise:
     { kind: 'hyp', known: [leg, leg], what }        x is the hypotenuse:  a² + b² = x²
     { kind: 'leg', known: [leg, hyp], what }        x is a leg:           x² + a² = c²   (known[1] is always the hypotenuse)
     what    = what x stands for, in Hebrew ("אורך השביל")
     name    = the side's name when it has one ('AC'): typed instead of x it is read as x
     other(v, sq) = the message for a number that is not a side of this triangle, sq = typed with ² (or null: the general one)
     miss(v) = the message when the known side v is not in the equation (or null: the general one)
     hidden  = known sides that the student has to find alone (half the base): no message says such a number before it is typed
     near(v) = the typed root is close enough (an exercise that rounds); without it: exactly the root

   readEq(text) reads ANY equation of numbers and one letter ( + − · / ² √ and brackets, no eval ): every side is a list of terms,
   every term keeps what was typed and its value as c0 + c1·x + c2·x². So an equation is judged by its MEANING: right when the
   only positive x that solves it is the side that is asked. */

/* ── reading ─────────────────────────────────────────────────────────── */
class Bad extends Error {}
const EPS = 1e-9;
const zero = (v) => Math.abs(v) < EPS;
const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]);
function mul(a, b) {
  const o = [0, 0, 0];
  a.forEach((x, i) => b.forEach((y, j) => { const p = x * y; if (zero(p)) return; if (i + j > 2) throw new Bad(); o[i + j] += p; }));
  return o;
}
const isConst = (p) => zero(p[1]) && zero(p[2]);
const same = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
/** a number as it is written: no floating tail */
export const D = (v) => String(Math.round(v * 1e4) / 1e4);

export const clean = (s) => String(s ?? '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\^\s*2|\*\*\s*2/g, '²').replace(/[−–—]/g, '-').replace(/[·×⋅]/g, '*').replace(/[:÷]/g, '/').replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, '');

/** the string of one side → tokens; a two-letter name (AC) that is the asked side is read as x */
function tokens(s, name) {
  const out = [], twin = name && name.length === 2 ? [name, name[1] + name[0]] : [];
  for (let i = 0; i < s.length;) {
    const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (m) { out.push({ t: 'n', v: Number(m[0]), s: m[0] }); i += m[0].length; continue; }
    const c = s[i];
    if (twin.includes(s.slice(i, i + 2))) { out.push({ t: 'x', s: 'x', l: 'x' }); i += 2; continue; }
    if (/[a-zA-Z]/.test(c)) { out.push({ t: 'x', s: c.toLowerCase(), l: c.toLowerCase() }); i += 1; continue; }
    if ('+-*/()²√'.includes(c)) { out.push({ t: c, s: c }); i += 1; continue; }
    throw new Bad();
  }
  return out;
}
/* sum → its terms; product, power, root. Every node: { k, p (its value), … } */
function reader(ts) {
  let i = 0;
  const at = (...t) => i < ts.length && t.includes(ts[i].t);
  function atom() {
    let n;
    if (at('n')) { const x = ts[i++]; n = { k: 'num', p: [x.v, 0, 0], v: x.v }; }
    else if (at('x')) { i += 1; n = { k: 'x', p: [0, 1, 0] }; }
    else if (at('(')) { i += 1; const a = sum(); if (!at(')')) throw new Bad(); i += 1; n = { k: 'par', p: total(a), a }; }
    else if (at('√')) { i += 1; const a = at('(') ? (() => { i += 1; const q = sum(); if (!at(')')) throw new Bad(); i += 1; return q; })() : [{ g: 1, n: atom() }]; const p = total(a); n = { k: 'root', p: isConst(p) && p[0] >= 0 ? [Math.sqrt(p[0]), 0, 0] : null, in: p, a }; }
    else throw new Bad();
    while (at('²')) { i += 1; n = { k: 'sq', p: n.p ? mul(n.p, n.p) : n.in, a: n }; }
    return n;
  }
  function product() {
    let n = atom();
    while (at('*', '/', 'n', 'x', '(', '√')) {
      const over = at('/');
      if (at('*', '/')) i += 1;
      const b = atom();
      if (!n.p || !b.p) throw new Bad();
      if (over) { if (!isConst(b.p) || zero(b.p[0])) throw new Bad(); n = { k: 'div', p: n.p.map((v) => v / b.p[0]), a: n, b }; }
      else n = { k: 'mul', p: mul(n.p, b.p), a: n, b };
    }
    return n;
  }
  function sum() {
    const out = [];
    let g = 1;
    if (at('+', '-')) { g = at('-') ? -1 : 1; i += 1; }
    for (;;) {
      const from = i, n = product();
      out.push({ g, n, s: ts.slice(from, i).map((x) => ('+-'.includes(x.t) ? ` ${x.s} ` : x.s)).join('') });
      if (!at('+', '-')) return out;
      g = at('-') ? -1 : 1; i += 1;
    }
  }
  const all = sum();
  if (i < ts.length) throw new Bad();
  return all;
}
function total(terms) {
  return terms.reduce((o, t) => { if (!t.n.p) throw new Bad(); return add(o, t.n.p, t.g); }, [0, 0, 0]);
}
const joined = (terms) => terms.map((t, i) => `${t.g < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${t.s}`).join('');
/** a side as the math of rich.jsx (M): raised exponents, a real root */
export const pretty = (s) => s.replace(/²/g, '^2');

export const NOTE = {
  empty: 'כתבו את המשוואה בתיבה', noEq: 'במשוואה יש סימן [[=]] בין שני אגפים', side: 'חסר אגף: כותבים משהו משני הצדדים של [[=]]',
  power: 'את הסימן של "בריבוע" כותבים עם המקש [[²]]', broken: 'משהו לא שלם במשוואה. בדקו שאחרי כל סימן פעולה יש מספר או [[x]]',
  letters: 'כתבו במספרים את האורכים הידועים. רק הצלע שמחפשים היא אות, [[x]]', noX: 'חסר הנעלם: את הצלע שמחפשים מסמנים ב-[[x]]',
  answer: 'זו כבר תשובה, ולא משוואה. אם מצאתם את האורך, כתבו אותו בתיבת התשובה',
};
/** what was typed → { L, R (terms), letter, text } | { note } (nothing wrong yet: it is not an equation) */
export function readEq(text, name) {
  const s = clean(text);
  if (!s) return { note: NOTE.empty };
  if (/[a-zA-Z]\d/.test(s)) return { note: NOTE.power };
  const parts = s.split('=');
  if (parts.length !== 2) return { note: NOTE.noEq };
  if (!parts[0] || !parts[1]) return { note: NOTE.side };
  try {
    const [a, b] = parts.map((q) => tokens(q, name)), ls = [...new Set([...a, ...b].filter((x) => x.t === 'x').map((x) => x.l))];
    if (ls.length > 1) return { note: NOTE.letters };
    const L = reader(a), R = reader(b);
    if (!ls.length) return { note: NOTE.noX };
    const lone = (t) => t.length === 1 && t[0].g > 0 && t[0].n.k, num = (t) => t.length === 1 && t[0].n.k === 'num';
    if ((lone(L) === 'x' && num(R)) || (lone(R) === 'x' && num(L))) return { note: NOTE.answer };
    return { L, R, letter: ls[0], text: `${joined(L)} = ${joined(R)}` };
  } catch (e) { if (e instanceof Bad) return { note: NOTE.broken }; throw e; }
}

/* ── judging ─────────────────────────────────────────────────────────── */
export const squareOfX = (spec) => { const [a, b] = spec.known; return spec.kind === 'hyp' ? a * a + b * b : b * b - a * a; };
export const valueOfX = (spec) => Math.sqrt(squareOfX(spec));

/** "x = √(…)" and "√(…) = 15": both sides squared. → { L, R, lifted } */
function lift(eq) {
  const one = (t) => (t.length === 1 && t[0].g > 0 ? t[0] : null), l = one(eq.L), r = one(eq.R);
  const [root, rest] = l && l.n.k === 'root' ? [l, r] : r && r.n.k === 'root' ? [r, l] : [null, null];
  if (!root || !rest || !rest.n.p) return eq;
  const sq = { g: 1, s: rest.n.k === 'x' || rest.n.k === 'num' ? `${rest.s}²` : `(${rest.s})²`, n: { k: 'sq', p: mul(rest.n.p, rest.n.p), a: rest.n } };
  return root === l ? { ...eq, L: root.n.a, R: [sq], lifted: true } : { ...eq, L: [sq], R: root.n.a, lifted: true };
}
const meansX = (eq, x2) => { const p = add(total(eq.L), total(eq.R), -1); return zero(p[1]) && !zero(p[2]) && same(-p[0] / p[2], x2); };

/* every number and every x of the equation, with "is it squared"; k·k counts as k², (24/2) as one number */
function leaves(n, sq, out) {
  if (n.k === 'num') out.nums.push({ v: n.v, sq });
  else if (n.k === 'x') out.xs.push({ sq });
  else if (n.k === 'sq') { if (n.a.k === 'par' && n.a.a.length > 1) out.sumSq = true; leaves(n.a, true, out); }
  else if (n.k === 'par' || n.k === 'root') n.a.forEach((t) => leaves(t.n, sq, out));
  else if (n.k === 'div' && isConst(n.p)) out.nums.push({ v: n.p[0], sq });
  else if (n.k === 'mul') {
    const [a, b] = [n.a, n.b];
    if (a.k === 'num' && b.k === 'num' && a.v === b.v) out.nums.push({ v: a.v, sq: true });
    else if (a.k === 'x' && b.k === 'x') out.xs.push({ sq: true });
    else if (a.k === 'num' && b.k === 'num' && (a.v === 2 || b.v === 2)) out.nums.push({ v: a.v === 2 ? b.v : a.v, sq, twice: true });
    else { leaves(a, sq, out); leaves(b, sq, out); }
  } else { leaves(n.a, sq, out); if (n.b) leaves(n.b, sq, out); }
  return out;
}
const isHidden = (spec, v) => (spec.hidden || []).some((h) => same(h, v));
const sides2 = (spec) => (spec.hidden ? '' : `. הצלעות הידועות הן [[${D(spec.known[0])}]] ו-[[${D(spec.known[1])}]]`);
export const sideMsg = (spec, letter = 'x') => (spec.kind === 'hyp'
  ? `[[${letter}]] הוא היתר, הצלע שמול הזווית הישרה. הריבוע של היתר שווה לסכום הריבועים של שני הניצבים`
  : `[[${D(spec.known[1])}]] הוא היתר, הצלע שמול הזווית הישרה. הריבוע של היתר שווה לסכום הריבועים של שני הניצבים`);

/** why this equation does not fit the triangle: one message, true, without the right equation */
function diagnose(spec, eq) {
  const out = { nums: [], xs: [], sumSq: false }, l = eq.letter;
  [...eq.L, ...eq.R].forEach((t) => leaves(t.n, false, out));
  if (out.sumSq) return 'קודם מעלים בריבוע כל צלע לבד, ורק אחר כך מחברים או מחסרים';
  let left = spec.known.slice();
  const take = (v) => { const i = left.findIndex((k) => same(k, v)); if (i < 0) return false; left = left.filter((_, j) => j !== i); return true; };
  const bare = [], odd = [];
  const twice = out.nums.find((n) => n.twice && spec.known.some((k) => same(k, n.v)));
  if (twice) return `הריבוע של [[${D(twice.v)}]] הוא [[${D(twice.v)} * ${D(twice.v)}]], ולא [[${D(twice.v)} * 2]]`;
  out.nums.filter((n) => n.sq).forEach((n) => { if (!take(n.v)) odd.push(n); });
  out.nums.filter((n) => !n.sq).forEach((n) => { if (take(n.v)) bare.push(n.v); else if (!take(Math.sqrt(n.v))) odd.push(n); });
  if (odd.length) {
    const n = odd[0], dbl = !n.sq && left.find((k) => same(2 * k, n.v) && !isHidden(spec, k)), own = spec.other && spec.other(n.v, n.sq);
    if (own) return own;
    if (dbl) return `הריבוע של [[${D(dbl)}]] הוא [[${D(dbl)} * ${D(dbl)}]], ולא [[${D(dbl)} * 2]]`;
    if (spec.known.some((k) => same(k, n.v))) return `[[${D(n.v)}]] מופיע פעמיים. כל צלע כותבים פעם אחת`;
    if (!n.sq && n.v > Math.max(...spec.known)) return `[[${D(n.v)}]] הוא לא ריבוע של צלע ידועה. אפשר לכתוב את הריבועים בלי לחשב, ולחשב בשורה הבאה`;
    return `[[${D(n.v)}]] הוא לא צלע ידועה במשולש הזה${sides2(spec)}`;
  }
  if (left.length) return (spec.miss && spec.miss(left[0])) || (isHidden(spec, left[0]) ? 'חסרה במשוואה צלע אחת' : `חסרה במשוואה הצלע [[${D(left[0])}]]`);
  const xBare = out.xs.some((x) => !x.sq);
  if (xBare && bare.length === 2) return 'כאן כתובים האורכים עצמם. במשפט פיתגורס כותבים את הריבועים שלהם';
  if (bare.length || xBare) return `חסר ריבוע: גם את [[${bare.length ? D(bare[0]) : l}]] מעלים בריבוע`;
  if (out.xs.length > 1) return `[[${l}]] מופיע פעמיים. כל צלע כותבים פעם אחת`;
  return sideMsg(spec, l);
}
/** the student's equation → { ok, eq } | { note } (yellow) | { msg } (a wrong equation) */
export function checkEq(spec, text) {
  const eq = readEq(text, spec.name);
  if (eq.note) return eq;
  try {
    const up = lift(eq);
    if (meansX(up, squareOfX(spec))) return { ok: true, eq: up };
    return { msg: diagnose(spec, up) };
  } catch (e) { if (e instanceof Bad) return { note: NOTE.broken }; throw e; }
}

/* ── the lines after the equation ────────────────────────────────────── */
const xText = (c, l) => `${c === 1 ? '' : D(c)}${l}²`;
/** the side's terms for the line "calculate the squares": { g, box, v, src, base } a square to work out, { g, s } the rest */
function cells(terms, l) {
  return terms.flatMap((t) => {
    const [c0, , c2] = t.n.p, put = (v, s) => ({ g: t.g * (v < 0 ? -1 : 1), v: Math.abs(v), ...s });
    if (zero(c2)) return [put(c0, t.n.k === 'num' ? { s: D(c0) } : { box: true, src: t.s, base: t.n.k === 'sq' && t.n.a.k === 'num' ? t.n.a.v : null })];
    return [put(c2, { x: true, s: xText(Math.abs(c2), l) }), ...(zero(c0) ? [] : [put(c0, { s: D(Math.abs(c0)) })])];
  });
}
export function squaresOf(eq) {
  const L = cells(eq.L, eq.letter), R = cells(eq.R, eq.letter);
  return { L, R, boxes: [...L, ...R].filter((c) => c.box) };
}
const sideText = (cs) => cs.map((c, i) => `${c.g < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${c.box ? D(c.v) : c.s}`).join('');
/** the line with all squares worked out: "30625 + 3600 = x²" (EqBox reads it) */
export const plainText = (sq) => `${sideText(sq.L)} = ${sideText(sq.R)}`;
/** the line as the squares are still written: "175² + 60² = x²" */
export const eqLine = (eq) => `${joined(eq.L)} = ${joined(eq.R)}`;
/** x² alone against one number → that number, else null */
export function alone(sq) {
  for (const [A, B] of [[sq.L, sq.R], [sq.R, sq.L]]) if (A.length === 1 && A[0].x && A[0].g > 0 && A[0].v === 1 && B.length === 1 && !B[0].x && B[0].g > 0) return B[0].v;
  return null;
}
/** x² stands alone and the numbers wait together on the other side: only joining them is left */
export const onlyJoin = (sq) => [[sq.L, sq.R], [sq.R, sq.L]].some(([A, B]) => A.length === 1 && A[0].x && A[0].g > 0 && A[0].v === 1 && B.length > 1 && B.every((c) => !c.x));

/** the same for a line as text (EqBox gives its lines so) */
export const joinsNow = (line) => {
  const s = line.split('=').map((q) => q.trim()), i = s.findIndex((q) => /^[a-z]²$/.test(q));
  return s.length === 2 && i >= 0 && /^-?[\d.]+( [+−-] [\d.]+)+$/.test(s[1 - i]);
};

export function squareMsg(c, v) {
  if (c.base === null) return `בדקו שוב: כמה זה [[${pretty(c.src)}]]?`;
  const k = D(c.base);
  if (same(v, c.base) && c.base !== 1) return `[[${k}]] זו הצלע עצמה. כאן כותבים את הריבוע שלה`;
  if (same(v, 2 * c.base)) return `הריבוע של [[${k}]] הוא [[${k} * ${k}]], ולא [[${k} * 2]]`;
  return `בדקו שוב: [[${k}^2]] זה [[${k} * ${k}]]`;
}
/** the typed root of n: true, or the message */
export function checkRoot(spec, n, v, l = 'x') {
  const x = Math.sqrt(n);
  if (spec.near ? spec.near(v) : same(v, x)) return true;
  if (v <= 0) return `[[${l}]] הוא אורך, ואורך הוא מספר חיובי. לכן לוקחים רק את השורש החיובי`;
  if (same(v, n)) return `[[${D(n)}]] הוא הריבוע של [[${l}]], ועכשיו מוציאים שורש: איזה מספר בריבוע הוא [[${D(n)}]]?`;
  if (same(v, n / 2)) return `שורש הוא לא חצי. מחפשים מספר שהריבוע שלו הוא [[${D(n)}]]`;
  if (spec.near && [1, 10].some((k) => same(v, Math.round(x * k) / k) || same(v, Math.floor(x * k) / k))) return 'כמעט: כתבו שתי ספרות אחרי הנקודה';
  const q = Math.round(v * v * 100) / 100;
  if (v < 1e4 && same(q, v * v)) return `[[${D(v)}^2 = ${q}]], ולא [[${D(n)}]]`;
  return `הריבוע של [[${D(v)}]] ${v > x ? 'גדול' : 'קטן'} מ-[[${D(n)}]]`;
}
/** 25/4 → 6.25 in a line that EqBox gives as text */
export const decimals = (s) => s.replace(/(\d+)\/(\d+)/g, (m, a, b) => (Number.isInteger((a / b) * 1e4) ? D(a / b) : m));
