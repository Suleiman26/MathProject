/* חוק הפילוג המורחב (כיתה ט׳) — board #84; only the distributive law since board #168 (file name kept: placed.js).
   Board #175 (Sulaiman, 2026-12-11): every question is solved in two written steps, the whole expression each
   time (not coefficient boxes): 1. open the brackets and write ALL the terms, 2. collect like terms.
   q.expand = { expr, terms: every product of opening the brackets (+ the terms outside them) as [coef, power],
   result: [x², x, number] } — drawn by ../../ExpandWork.jsx, checked by ../../expand-work.js.
   The short-multiplication formulas are this chapter's tab "מקרים מיוחדים" (board #176), drawn by the topic itself. */
import { sum, term, num, poly, factor } from '../../core.js';
import { parse, evalAst } from '../../../equation-solver/words.js';

const lin = (a, b) => `(${sum([[a, 'x'], [b, '']])})`;
const TEXT = 'פתחו סוגריים וכנסו איברים דומים.';

/** the products of (a·x + b)(c·x + d), in reading order: first × first, first × second, … → [[coef, power], …] */
const four = ([a, b], [c, d]) => [[a * c, 2], [a * d, 1], [b * c, 1], [b * d, 0]];
/** the coefficients [x², x, number] of a list of terms */
function coefs(terms) { const c = [0, 0, 0]; terms.forEach(([k, p]) => { c[2 - p] += k; }); return c; }
/** the step-by-step question: the expression, its opened terms, and the collected result */
const expand = (expr, terms) => ({ expr, terms, result: coefs(terms) });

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

/* verify(): independent of how the question was built. The expression AS SHOWN is read back by the equation
   solver's safe parser and evaluated; the opened terms and the result must give the same value at every x tried,
   the terms must be exactly `n` products (none of them 0), and the result is what the terms add up to. */
const PTS = [-5, -2, 0, 1, 3, 7];
function shownValue(expr) {
  const r = parse(expr.replace(/x\^2/g, '(x*x)'));
  if (!r.ok) return null;
  return (x) => evalAst(r.ast, x);
}
const termsValue = (terms, x) => terms.reduce((acc, [c, p]) => acc + c * x ** p, 0);
function verifyExpand(q, f, n) {
  const { expr, terms, result } = q.expand;
  const shown = shownValue(expr);
  if (!shown) return `expression does not parse: ${expr}`;
  if (terms.length !== n) return `expected ${n} terms, got ${terms.length}`;
  if (terms.some(([c]) => c === 0)) return 'a zero term';
  const rc = coefs(terms);
  if (rc.some((c, i) => c !== result[i])) return 'result is not the sum of the terms';
  for (const x of PTS) {
    const want = f(x);
    if (shown(x) !== want) return `shown expression differs at ${x}`;
    if (termsValue(terms, x) !== want) return `terms differ at ${x}`;
    if (result[0] * x * x + result[1] * x + result[2] !== want) return `result differs at ${x}`;
  }
  if (!q.steps[q.steps.length - 1].includes(poly(result))) return 'the last step does not show the answer';
  return true;
}

/* (x + a)(x + b) */
const binomials = {
  id: 'binomials',
  make(R) {
    let a, b;
    do { a = R.nz(-9, 9); b = R.nz(-9, 9); } while (a === b || Math.abs(a + b) < 2);
    const s = a + b, p = a * b;
    return {
      tag: 'חוק הפילוג המורחב',
      text: TEXT,
      expand: expand(`${factor(a)}${factor(b)}`, four([1, a], [1, b])),
      hint: 'כופלים כל איבר בסוגריים הראשונים בכל איבר בסוגריים השניים: ארבע מכפלות.',
      steps: [
        `ארבע המכפלות: [[${sum([[1, 'x^2'], [b, 'x'], [a, 'x'], [p, '']])}]]`,
        `מכנסים את האיברים עם [[x]]: [[${sum([[b, 'x'], [a, 'x']])} = ${term(s, 'x')}]]`,
        `התשובה: [[${poly([1, s, p])}]]`,
      ],
      data: { a, b },
    };
  },
  verify(q) { const { a, b } = q.data; return verifyExpand(q, (x) => (x + a) * (x + b), 4); },
};

