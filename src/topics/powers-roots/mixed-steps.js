/* Chapter "3. פרמטרי", tab "ז. ביטוי מעורב" (fixes board #202, sent back 2026-12-25): the student taps the expression
   ITSELF to say what to compute, no list of operations. Pure logic, no React. Screen: ./MixedSteps.jsx.
   Tests: node --test src/topics/powers-roots/mixed-steps.test.mjs

   An expression is a fraction of two factor lists: { num: [f], den: [f] } (den [] = no fraction line).
   A factor: { t: 'n', k } a number · { t: 'p', v, e } a power v^e · { t: 'g', f: [factors], n } brackets to the power n.
   Taps, each → { place } | { sel } (lit, waits for the second one) | { note } (not yet, and why; never counted) | {} (let go):
     tapFactor(x, sel, at)   brackets open at one tap; a power or a number waits for its partner: same list = product,
                             above and below the line = quotient
     tapDot(x, side, i)      the dot after factor i = the product of its two neighbours
     tapLine(x)              the fraction line = everything that can be divided now
   A place: 'pp' brackets (power of a power / of a product) · 'zero' brackets to the power 0 · 'mul' two powers with the same
   letter in one list · 'div' powers with the same letter above and below, numbers above and below.
   places(expr) = every legal place now; slots(expr, place) = the numbers to type; apply(expr, place) = the next expression.
   The exercises are the 8 patterns Sulaiman had here (board #131), same number ranges; only (v^a)^b · v^c ÷ v^d also
   avoids c = d and ab = d, so no order passes through the exponent 0. */
export const intOf = (t) => { const v = String(t ?? '').replace(/[−–]/g, '-').replace(/\s+/g, ''); return /^-?\d+$/.test(v) ? parseInt(v, 10) : NaN; };
const N = (k) => ({ t: 'n', k }), P = (v, e) => ({ t: 'p', v, e }), G = (n, ...f) => ({ t: 'g', f, n });
export const mk = { N, P, G };

/* ── math strings for <M> (../new/rich): x^{21}, {above|below} ── */
const num = (x) => String(x).replace('-', '−');
export const par = (x) => (x < 0 ? `(${num(x)})` : num(x));
export function fStr(f) {
  if (f.t === 'n') return num(f.k);
  if (f.t === 'p') return f.e === 1 ? f.v : `${f.v}^{${num(f.e)}}`;
  return `(${listStr(f.f)})^{${num(f.n)}}`;
}
/** a dot between two factors, unless it reads as one term: 4x⁵y³ */
export const joined = (a, b) => b.t === 'p' && (a.t === 'n' || (a.t === 'p' && a.v !== b.v));
export const listStr = (list) => (list.length ? list.map((f, i) => (i && !joined(list[i - 1], f) ? ' · ' : '') + fStr(f)).join('') : '1');
export const exprStr = (x) => (x.den.length ? `{${listStr(x.num)}|${listStr(x.den)}}` : listStr(x.num));

/* ── the operations ── */
const SIDES = ['num', 'den'];
const plain = (list, v) => list.reduce((a, f, i) => (f.t === 'p' && f.v === v ? [...a, i] : a), []);
const letters = (list) => [...new Set(list.filter((f) => f.t === 'p').map((f) => f.v))];
const hasGroup = (list) => list.some((f) => f.t === 'g');
const get = (x, [side, i]) => x[side][i];
export const sameAt = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];

/** the place two tapped factors make, or null */
function pairPlace(x, a, b) {
  const p = get(x, a), q = get(x, b);
  if (p.t === 'g' || q.t === 'g' || p.t !== q.t) return null;
  if (a[0] === b[0]) return p.t === 'p' && p.v === q.v ? { op: 'mul', side: a[0], at: [a[1], b[1]].sort((m, n) => m - n), v: p.v } : null;
  const [up, down] = a[0] === 'num' ? [a, b] : [b, a];
  if (p.t === 'n') return get(x, up).k % get(x, down).k === 0 ? { op: 'div', coef: { i: up[1], j: down[1] }, pairs: [] } : null;
  return p.v === q.v ? { op: 'div', coef: null, pairs: [{ v: p.v, i: up[1], j: down[1] }] } : null;
}
const groupPlace = (x, [side, i]) => ({ op: x[side][i].n === 0 ? 'zero' : 'pp', side, i });
const spots = (x) => SIDES.flatMap((side) => x[side].map((_, i) => [side, i]));
export function places(x) {
  const all = spots(x), out = [];
  all.forEach((a, k) => {
    if (get(x, a).t === 'g') { out.push(groupPlace(x, a)); return; }
    for (const b of all.slice(k + 1)) { const p = pairPlace(x, a, b); if (p) out.push(p); }
  });
  return out;
}

