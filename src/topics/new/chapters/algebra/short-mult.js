/* חוק הפילוג המורחב (כיתה ט׳) — board #84; only the distributive law since board #168 (file name kept: placed.js) */
import { sum, term, num, poly, factor } from '../../core.js';

const lin = (a, b) => `(${sum([[a, 'x'], [b, '']])})`;
const polyMul = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
const pad3 = (c) => [...Array(3 - c.length).fill(0), ...c];
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

/** The polynomial a row shows: "… = x^2 -" [box] "x +" [box]  → [1, -box, box] */
function rowPoly(parts) {
  const c = [0, 0, 0];
  if (/=\s*x\^2/.test(parts[0])) c[0] += 1;
  parts.forEach((p, i) => {
    if (!p || typeof p !== 'object' || !('ans' in p)) return;
    const before = String(parts[i - 1] || '').trim(), after = String(parts[i + 1] || '').trim();
    const sign = before.endsWith('-') ? -1 : 1;
    const deg = after.startsWith('x^2') ? 2 : after.startsWith('x') ? 1 : 0;
    c[2 - deg] += sign * p.ans;
  });
  return c;
}
const pm = (v) => (v < 0 ? '-' : '+');

/* (x + a)(x + b) = x² ± ?x ± ? */
const binomials = {
  id: 'binomials',
  make(R) {
    let a, b;
    do { a = R.nz(-9, 9); b = R.nz(-9, 9); } while (a === b || Math.abs(a + b) < 2);
    const s = a + b, p = a * b;
    return {
      tag: 'חוק הפילוג המורחב',
      text: 'פתחו סוגריים וכנסו איברים דומים.',
      rows: [{ parts: [`${factor(a)}${factor(b)} = x^2 ${pm(s)}`, { ans: Math.abs(s) }, `x ${pm(p)}`, { ans: Math.abs(p) }] }],
      hint: 'כופלים כל איבר בסוגריים הראשונים בכל איבר בסוגריים השניים: ארבע מכפלות.',
      steps: [
        `ארבע המכפלות: [[${sum([[1, 'x^2'], [b, 'x'], [a, 'x'], [p, '']])}]]`,
        `מכנסים את האיברים עם [[x]]: [[${sum([[b, 'x'], [a, 'x']])} = ${term(s, 'x')}]]`,
        `התשובה: [[${poly([1, s, p])}]]`,
      ],
      data: { f: [[1, a], [1, b]] },
    };
  },
  verify(q) {
    const want = polyMul(...q.data.f);
    return same(want, rowPoly(q.rows[0].parts)) ? true : 'product differs from the row';
  },
};

/* (ax + b)(cx + d) = ?x² ± ?x ± ? */
const general = {
  id: 'general',
  make(R) {
    let a, b, c, d;
    do { a = R.int(1, 4); c = R.int(1, 4); b = R.nz(-7, 7); d = R.nz(-7, 7); } while (a * c < 2 || Math.abs(a * d + b * c) < 2);
    const m = a * d + b * c, e = b * d;
    return {
      tag: 'כפל שני דו-איברים',
      text: 'פתחו סוגריים וכנסו איברים דומים.',
      rows: [{ parts: [`${lin(a, b)}${lin(c, d)} =`, { ans: a * c }, `x^2 ${pm(m)}`, { ans: Math.abs(m) }, `x ${pm(e)}`, { ans: Math.abs(e) }] }],
      hint: 'ארבע מכפלות: ראשון בראשון, ראשון בשני, שני בראשון, שני בשני. בסוף מכנסים את האיברים עם [[x]].',
      steps: [
        `ארבע המכפלות: [[${sum([[a * c, 'x^2'], [a * d, 'x'], [b * c, 'x'], [e, '']])}]]`,
        `מכנסים את האיברים עם [[x]]: [[${sum([[a * d, 'x'], [b * c, 'x']])} = ${term(m, 'x')}]]`,
        `התשובה: [[${poly([a * c, m, e])}]]`,
      ],
      data: { f: [[a, b], [c, d]] },
    };
  },
  verify(q) {
    const want = polyMul(...q.data.f);
    return same(want, rowPoly(q.rows[0].parts)) ? true : 'product differs from the row';
  },
};