/* (ax + b)(cx + d) */
const general = {
  id: 'general',
  make(R) {
    let a, b, c, d;
    do { a = R.int(1, 4); c = R.int(1, 4); b = R.nz(-7, 7); d = R.nz(-7, 7); } while (a * c < 2 || Math.abs(a * d + b * c) < 2);
    const m = a * d + b * c, e = b * d;
    return {
      tag: 'כפל שני דו-איברים',
      text: TEXT,
      expand: expand(`${lin(a, b)}${lin(c, d)}`, four([a, b], [c, d])),
      hint: 'ארבע מכפלות: ראשון בראשון, ראשון בשני, שני בראשון, שני בשני. בסוף מכנסים את האיברים עם [[x]].',
      steps: [
        `ארבע המכפלות: [[${sum([[a * c, 'x^2'], [a * d, 'x'], [b * c, 'x'], [e, '']])}]]`,
        `מכנסים את האיברים עם [[x]]: [[${sum([[a * d, 'x'], [b * c, 'x']])} = ${term(m, 'x')}]]`,
        `התשובה: [[${poly([a * c, m, e])}]]`,
      ],
      data: { a, b, c, d },
    };
  },
  verify(q) { const { a, b, c, d } = q.data; return verifyExpand(q, (x) => (a * x + b) * (c * x + d), 4); },
};

/* Board #168 (Sulaiman, 2026-12-11): this chapter practises only the distributive law, as "simplify"
   questions: brackets × brackets; brackets × brackets + a term (collect like terms); brackets plus
   brackets × brackets. The short-multiplication formulas are its tab "מקרים מיוחדים" (board #176). */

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
    const extra = [k, { x2: 2, x: 1, n: 0 }[kind]], opened = four([1, a], [1, b]);
    return {
      tag: 'מכפלה ועוד איבר',
      text: TEXT,
      expand: expand(expr, first ? [extra, ...opened] : [...opened, extra]),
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
    return verifyExpand(q, (x) => (x + a) * (x + b) + k * x ** deg, 5);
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
    const brFirst = s > 0 && R.bool(0.5);
    const expr = brFirst ? `${br} + ${prod}` : `${prod} ${s > 0 ? '+' : '-'} ${br}`;
    const dist = [[s * m, 1], [s * m * p, 0]], opened = four([1, b], [1, c]);
    return {
      tag: 'סוגריים ועוד מכפלה',
      text: TEXT,
      expand: expand(expr, brFirst ? [...dist, ...opened] : [...opened, ...dist]),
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
    return verifyExpand(q, (x) => m * (x + p) + (x + b) * (x + c), 6);
  },
};

/* (x + a)(x + b) + (x + c)(x + d) */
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
      text: TEXT,
      expand: expand(`${p1} + ${p2}`, [...four([1, a], [1, b]), ...four([1, c], [1, d])]),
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
    return verifyExpand(q, (x) => (x + a) * (x + b) + (x + c) * (x + d), 8);
  },
};

/* (x + a)(x + b) − x(x + c) */
const simplify = {
  id: 'simplify',
  make(R) {
    let a, b, c;
    do { a = R.nz(-8, 8); b = R.nz(-8, 8); c = R.nz(-9, 9); } while (a === b || a === -b || a + b - c < 2);   // board #168: no formula shapes in ch. 1
    const A = a + b - c, B = a * b;
    return {
      tag: 'פישוט ביטוי',
      text: TEXT,
      expand: expand(`${factor(a)}${factor(b)} - x${factor(c)}`, [...four([1, a], [1, b]), [-1, 2], [-c, 1]]),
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
    if (q.expand.result[0] !== 0 || q.expand.result[1] < 2) return 'degenerate result';
    return verifyExpand(q, (x) => (x + a) * (x + b) - x * (x + c), 6);
  },
};

export default {
  id: 'short-mult',
  name: 'חוק הפילוג המורחב',
  grade: 'ט׳',
  about: 'כופלים סוגריים בסוגריים ומפשטים ביטויים',
  place: 'הנושא "משוואות מתקדמות" ← פרק 1 (נוסחאות הכפל המקוצר: הלשונית "מקרים מיוחדים" שלו)',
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