/** the factors an operation works on, for the highlight: [[side, index], …] */
export const partsOf = (pl) => (pl.op === 'div' ? [...(pl.coef ? [['num', pl.coef.i], ['den', pl.coef.j]] : []), ...pl.pairs.flatMap((p) => [['num', p.i], ['den', p.j]])]
  : pl.op === 'mul' ? pl.at.map((i) => [pl.side, i]) : [[pl.side, pl.i]]);

/** what is typed: [{ kind, v?, ans, … }]; no v = a plain number */
export function slots(x, pl) {
  if (pl.op === 'zero') return [{ kind: 'zero', ans: 1 }];
  if (pl.op === 'pp') {
    const g = x[pl.side][pl.i];
    return g.f.map((f) => (f.t === 'n' ? { kind: 'coefPow', a: f.k, n: g.n, ans: f.k ** g.n } : { kind: 'expMul', v: f.v, a: f.e, n: g.n, ans: f.e * g.n }));
  }
  if (pl.op === 'mul') {
    const es = pl.at.map((i) => x[pl.side][i].e);
    return [{ kind: 'expAdd', v: pl.v, es, ans: es.reduce((a, b) => a + b, 0) }];
  }
  const out = pl.pairs.map(({ v, i, j }) => ({ kind: 'expSub', v, a: x.num[i].e, b: x.den[j].e, ans: x.num[i].e - x.den[j].e }));
  if (pl.coef) { const a = x.num[pl.coef.i].k, b = x.den[pl.coef.j].k; out.unshift({ kind: 'coefDiv', a, b, ans: a / b }); }
  return out;
}
/** the part that is simplified in this step, as math */
export function partStr(x, pl) {
  if (pl.op === 'pp' || pl.op === 'zero') return fStr(x[pl.side][pl.i]);
  if (pl.op === 'mul') return listStr(pl.at.map((i) => x[pl.side][i]));
  const c = pl.coef;
  return `{${listStr([...(c ? [x.num[c.i]] : []), ...pl.pairs.map((p) => x.num[p.i])])}|${listStr([...(c ? [x.den[c.j]] : []), ...pl.pairs.map((p) => x.den[p.j])])}}`;
}
const result = (ss) => ss.map((s) => (s.v ? P(s.v, s.ans) : N(s.ans)));
export const resultStr = (x, pl) => listStr(result(slots(x, pl)));

export function apply(x, pl) {
  const y = { num: x.num.slice(), den: x.den.slice() }, res = result(slots(x, pl));
  if (pl.op === 'zero') y[pl.side].splice(pl.i, 1);                 // times 1: nothing is left of it
  else if (pl.op === 'pp') y[pl.side].splice(pl.i, 1, ...res);
  else if (pl.op === 'mul') y[pl.side] = y[pl.side].flatMap((f, i) => (i === pl.at[0] ? res : pl.at.includes(i) ? [] : [f]));
  else {
    const c = pl.coef, by = Object.fromEntries(pl.pairs.map((p, k) => [p.i, res[k + (c ? 1 : 0)]]));
    if (c) by[c.i] = res[0];
    y.num = y.num.map((f, i) => by[i] || f);
    const gone = [...pl.pairs.map((p) => p.j), ...(c ? [c.j] : [])];
    y.den = y.den.filter((_, j) => !gone.includes(j));
  }
  return y;
}
export const isDone = (x) => !x.den.length && !hasGroup(x.num) && letters(x.num).every((v) => plain(x.num, v).length === 1);

/* ── words ── */
const m = (s) => `[[${s}]]`;
/** the law of a finished step, written beside it in the solution */
export function nameOf(x, pl) {
  if (pl.op === 'zero') return 'חזקה אפס';
  if (pl.op === 'mul') return 'כפל חזקות';
  if (pl.op === 'div') return pl.pairs.length ? 'חילוק חזקות' : 'חילוק המקדמים';
  return x[pl.side][pl.i].f.length > 1 ? 'חזקה של מכפלה' : 'חזקה של חזקה';
}
/** the one line under the expression */
export const ASK = 'הקישו בביטוי על מה שתרצו לחשב';
export const askNext = (f) => (f.t === 'n' ? 'ועכשיו הקישו על המספר השני' : 'ועכשיו הקישו על החזקה השנייה');

