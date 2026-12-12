/* פירוק לגורמים (כיתה ט׳) — board #84
   Typing convention of the whole chapter: brackets are always shown as (x + ?), and the
   missing number is typed with its sign (a subtraction = a negative number). */
import { sum, term, num, poly, factor, gcd } from '../../core.js';

const par = (v) => (v < 0 ? `(${num(v)})` : num(v));
const lin = (a, b) => `(${sum([[a, 'x'], [b, '']])})`;
const polyMul = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const SIGNED = 'מספר שלילי כותבים עם מינוס, למשל [[-4]].';

/* gpx + gq = g(px + q)   and   gpx² + gqx = gx(px + q) */
const common = {
  id: 'common-factor',
  make(R) {
    let g, p, q;
    do { g = R.int(2, 9); p = R.int(2, 7); q = R.nz(-9, 9); } while (gcd(p, q) !== 1);
    const withX = R.bool();
    const E = [g * p, g * q];
    const expr = withX ? sum([[E[0], 'x^2'], [E[1], 'x']]) : sum([[E[0], 'x'], [E[1], '']]);
    const G = withX ? term(g, 'x') : num(g);
    const inner = sum([[p, 'x'], [q, '']]);
    return {
      tag: 'הוצאת גורם משותף',
      text: `הוציאו את הגורם המשותף הגדול ביותר מהביטוי [[${expr}]].`,
      rows: [
        { label: 'הגורם המשותף', parts: withX ? [{ ans: g }, 'x'] : [{ ans: g }] },
        { label: 'מה נשאר בסוגריים?', parts: [{ ans: p }, `x ${q < 0 ? '-' : '+'}`, { ans: Math.abs(q) }] },
      ],
      hint: withX
        ? `מחפשים את המספר הגדול ביותר שמחלק גם את [[${E[0]}]] וגם את [[${Math.abs(E[1])}]]. בשני האיברים יש גם [[x]].`
        : `מחפשים את המספר הגדול ביותר שמחלק גם את [[${E[0]}]] וגם את [[${Math.abs(E[1])}]].`,
      steps: [
        `המספר הגדול ביותר שמחלק את [[${E[0]}]] ואת [[${Math.abs(E[1])}]] הוא [[${g}]]${withX ? `, ובשני האיברים יש [[x]]. הגורם המשותף: [[${G}]]` : ''}.`,
        withX
          ? `מחלקים כל איבר ב-[[${G}]]: [[${term(E[0], 'x^2')} : ${G} = ${term(p, 'x')}]] וגם [[${term(E[1], 'x')} : ${G} = ${num(q)}]]`
          : `מחלקים כל איבר ב-[[${g}]]: [[${term(E[0], 'x')} : ${g} = ${term(p, 'x')}]] וגם [[${num(E[1])} : ${g} = ${num(q)}]]`,
        `התשובה: [[${expr} = ${G}(${inner})]]`,
      ],
      data: { E, withX },
    };
  },
  verify(q) {
    const { E, withX } = q.data;
    const G = q.rows[0].parts[0].ans;
    const r = q.rows[1].parts;
    const P = r[0].ans, Q = (r[1].trim().endsWith('-') ? -1 : 1) * r[2].ans;
    if (withX !== (q.rows[0].parts[1] === 'x')) return 'x of the common factor is missing';
    if (G !== gcd(E[0], E[1])) return 'not the greatest common factor';
    if (G * P !== E[0] || G * Q !== E[1] || r[2].ans <= 0) return 'multiplying back gives another expression';
    return true;
  },
};

/* x² + sx + c = (x + ?)(x + ?) */
const trinomial = {
  id: 'trinomial',
  make(R) {
    let p, q;
    do { p = R.nz(-9, 9); q = R.nz(-9, 9); } while (p === q || p === -q);
    const s = p + q, c = p * q;
    return {
      tag: 'פירוק טרינום',
      text: `השלימו את הפירוק: [[${poly([1, s, c])} = (x + ?)(x + ?)]]. ${SIGNED}`,
      rows: [{ label: 'שני המספרים החסרים', parts: [{ ans: p }, { t: 'וגם' }, { ans: q }] }],
      swap: [[[0], [1]]],
      hint: `מחפשים שני מספרים שהמכפלה שלהם [[${num(c)}]] והסכום שלהם [[${num(s)}]].`,
      steps: [
        `מחפשים שני מספרים: המכפלה שלהם [[${num(c)}]] (המספר החופשי) והסכום שלהם [[${num(s)}]] (המקדם של [[x]]).`,
        `המספרים הם [[${num(p)}]] ו-[[${num(q)}]]: [[${par(p)} * ${par(q)} = ${num(c)}]] וגם [[${par(p)} + ${par(q)} = ${num(s)}]]`,
        `התשובה: [[${poly([1, s, c])} = ${factor(p)}${factor(q)}]]`,
      ],
      data: { coefs: [1, s, c] },
    };
  },
  verify(q) {
    const [a, b] = q.rows[0].parts.filter((p) => 'ans' in p).map((p) => p.ans);
    return same(polyMul([1, a], [1, b]), q.data.coefs) && q.text.includes(`[[${poly(q.data.coefs)} =`) ? true : 'multiplying back gives another trinomial';
  },
};

