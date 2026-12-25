/* Chapter "3. פרמטרי", tab "ז. ביטוי מעורב" (fixes board #202): the STUDENT picks the operation of every step
   (power of a power / product / quotient), not the site. Pure logic, no React. Screen: ./MixedSteps.jsx.
   Tests: node --test src/topics/powers-roots/mixed-steps.test.mjs

   An expression is a fraction of two factor lists: { num: [f], den: [f] } (den [] = no fraction line).
   A factor: { t: 'n', k } a number · { t: 'p', v, e } a power v^e · { t: 'g', f: [factors], n } brackets to the power n.
   Operations: 'pp' open brackets (power of a power / of a product) · 'zero' brackets to the power 0 ·
   'mul' powers with the same letter in one list (also inside brackets) · 'div' powers with the same letter above and below.
   places(expr, op) = every spot where it is legal now ([] = not yet: why(expr, op) says why);
   slots(expr, place) = the numbers to type; apply(expr, place) = the next expression.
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

export function places(x, op) {
  const out = [];
  for (const side of SIDES) x[side].forEach((f, i) => {
    if (f.t !== 'g') return;
    if (op === 'pp' && f.n !== 0) out.push({ op, side, i });
    if (op === 'zero' && f.n === 0) out.push({ op, side, i });
    if (op === 'mul' && f.n !== 0) for (const v of letters(f.f)) { const at = plain(f.f, v); if (at.length > 1) out.push({ op, side, inG: i, at, v }); }
  });
  if (op === 'mul') for (const side of SIDES) for (const v of letters(x[side])) { const at = plain(x[side], v); if (at.length > 1) out.push({ op, side, at, v }); }
  if (op === 'div' && x.den.length && !hasGroup(x.den)) {
    const vs = letters(x.den);
    const up = vs.map((v) => plain(x.num, v)), down = vs.map((v) => plain(x.den, v));
    if (up.every((a) => a.length) && down.every((a) => a.length === 1)) {
      const kn = x.num.findIndex((f) => f.t === 'n'), kd = x.den.findIndex((f) => f.t === 'n');
      const coef = kn >= 0 && kd >= 0 && x.num[kn].k % x.den[kd].k === 0 ? { i: kn, j: kd } : null;
      // one letter with two powers above: the student says which of them is divided; otherwise all letters together
      const ways = vs.length === 1 ? up[0].map((i) => [i]) : up.every((a) => a.length === 1) ? [up.map((a) => a[0])] : [];
      for (const w of ways) out.push({ op, coef, pairs: vs.map((v, k) => ({ v, i: w[k], j: down[k][0] })) });
    }
  }
  return out;
}

/** the factors an operation works on, for the highlight: [[side, index], …]; a tap on tapAt(place) picks this place */
export const partsOf = (pl) => (pl.op === 'div' ? [...pl.pairs.flatMap((p) => [['num', p.i], ['den', p.j]]), ...(pl.coef ? [['num', pl.coef.i], ['den', pl.coef.j]] : [])]
  : pl.op === 'mul' ? (pl.inG === undefined ? pl.at.map((i) => [pl.side, i]) : [[pl.side, pl.inG]]) : [[pl.side, pl.i]]);
export const tapAt = (pl) => (pl.op === 'div' ? ['num', pl.pairs[0].i] : partsOf(pl)[0]);

/** what is typed: [{ kind, v?, ans, … }]; no v = a plain number */
export function slots(x, pl) {
  if (pl.op === 'zero') return [{ kind: 'zero', ans: 1 }];
  if (pl.op === 'pp') {
    const g = x[pl.side][pl.i];
    return g.f.map((f) => (f.t === 'n' ? { kind: 'coefPow', a: f.k, n: g.n, ans: f.k ** g.n } : { kind: 'expMul', v: f.v, a: f.e, n: g.n, ans: f.e * g.n }));
  }
  if (pl.op === 'mul') {
    const list = pl.inG === undefined ? x[pl.side] : x[pl.side][pl.inG].f;
    const es = pl.at.map((i) => list[i].e);
    return [{ kind: 'expAdd', v: pl.v, es, ans: es.reduce((a, b) => a + b, 0) }];
  }
  const out = pl.pairs.map(({ v, i, j }) => ({ kind: 'expSub', v, a: x.num[i].e, b: x.den[j].e, ans: x.num[i].e - x.den[j].e }));
  if (pl.coef) { const a = x.num[pl.coef.i].k, b = x.den[pl.coef.j].k; out.unshift({ kind: 'coefDiv', a, b, ans: a / b }); }
  return out;
}
/** the part that is simplified in this step, as math */
export function partStr(x, pl) {
  if (pl.op === 'pp' || pl.op === 'zero') return fStr(x[pl.side][pl.i]);
  if (pl.op === 'mul') { const list = pl.inG === undefined ? x[pl.side] : x[pl.side][pl.inG].f; return listStr(pl.at.map((i) => list[i])); }
  const c = pl.coef;
  return `{${listStr([...(c ? [x.num[c.i]] : []), ...pl.pairs.map((p) => x.num[p.i])])}|${listStr([...(c ? [x.den[c.j]] : []), ...pl.pairs.map((p) => x.den[p.j])])}}`;
}
const result = (ss) => ss.map((s) => (s.v ? P(s.v, s.ans) : N(s.ans)));
export const resultStr = (x, pl) => listStr(result(slots(x, pl)));