/* why not yet (always true for what was tapped; kind words, never counted) */
const openFirst = (g) => `קודם הקישו על ${m(fStr(g))} ופשטו את הסוגריים`;
const holds = (g, f) => g.n !== 0 && g.f.some((k) => (f.t === 'n' ? k.t === 'n' : k.t === 'p' && k.v === f.v));
/** a factor that nothing in the expression can be computed with now */
function aloneNote(x, f) {
  const all = SIDES.flatMap((s) => x[s]), other = f.t === 'n' ? 'המספר השני' : `החזקה השנייה של ${m(f.v)}`;
  const g = all.find((k) => k.t === 'g' && holds(k, f));
  if (g) return `${other} עדיין בתוך סוגריים. ${openFirst(g)}`;
  const left = all.find((k) => k.t === 'g');
  if (left) return `${m(fStr(f))} כבר מחושב. עכשיו הקישו על ${m(fStr(left))}`;
  return f.t === 'n' ? `אין כאן עוד מספר לחשב עם ${m(fStr(f))}. הקישו על חלק אחר` : `אין כאן עוד חזקה של ${m(f.v)} לחשב עם ${m(fStr(f))}. הקישו על חלק אחר`;
}
function pairNote(x, a, b) {
  const p = get(x, a), q = get(x, b), g = [p, q].find((f) => f.t === 'g');
  if (g) return `מחשבים יחד רק חזקות בלי סוגריים. ${openFirst(g)}`;
  if (p.t !== q.t) { const [k, w] = p.t === 'n' ? [p, q] : [q, p]; return `${m(fStr(k))} הוא מספר ו-${m(fStr(w))} היא חזקה. מחשבים מספר עם מספר, וחזקה עם חזקה של אותו בסיס`; }
  if (p.t === 'n') return 'את שני המספרים האלה לא מחשבים יחד כאן';   // no exercise has two such numbers
  return `הבסיסים שונים: ${m(p.v)} ו-${m(q.v)}. מחשבים יחד רק חזקות עם אותו בסיס`;
}

/* ── the taps ── */
export function tapFactor(x, sel, at) {
  if (sameAt(sel, at)) return {};
  const f = get(x, at);
  if (f.t === 'g') return { place: groupPlace(x, at) };   // brackets always open at one tap, also while a power is lit
  if (sel) {
    const pl = pairPlace(x, sel, at);
    return pl ? { place: pl } : { note: pairNote(x, sel, at) };
  }
  return spots(x).some((b) => !sameAt(at, b) && pairPlace(x, at, b)) ? { sel: at } : { note: aloneNote(x, f) };
}
export function tapDot(x, side, i) {
  const a = [side, i], b = [side, i + 1], pl = pairPlace(x, a, b);
  return pl ? { place: pl } : { note: pairNote(x, a, b) };
}
export function tapLine(x) {
  const g = [...x.den, ...x.num].find((f) => f.t === 'g');
  const div = places(x).filter((p) => p.op === 'div');
  if (!div.length) {
    if (g) return { note: `כדי לחלק, ${openFirst(g)}` };
    return { note: 'אין כאן חזקות עם אותו בסיס במונה ובמכנה' };
  }
  // the same power below fits two powers above: it lights up, and the student taps the one to divide
  const twice = div.find((p) => p.pairs.length && div.some((q) => q !== p && q.pairs.length && q.pairs[0].j === p.pairs[0].j));
  if (twice) return { sel: ['den', twice.pairs[0].j], ask: 'יש שתי חזקות במונה. הקישו על זו שתרצו לחלק' };
  return { place: { op: 'div', coef: (div.find((p) => p.coef) || {}).coef || null, pairs: div.flatMap((p) => p.pairs) } };
}