/* which factorisation is right? (common factor or trinomial; board #166: the short-multiplication
   factorisations are not in this question — since board #176 they are the chapter's own sub-chapter, drawn by the topic) */
const which = {
  id: 'which-factorisation',
  make(R) {
    const kind = R.pick(['tri', 'cf']);
    let expr, opts, why;   // an option: { s: text, f: [factor coefficient lists] }
    if (kind === 'tri') {
      let p, q;
      do { p = R.nz(-9, 9); q = R.nz(-9, 9); } while (p === q || p === -q);
      const o = (a, b) => ({ s: `${factor(a)}${factor(b)}`, f: [[1, a], [1, b]] });
      expr = poly([1, p + q, p * q]);
      opts = [o(p, q), o(-p, -q), o(-p, q), o(p, -q)];
      why = [
        'זה טרינום: מחפשים שני מספרים לפי המכפלה והסכום.',
        `המכפלה [[${num(p * q)}]] והסכום [[${num(p + q)}]]: המספרים הם [[${num(p)}]] ו-[[${num(q)}]].`,
      ];
    } else {
      let g, p, q;
      do { g = R.int(2, 6); p = R.int(2, 5); q = R.nz(-7, 7); } while (gcd(p, q) !== 1);
      expr = sum([[g * p, 'x^2'], [g * q, 'x']]);
      opts = [
        { s: `${g}x${lin(p, q)}`, f: [[g, 0], [p, q]] },
        { s: `${g}(${poly([p, 0, q])})`, f: [[g], [p, 0, q]] },
        { s: `x${lin(g * p, q)}`, f: [[1, 0], [g * p, q]] },
        { s: `${g}x${lin(p, g * q)}`, f: [[g, 0], [p, g * q]] },
      ];
      why = [
        `בשני האיברים יש [[x]], ושני המקדמים מתחלקים ב-[[${g}]]. הגורם המשותף הוא [[${term(g, 'x')}]].`,
        `מחלקים כל איבר ב-[[${term(g, 'x')}]] ומקבלים בסוגריים [[${sum([[p, 'x'], [q, '']])}]].`,
      ];
    }
    const good = opts[0];
    const order = R.shuffle(opts);
    return {
      tag: 'איזה פירוק נכון?',
      text: `איזה פירוק לגורמים נכון לביטוי [[${expr}]]?`,
      choices: { options: order.map((o) => `[[${o.s}]]`), correct: order.indexOf(good) },
      hint: 'בדקו קודם אם יש גורם משותף לכל האיברים. אם אין, ובביטוי שלושה איברים, זה טרינום: מחפשים שני מספרים לפי המכפלה והסכום. אפשר תמיד לבדוק פירוק על ידי פתיחת הסוגריים.',
      steps: [...why, `התשובה: [[${expr} = ${good.s}]]`],
      data: { expr, coefs: polyMul(...good.f), opts: order.map((o) => o.f) },
    };
  },
  verify(q) {
    const { coefs, opts, expr } = q.data;
    // the expression shown is really the one multiplied back (check by value)
    const shown = expr.replace(/\s/g, '');
    const fromCoefs = poly(coefs).replace(/\s/g, '');
    if (shown !== fromCoefs) return 'expression text and product differ';
    const eq = opts.map((f) => same(polyMul(...f), coefs));
    return eq.filter(Boolean).length === 1 && eq[q.choices.correct] ? true : 'not exactly the marked option multiplies back';
  },
};

/* Board #163 (Sulaiman, 2026-12-11): every kind of factorisation is its own sub-chapter with explanation,
   worked example and practice (SubFlow). Board #166: the short-multiplication factorisations were removed
   from these generators. Board #176: the old ch. 6's factoring and mixed practice are two more sub-chapters of this
   chapter, drawn by the topic itself (src/topics/equations-advanced/Topic.jsx, CH2_EXTRA). Board #177: the formula one comes
   before "איזו שיטה מתאימה?", and the mixed one is factoring only. */
const SUB = { grade: 'ט׳', place: 'הנושא "משוואות מתקדמות" ← "2 — פירוק לגורמים"' };