export function apply(x, pl) {
  const y = { num: x.num.slice(), den: x.den.slice() }, res = result(slots(x, pl));
  if (pl.op === 'zero') y[pl.side].splice(pl.i, 1);                 // times 1: nothing is left of it
  else if (pl.op === 'pp') y[pl.side].splice(pl.i, 1, ...res);
  else if (pl.op === 'mul') {
    const join = (list) => list.flatMap((f, i) => (i === pl.at[0] ? res : pl.at.includes(i) ? [] : [f]));
    if (pl.inG === undefined) y[pl.side] = join(y[pl.side]);
    else y[pl.side][pl.inG] = { ...y[pl.side][pl.inG], f: join(y[pl.side][pl.inG].f) };
  } else {
    const c = pl.coef, by = Object.fromEntries(pl.pairs.map((p, k) => [p.i, res[k + (c ? 1 : 0)]]));
    if (c) by[c.i] = res[0];
    y.num = y.num.map((f, i) => by[i] || f);
    const gone = [...pl.pairs.map((p) => p.j), ...(c ? [c.j] : [])];
    y.den = y.den.filter((_, j) => !gone.includes(j));
  }
  return y;
}
export const OPS = ['pp', 'mul', 'div', 'zero'];
export const isDone = (x) => !x.den.length && !hasGroup(x.num) && letters(x.num).every((v) => plain(x.num, v).length === 1);

/* ── words ── */
const wide = (x) => SIDES.some((s) => x[s].some((f) => f.t === 'g' && f.f.length > 1));
/** the buttons of an exercise. "חזקה אפס" only where the exercise has a bracket to the power 0 */
export function buttons(first) {
  const zero = SIDES.some((s) => first[s].some((f) => f.t === 'g' && f.n === 0));
  return [
    wide(first) ? { op: 'pp', name: 'חזקה של מכפלה', form: '(a · b)^{n}' } : { op: 'pp', name: 'חזקה של חזקה', form: '(a^{m})^{n}' },
    { op: 'mul', name: 'כפל חזקות', form: 'a^{m} · a^{n}' },
    { op: 'div', name: 'חילוק חזקות', form: '{a^{m}|a^{n}}' },
    ...(zero ? [{ op: 'zero', name: 'חזקה אפס', form: 'a^{0}' }] : []),
  ];
}
export const PICK = {
  pp: 'יש כאן שני זוגות סוגריים. הקישו בביטוי על הזוג שתרצו לפשט עכשיו',
  mul: 'הקישו בביטוי על החזקות שתרצו לכפול',
  div: 'יש שתי חזקות במונה. הקישו על זו שתרצו לחלק עכשיו',
};
const m = (s) => `[[${s}]]`;
const groupsOf = (x) => SIDES.flatMap((s) => x[s].filter((f) => f.t === 'g'));

/** why this operation is not possible now (kind words, never counted as a mistake) */
export function why(x, op) {
  const groups = groupsOf(x);
  if (op === 'zero') return 'אין כאן ביטוי בחזקת 0. בחרו פעולה אחרת';
  if (op === 'pp') {
    if (groups.length) return `כאן המעריך שמחוץ לסוגריים הוא 0, ויש לזה חוק קצר יותר: חזקה אפס`;
    return 'אין כאן סוגריים עם מעריך מבחוץ. בחרו פעולה אחרת';
  }
  if (op === 'div') {
    if (!x.den.length) return 'אין כאן קו שבר, ולכן אין מה לחלק. בחרו פעולה אחרת';
    const g = groups[0];
    return `מחסרים מעריכים רק בין שתי חזקות פשוטות, ואילו ${m(fStr(g))} עדיין עם סוגריים. כדי לחלק, פשטו קודם את הסוגריים`;
  }
  for (const s of SIDES) {
    const g = x[s].find((f) => f.t === 'g' && f.n !== 0 && f.f.some((k) => k.t === 'p' && plain(x[s], k.v).length));
    if (g) return `מחברים מעריכים רק בין שתי חזקות פשוטות, ואילו ${m(fStr(g))} עדיין עם סוגריים. כדי לחבר, פשטו קודם את הסוגריים`;
  }
  for (const list of [x.num, ...groups.map((g) => g.f)]) {
    const vs = letters(list);
    if (vs.length > 1) return `${m(vs[0])} ו-${m(vs[1])} הם בסיסים שונים. מחברים מעריכים רק כשהבסיס זהה`;
  }
  if (x.den.length) return 'בין המונה למכנה יש חילוק ולא כפל. מחברים מעריכים רק כשכופלים שתי חזקות עם אותו בסיס';
  return 'אין כאן שתי חזקות עם אותו בסיס שכופלים זו בזו. בחרו פעולה אחרת';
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
/** the closing line: another operation the exercise could have started with */
export function otherStart(first, op) {
  const alt = buttons(first).filter((b) => b.op !== op && places(first, b.op).length);
  return alt.length ? `אפשר היה להתחיל גם בפעולה ״${alt[0].name}״, והתשובה הייתה אותה תשובה.` : '';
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