/* Board #168 (Sulaiman, 2026-12-11): this chapter practises only the distributive law, as "simplify"
   questions: brackets × brackets; brackets × brackets + a term (collect like terms); brackets plus
   brackets × brackets. The short-multiplication formulas live in "6 — כפל מקוצר". */

/** The answer row "expr = □x^2 ± □x ± □" for coefficients [c0, c1, c2] (c0 > 0; c1, c2 ≠ 0). */
function row3(expr, [c0, c1, c2]) {
  const head = c0 === 1 ? [`${expr} = x^2 ${pm(c1)}`] : [`${expr} =`, { ans: c0 }, `x^2 ${pm(c1)}`];
  return [{ parts: [...head, { ans: Math.abs(c1) }, `x ${pm(c2)}`, { ans: Math.abs(c2) }] }];
}
/** "[[5x + 3x - 2x = 6x]]" for like terms that really need collecting (two or more), else null. */
function collect(list, sym) {
  const ts = list.filter((c) => c !== 0);
  if (ts.length < 2) return null;
  const tot = ts.reduce((x, y) => x + y, 0);
  return `[[${sum(ts.map((c) => [c, sym]))} = ${sym ? term(tot, sym) : num(tot)}]]`;
}
/** One step that names every group of like terms that is collected. */
function collectStep(lead, groups) {
  const bits = groups.map(([list, sym]) => collect(list, sym)).filter(Boolean);
  return `${lead}: ${bits.join(' וגם ')}`;
}
const SYM = { x2: 'x^2', x: 'x', n: '' };
/** value of the row's polynomial == value of the expression at several x (independent of the steps) */
function sameValues(q, f) {
  const c = rowPoly(q.rows[0].parts);
  for (const x of [-5, -2, 0, 1, 3, 7]) if (f(x) !== c[0] * x * x + c[1] * x + c[2]) return `value differs at ${x}`;
  return true;
}

/* (x + a)(x + b) ± a term  (kx^2, kx or a number), the term before or after the product */
const withTerm = {
  id: 'with-term',
  make(R) {
    let a, b, kind, k, c;
    do {
      a = R.nz(-8, 8); b = R.nz(-8, 8, [a, -a]);
      kind = R.pick(['x', 'x', 'n', 'x2']);
      k = kind === 'x2' ? R.int(2, 4) : kind === 'x' ? R.nz(-9, 9) : R.nz(-12, 12);
      c = [1 + (kind === 'x2' ? k : 0), a + b + (kind === 'x' ? k : 0), a * b + (kind === 'n' ? k : 0)];
    } while (Math.abs(c[1]) < 2 || c[2] === 0);
    const sym = SYM[kind], prod = `${factor(a)}${factor(b)}`, first = kind !== 'n' && k > 0 && R.bool(0.35);
    const expr = first ? `${term(k, sym)} + ${prod}` : `${prod} ${k < 0 ? '-' : '+'} ${term(Math.abs(k), sym)}`;
    return {
      tag: 'מכפלה ועוד איבר',
      text: 'פתחו סוגריים וכנסו איברים דומים.',
      rows: row3(expr, c),
      hint: 'פתחו קודם את הסוגריים (ארבע מכפלות), ואחר כך כנסו איברים דומים יחד עם האיבר שנוסף.',
      steps: [
        `ארבע המכפלות: [[${sum([[1, 'x^2'], [b, 'x'], [a, 'x'], [a * b, '']])}]]`,
        collectStep(`מוסיפים את [[${term(k, sym)}]] ומכנסים`, [[kind === 'x2' ? [1, k] : [1], 'x^2'], [kind === 'x' ? [b, a, k] : [b, a], 'x'], [kind === 'n' ? [a * b, k] : [a * b], '']]),
        `התשובה: [[${poly(c)}]]`,
      ],
      data: { a, b, k, kind },
    };
  },
  verify(q) {
    const { a, b, k, kind } = q.data;
    const deg = { x2: 2, x: 1, n: 0 }[kind];
    return sameValues(q, (x) => (x + a) * (x + b) + k * x ** deg);
  },
};