const one = (s, e) => (e === 1 ? `${m(s.v)} הוא בעצם ${m(`${s.v}^{1}`)}. ` : '');
/** a hint for one wrong number (always true, never the answer itself) */
export function hint(s, t) {
  if (s.kind === 'zero') return 'חזקה אפס היא לא כפל ב-0. חשבו: [[{x^{5}|x^{5}} = x^{0}]]. כמה שווה מספר חלקי עצמו?';
  if (s.kind === 'coefPow') {
    const { a, n } = s;
    if (t === a) return `גם המקדם ${a} נמצא בתוך הסוגריים, ולכן גם הוא מועלה בחזקה: ${m(`${a}^{${n}}`)}`;
    if (t === a * n) return `${m(`${a}^{${n}}`)} הוא לא ${m(`${a} · ${n}`)}. כופלים את ${a} בעצמו ${n} פעמים`;
    return `חשבו שוב את המקדם: ${m(`${a}^{${n}}`)}, כלומר כופלים את ${a} בעצמו ${n} פעמים`;
  }
  if (s.kind === 'coefDiv') {
    const f = m(`{${s.a}|${s.b}}`);
    return t === s.a - s.b ? `את המקדמים מחלקים כמו מספרים רגילים, ולא מחסרים: ${f}` : `את המקדמים מחלקים כמו מספרים רגילים: ${f}`;
  }
  if (s.kind === 'expMul') {
    const { a, n } = s, calc = m(`${par(a)} · ${par(n)}`);
    if (t === a + n) return `${one(s, a)}בחזקה של חזקה לא מחברים את המעריכים אלא כופלים אותם: ${calc}`;
    if (t === a) return `${one(s, a)}המעריך שמחוץ לסוגריים פועל על כל מה שבפנים, ולכן כופלים: ${calc}`;
    return `${one(s, a)}בחזקה של חזקה כופלים את המעריכים: ${calc}`;
  }
  if (s.kind === 'expAdd') {
    const [a, b] = s.es, calc = m(s.es.map((e, i) => (i ? par(e) : num(e))).join(' + ')), un = one(s, s.es.find((e) => e === 1));
    if (t === a * b) return `${un}בכפל חזקות לא כופלים את המעריכים אלא מחברים אותם: ${calc}`;
    if ((a < 0 || b < 0) && (t === Math.abs(a) + Math.abs(b) || t === -s.ans)) return `${un}שימו לב לסימן המינוס במעריך: ${calc}`;
    if (t === a - b || t === b - a) return `${un}בכפל חזקות לא מחסרים את המעריכים אלא מחברים אותם: ${calc}`;
    return `${un}בכפל חזקות עם אותו בסיס מחברים את המעריכים: ${calc}`;
  }
  const { a, b } = s, calc = m(`${num(a)} − ${par(b)}`), un = one(s, a === 1 ? a : b);
  if (t === b - a) return `${un}הסדר חשוב: ממעריך המונה מחסרים את מעריך המכנה: ${calc}`;
  if (t === a + b) return `${un}בחילוק חזקות לא מחברים את המעריכים אלא מחסרים אותם: ${calc}`;
  if (t * b === a) return `${un}בחילוק חזקות לא מחלקים את המעריכים אלא מחסרים אותם: ${calc}`;
  return `${un}בחילוק חזקות עם אותו בסיס מחסרים את המעריכים: ${calc}`;
}
/** → { ok } | { note, at } (not counted) | { msg, bad: [bool] } */
export function check(ss, vals) {
  const blank = ss.map((_, i) => String(vals[i] ?? '').trim() === '');
  if (blank.some(Boolean)) return { note: ss.length === 1 ? 'כתבו את התוצאה בתיבה' : blank.every(Boolean) ? 'כתבו את התוצאה בתיבות' : 'מלאו גם את התיבה הריקה', at: blank.indexOf(true) };
  const got = ss.map((_, i) => intOf(vals[i]));
  if (got.some(Number.isNaN)) return { note: 'כתבו בכל תיבה מספר שלם', at: got.findIndex(Number.isNaN) };
  const bad = ss.map((s, i) => got[i] !== s.ans), k = bad.indexOf(true);
  if (k < 0) return { ok: true };
  const s = ss[k], pre = ss.length === 1 ? '' : s.v ? `המעריך של ${m(s.v)}: ` : 'המקדם: ';
  return { bad, msg: pre + hint(s, got[k]) };
}
/** the closing line: another law the exercise could have started with */
export function otherStart(first, op) {
  const alt = places(first).find((p) => p.op !== op);
  return alt ? `אפשר היה להתחיל גם בפעולה ״${nameOf(first, alt)}״, והתשובה הייתה אותה תשובה.` : '';
}