export const commonSub = {
  ...SUB,
  id: 'factor-common',
  name: 'הוצאת גורם משותף',
  about: 'מוציאים לפני הסוגריים את הגורם הגדול ביותר שמחלק את כל האיברים',
  lesson: [
    { t: 'מהו פירוק לגורמים?', items: [
      'פירוק לגורמים הוא הפעולה ההפוכה לפתיחת סוגריים: כותבים את הביטוי כמכפלה.',
      { f: '6x + 12 = 6(x + 2)' },
      'תמיד אפשר לבדוק פירוק: פותחים את הסוגריים וצריך לקבל שוב את הביטוי המקורי.',
    ] },
    { t: 'הוצאת גורם משותף', items: [
      'מחפשים את הגורם הגדול ביותר שמחלק את כל האיברים, כותבים אותו לפני הסוגריים, ובסוגריים כותבים מה שנשאר מכל איבר.',
      { ex: 'פרקו לגורמים: [[8x - 20]]', sol: ['[[4]] הוא המספר הגדול ביותר שמחלק את [[8]] ואת [[20]]. הגורם המשותף: [[4]]', '[[8x : 4 = 2x]] וגם [[-20 : 4 = -5]]', 'התשובה: [[4(2x - 5)]]', 'בדיקה: [[4 * 2x - 4 * 5 = 8x - 20]] ✓'] },
      { ex: 'פרקו לגורמים: [[6x^2 + 9x]]', sol: ['[[3]] מחלק את [[6]] ואת [[9]], ובשני האיברים יש [[x]]. הגורם המשותף: [[3x]]', '[[6x^2 : 3x = 2x]] וגם [[9x : 3x = 3]]', 'התשובה: [[3x(2x + 3)]]'] },
    ] },
  ],
  gens: [common],
};

export const trinomialSub = {
  ...SUB,
  id: 'factor-trinomial',
  name: 'פירוק טרינום',
  about: 'בטרינום x² + bx + c מחפשים שני מספרים שהמכפלה שלהם c והסכום שלהם b',
  lesson: [
    { t: 'פירוק טרינום', items: [
      'בטרינום [[x^2 + bx + c]] מחפשים שני מספרים שהמכפלה שלהם [[c]] והסכום שלהם [[b]]. אלה המספרים שבסוגריים.',
      { f: 'x^2 + bx + c = (x + m)(x + n)' },
      'כאשר [[m * n = c]] וגם [[m + n = b]].',
      { note: 'בתרגילים כאן הסוגריים כתובים בצורה [[(x + ?)]]. אם בפירוק צריך להיות [[(x - 5)]], המספר החסר הוא [[-5]].' },
      { ex: 'פרקו לגורמים: [[x^2 + 7x + 12]]', sol: ['מחפשים: מכפלה [[12]] וסכום [[7]].', 'המספרים הם [[3]] ו-[[4]]: [[3 * 4 = 12]] וגם [[3 + 4 = 7]]', 'התשובה: [[(x + 3)(x + 4)]]'] },
      { ex: 'פרקו לגורמים: [[x^2 - 2x - 15]]', sol: ['מחפשים: מכפלה [[-15]] וסכום [[-2]].', 'המספרים הם [[-5]] ו-[[3]]: [[(-5) * 3 = -15]] וגם [[(-5) + 3 = -2]]', 'התשובה: [[(x - 5)(x + 3)]]'] },
    ] },
  ],
  gens: [trinomial],
};

export const whichSub = {
  ...SUB,
  id: 'factor-which',
  name: 'איזו שיטה מתאימה?',
  about: 'מזהים אם מוציאים גורם משותף או מפרקים טרינום, ובוחרים את הפירוק הנכון',
  lesson: [
    { t: 'איך בוחרים שיטה?', items: [
      { list: ['קודם בודקים: יש גורם משותף לכל האיברים? מוציאים אותו לפני הסוגריים.', 'אין גורם משותף, ובביטוי שלושה איברים [[x^2 + bx + c]]? זה טרינום: מחפשים שני מספרים לפי המכפלה והסכום.'] },
      { note: 'בכל פירוק אפשר לבדוק את עצמכם: פותחים את הסוגריים וצריך לקבל שוב את הביטוי המקורי.' },
      { ex: 'פרקו לגורמים: [[5x^2 - 15x]]', sol: ['בשני האיברים יש [[x]], ו-[[5]] מחלק את [[5]] ואת [[15]]: יש גורם משותף, [[5x]].', '[[5x^2 : 5x = x]] וגם [[-15x : 5x = -3]]', 'התשובה: [[5x(x - 3)]]'] },
      { ex: 'פרקו לגורמים: [[x^2 - x - 12]]', sol: ['אין גורם משותף לשלושת האיברים, וזה טרינום.', 'מחפשים: מכפלה [[-12]] וסכום [[-1]]. המספרים הם [[-4]] ו-[[3]].', 'התשובה: [[(x - 4)(x + 3)]]'] },
    ] },
  ],
  gens: [which],
};

export const SUBS = [commonSub, trinomialSub, whichSub];

export default {
  id: 'factoring',
  name: 'פירוק לגורמים',
  grade: 'ט׳',
  about: 'כותבים ביטוי כמכפלה: הוצאת גורם משותף ופירוק טרינום',
  place: 'הנושא "משוואות מתקדמות" ← "2 — פירוק לגורמים"',
  // the whole chapter (for the engine's checks); the page shows it as the sub-chapters above
  lesson: SUBS.flatMap((s) => s.lesson),
  gens: SUBS.flatMap((s) => s.gens),
  subs: SUBS,
};