/* m(x + p) ± (x + b)(x + c): the distributive law and the extended one in one expression */
const bracketPlus = {
  id: 'bracket-plus-product',
  make(R) {
    let m, p, b, c, s, co;
    do {
      m = R.int(2, 6); p = R.nz(-7, 7); b = R.nz(-7, 7); c = R.nz(-7, 7, [b, -b]);
      s = R.bool(0.7) ? 1 : -1;                       // + or − before m(x + p)
      co = [1, b + c + s * m, b * c + s * m * p];
    } while (Math.abs(co[1]) < 2 || co[2] === 0);
    const prod = `${factor(b)}${factor(c)}`, br = `${m}${factor(p)}`;
    const expr = s > 0 && R.bool(0.5) ? `${br} + ${prod}` : `${prod} ${s > 0 ? '+' : '-'} ${br}`;
    return {
      tag: 'סוגריים ועוד מכפלה',
      text: 'פתחו סוגריים וכנסו איברים דומים.',
      rows: row3(expr, co),
      hint: s > 0
        ? `שני חלקים: [[${br}]] לפי חוק הפילוג, ו-[[${prod}]] לפי חוק הפילוג המורחב. בסוף כנסו איברים דומים.`
        : `שני חלקים: [[${prod}]] לפי חוק הפילוג המורחב, ו-[[-${br}]] לפי חוק הפילוג. המינוס כופל כל איבר בסוגריים.`,
      steps: [
        `חוק הפילוג: [[${s > 0 ? '' : '-'}${br} = ${sum([[s * m, 'x'], [s * m * p, '']])}]]`,
        `ארבע המכפלות של [[${prod}]]: [[${sum([[1, 'x^2'], [c, 'x'], [b, 'x'], [b * c, '']])}]]`,
        collectStep('מכנסים', [[[c, b, s * m], 'x'], [[b * c, s * m * p], '']]),
        `התשובה: [[${poly(co)}]]`,
      ],
      data: { m: s * m, p, b, c },
    };
  },
  verify(q) {
    const { m, p, b, c } = q.data;
    return sameValues(q, (x) => m * (x + p) + (x + b) * (x + c));
  },
};

/* (x + a)(x + b) + (x + c)(x + d) = ?x^2 ± ?x ± ? */
const twoProducts = {
  id: 'two-products',
  make(R) {
    let a, b, c, d, co;
    do {
      a = R.nz(-6, 6); b = R.nz(-6, 6, [a, -a]); c = R.nz(-6, 6); d = R.nz(-6, 6, [c, -c]);   // never a formula: (x + a)² or (x + a)(x − a)
      co = [2, a + b + c + d, a * b + c * d];
    } while (Math.abs(co[1]) < 2 || co[2] === 0 || (a === c && b === d) || (a === d && b === c));
    const p1 = `${factor(a)}${factor(b)}`, p2 = `${factor(c)}${factor(d)}`;
    return {
      tag: 'שתי מכפלות',
      text: 'פתחו סוגריים וכנסו איברים דומים.',
      rows: row3(`${p1} + ${p2}`, co),
      hint: 'פתחו כל מכפלה בנפרד (ארבע מכפלות בכל אחת), ואחר כך כנסו איברים דומים.',
      steps: [
        `המכפלה הראשונה: [[${p1} = ${poly([1, a + b, a * b])}]]`,
        `המכפלה השנייה: [[${p2} = ${poly([1, c + d, c * d])}]]`,
        collectStep('מכנסים', [[[1, 1], 'x^2'], [[a + b, c + d], 'x'], [[a * b, c * d], '']]),
        `התשובה: [[${poly(co)}]]`,
      ],
      data: { a, b, c, d },
    };
  },
  verify(q) {
    const { a, b, c, d } = q.data;
    return sameValues(q, (x) => (x + a) * (x + b) + (x + c) * (x + d));
  },
};