/* ── the exercises ── */
const VARS = ['x', 'y', 'z', 'a', 'b', 'c', 'k', 'm', 'n', 'p', 'r', 's', 't', 'w'];
const pow = (b, n) => { let r = 1; for (let i = 0; i < n; i++) r *= b; return r; };
/** pattern 0–7 → { pat, x (the expression), ans: the final { k, letter: exponent } } */
export function make(pat, rnd = Math.random) {
  const R = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const v = VARS[R(0, VARS.length - 1)]; let w; do w = VARS[R(0, VARS.length - 1)]; while (w === v);
  const coefFor = (b) => { let k = 1; while (k < 10 && pow(k + 1, b) <= 1024) k++; return R(2, k); };
  const out = (n, d, ans) => ({ pat, x: { num: n, den: d }, ans });
  if (pat === 0) { const c = R(2, 10), K = coefFor(c), a = R(1, Math.floor(50 / c)), b = R(1, Math.floor(50 / c)); return out([G(c, N(K), P(v, a), P(w, b))], [], { k: pow(K, c), [v]: a * c, [w]: b * c }); }
  if (pat === 1) {
    const q = R(2, 9), r = R(2, 9); let a, b, c, d; do { a = R(1, 30); b = R(1, 30); c = R(1, 30); d = R(1, 30); } while (a === c || b === d);
    return out([N(q * r), P(v, a), P(w, b)], [N(q), P(v, c), P(w, d)], { k: r, [v]: a - c, [w]: b - d });
  }
  if (pat === 2) {
    const b = R(2, 10), a = R(2, Math.max(2, Math.floor(40 / b))), c = R(1, 10); let d;
    do d = R(1, 50); while (d === c || d === a * b || a * b + c === d || Math.abs(a * b + c - d) > 50);
    return out([G(b, P(v, a)), P(v, c)], [P(v, d)], { [v]: a * b + c - d });
  }
  if (pat === 3) {
    const c = R(2, 10), a = R(1, Math.floor(50 / c)), b = R(1, Math.floor(50 / c)); let d, e;
    do { d = R(1, 50); e = R(1, 50); } while (a * c === d || b * c === e);
    return out([G(c, P(v, a), P(w, b))], [P(v, d), P(w, e)], { [v]: a * c - d, [w]: b * c - e });
  }
  if (pat === 4) {
    let a, b, c, d; do { b = R(2, 10); d = R(2, 10); a = R(2, Math.max(2, Math.floor(50 / b))); c = R(2, Math.max(2, Math.floor(50 / d))); } while (a * b === c * d);
    return out([G(b, P(v, a))], [G(d, P(v, c))], { [v]: a * b - c * d });
  }
  if (pat === 5) { const c = R(2, 10), b = R(1, Math.floor(50 / c)); let a; do a = R(1, 50); while (a === b * c); return out([P(v, -a), G(c, P(v, b))], [], { [v]: b * c - a }); }
  if (pat === 6) { const q = R(2, 9), a = R(1, 50), b = R(1, 50), c = R(1, 49), d = R(1, 50 - c); return out([G(0, N(q), P(w, a), P(v, b)), P(v, c), P(v, d)], [], { [v]: c + d }); }
  const c = R(2, 10), K = coefFor(c), KK = pow(K, c), divs = []; for (let i = 2; i < KK; i++) if (KK % i === 0) divs.push(i);
  const q = divs[R(0, divs.length - 1)], a = R(1, Math.floor(50 / c)); let d; do d = R(1, 50); while (a * c === d);
  return out([G(c, N(K), P(v, a))], [N(q), P(v, d)], { k: KK / q, [v]: a * c - d });
}
/** his own example's pattern first, then all 8 patterns in a mixed order, never the same twice in a row */
export function makeDeck(rnd = Math.random) {
  let bag = [], last = -1;
  return () => {
    if (!bag.length) {
      const all = [0, 1, 2, 3, 4, 5, 6, 7];
      for (let i = 7; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      if (last < 0) all.unshift(...all.splice(all.indexOf(2), 1));
      else if (all[0] === last) all.push(all.shift());
      bag = all;
    }
    last = bag.shift();
    return make(last, rnd);
  };
}