/* (x + a)(x + b) − x(x + c) = ?x ± ? */
const simplify = {
  id: 'simplify',
  make(R) {
    let a, b, c;
    do { a = R.nz(-8, 8); b = R.nz(-8, 8); c = R.nz(-9, 9); } while (a === b || a === -b || a + b - c < 2);   // board #168: no formula shapes in ch. 1
    const A = a + b - c, B = a * b;
    return {
      tag: 'פישוט ביטוי',
      text: 'פתחו סוגריים וכנסו איברים דומים.',
      rows: [{ parts: [`${factor(a)}${factor(b)} - x${factor(c)} =`, { ans: A }, `x ${pm(B)}`, { ans: Math.abs(B) }] }],
      hint: 'פותחים כל מכפלה בנפרד. שימו לב למינוס שלפני המכפלה השנייה: הוא הופך את הסימן של כל איבר בה.',
      steps: [
        `המכפלה הראשונה: [[${factor(a)}${factor(b)} = ${poly([1, a + b, B])}]]`,
        `המכפלה השנייה, עם המינוס: [[-x${factor(c)} = ${sum([[-1, 'x^2'], [-c, 'x']])}]]`,
        `[[x^2]] ו-[[-x^2]] מתבטלים. נשאר: [[${sum([[a + b, 'x'], [-c, 'x'], [B, '']])}]]`,
        `התשובה: [[${sum([[A, 'x'], [B, '']])}]]`,
      ],
      data: { a, b, c },
    };
  },
  verify(q) {
    const { a, b, c } = q.data;
    const got = rowPoly(q.rows[0].parts);
    if (got[0] !== 0 || got[1] < 2) return 'degenerate row';
    for (const x of [-5, -2, 0, 1, 3, 8]) if ((x + a) * (x + b) - x * (x + c) !== got[1] * x + got[2]) return `value differs at ${x}`;
    return true;
  },
};

export default {
  id: 'short-mult',
  name: 'חוק הפילוג המורחב',
  grade: 'ט׳',
  about: 'כופלים סוגריים בסוגריים ומפשטים ביטויים',
  place: 'הנושא "משוואות מתקדמות" ← פרק 1 (נוסחאות הכפל המקוצר: פרק 6)',
  lesson: [
    { t: 'חוק הפילוג המורחב', items: [
      'כשכופלים סוגריים בסוגריים, כל איבר בסוגריים הראשונים כופל כל איבר בסוגריים השניים. מתקבלות ארבע מכפלות.',
      { f: '(a + b)(c + d) = ac + ad + bc + bd', arrows: true },   // board #159: curved arrows term → term
      { ex: 'פתחו סוגריים: [[(x + 3)(x + 5)]]', arrows: '(x + 3)(x + 5) = x^2 + 5x + 3x + 15', sol: ['ארבע המכפלות: [[x^2 + 5x + 3x + 15]]', 'מכנסים: [[5x + 3x = 8x]]', 'התשובה: [[x^2 + 8x + 15]]'] },
      { note: 'הסימן שייך לאיבר: ב-[[(x - 2)(x + 7)]] כופלים ב-[[-2]], ולכן האיבר האחרון הוא [[-14]].' },
    ] },
    // board #168: simplifying, the way the practice asks (the formulas card moved to ch. 6)
    { t: 'פישוט ביטוי', items: [
      'פותחים את כל הסוגריים, ואז מכנסים איברים דומים: [[x^2]] עם [[x^2]], [[x]] עם [[x]], ומספר עם מספר.',
      { ex: 'פשטו: [[(x + 2)(x - 4) + 5x]]', arrows: '(x + 2)(x - 4) = x^2 - 4x + 2x - 8', sol: ['ארבע המכפלות: [[x^2 - 4x + 2x - 8]]', 'מוסיפים את [[5x]] ומכנסים: [[-4x + 2x + 5x = 3x]]', 'התשובה: [[x^2 + 3x - 8]]'] },
      { ex: 'פשטו: [[2(x + 4) + (x - 3)(x + 5)]]', sol: ['חוק הפילוג: [[2(x + 4) = 2x + 8]]', 'ארבע המכפלות של [[(x - 3)(x + 5)]]: [[x^2 + 5x - 3x - 15]]', 'מכנסים: [[2x + 5x - 3x = 4x]] וגם [[8 - 15 = -7]]', 'התשובה: [[x^2 + 4x - 7]]'] },
    ] },
  ],
  gens: [binomials, general, withTerm, bracketPlus, twoProducts, simplify],
};
