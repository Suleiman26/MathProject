/* אי-שוויון ריבועי (כיתה ט׳) — board #84
   Method of the curriculum: find the roots, sketch the parabola (smiling / frowning), read
   where it is above / below the x-axis.
   Answers are written with the textbook forms only:  a < x < b   |   x < a או x > b.
   Board #118 (Sulaiman): before writing the solution the student marks it on the graph. Each question
   is solved step by step on one card (../../QuadWork.jsx, logic ../../quad-work.js): the roots, the
   parabola's shape, marking the range on the sketch, then writing it (a drawn graph: mark, then write). */
import { num, poly, factor } from '../../core.js';
import { expectedMark } from '../../quad-work.js';

/* a solution set: in = between lo and hi, out = outside them, lt = left of lo, gt = right of hi */
const setStr = ({ shape, lo, hi, strict }) => {
  const l = strict ? '<' : '<=', g = strict ? '>' : '>=';
  if (shape === 'in') return `[[${num(lo)} ${l} x ${l} ${num(hi)}]]`;
  if (shape === 'out') return `[[x ${l} ${num(lo)}]] או [[x ${g} ${num(hi)}]]`;
  return shape === 'lt' ? `[[x ${l} ${num(lo)}]]` : `[[x ${g} ${num(hi)}]]`;
};
const inSet = ({ shape, lo, hi, strict }, x) => {
  const below = strict ? x < lo : x <= lo, above = strict ? x > hi : x >= hi;
  if (shape === 'in') return strict ? x > lo && x < hi : x >= lo && x <= hi;
  if (shape === 'out') return below || above;
  return shape === 'lt' ? below : above;
};
const value = ([A, B, C], x) => A * x * x + B * x + C;
const truth = (coefs, op, x) => { const v = value(coefs, x); return op === '<' ? v < 0 : op === '<=' ? v <= 0 : op === '>' ? v > 0 : v >= 0; };
const SAMPLES = Array.from({ length: 81 }, (_, i) => -20 + i * 0.5);
const shapeOf = (A, op) => ((A > 0) === op.startsWith('<') ? 'in' : 'out');

const SIGN = {
  '<': 'שלילי, כלומר איפה הפרבולה מתחת לציר ה-[[x]]',
  '<=': 'שלילי או שווה ל-[[0]], כלומר איפה הפרבולה מתחת לציר ה-[[x]] או עליו',
  '>': 'חיובי, כלומר איפה הפרבולה מעל ציר ה-[[x]]',
  '>=': 'חיובי או שווה ל-[[0]], כלומר איפה הפרבולה מעל ציר ה-[[x]] או עליו',
};
const smile = (A) => (A > 0
  ? 'המקדם של [[x^2]] חיובי, לכן הפרבולה ישרה (מחייכת): בין השורשים היא מתחת לציר ה-[[x]], ומשני הצדדים היא מעליו.'
  : 'המקדם של [[x^2]] שלילי, לכן הפרבולה הפוכה (עצובה): בין השורשים היא מעל ציר ה-[[x]], ומשני הצדדים היא מתחתיו.');

/* the shared step-by-step question (board #118; it was a multiple choice): roots → shape → mark → write */
function quadQ({ A, r1, r2, op, tag, text, rootStep, hint, expr }) {
  const strict = op.length === 1, shape = shapeOf(A, op);
  const good = { shape, lo: r1, hi: r2, strict };
  const coefs = [A, -A * (r1 + r2), A * r1 * r2];
  return {
    tag, text,
    quad: { mode: 'algebra', A, r1, r2, op, expr },
    hint,
    steps: [
      rootStep,
      smile(A),
      `מחפשים איפה הביטוי ${SIGN[op]}: ${shape === 'in' ? 'בין השורשים' : 'משני צדי השורשים'}.${strict ? '' : ' השורשים עצמם כלולים בפתרון, כי שם הביטוי שווה ל-[[0]].'}`,
      `הפתרון: ${setStr(good)}`,
    ],
    data: { coefs, op, good },
  };
}
/* the marking that the screen asks for must be exactly the solution set, and the roots must be the roots */
const markedSet = (q) => {
  const { r1, r2 } = q.quad, m = expectedMark(q.quad);
  return (x) => (x === r1 || x === r2 ? m.filled : m.parts.includes(x < r1 ? 'left' : x > r2 ? 'right' : 'mid'));
};
function verifyQuad(q) {
  const { coefs, op, good } = q.data, { A, r1, r2 } = q.quad;
  if (!(r1 < r2)) return 'roots not in order';
  if (value(coefs, r1) !== 0 || value(coefs, r2) !== 0) return 'r1 / r2 are not the roots';
  if (coefs[0] !== A || q.quad.op !== op) return 'quad data differs from the question';
  const inMark = markedSet(q);
  const xs = [...SAMPLES, r1, r2, (r1 + r2) / 2, r1 - 0.25, r2 + 0.25];
  if (!xs.every((x) => truth(coefs, op, x) === inSet(good, x))) return 'the solution line is not the solution set';
  if (!xs.every((x) => truth(coefs, op, x) === inMark(x))) return 'the marking asked for is not the solution set';
  if (!q.steps[q.steps.length - 1].includes(setStr(good))) return 'the last step is not the solution';
  return true;
}
const twoRoots = (R, lo, hi, nonZero) => { let a, b; do { a = R.int(lo, hi); b = R.int(lo, hi); } while (a >= b || a + b === 0 || (nonZero && a * b === 0) || b - a > 9); return [a, b]; };
const HINT = 'מצאו קודם את השורשים. אחר כך שרטטו סקיצה של הפרבולה (ישרה או הפוכה?) וקראו ממנה איפה היא מעל ציר ה-[[x]] ואיפה מתחתיו.';

/* 1. (x − a)(x − b) > 0 */
const factored = {
  id: 'factored',
  make(R) {
    const [r1, r2] = twoRoots(R, -7, 8, false), op = R.pick(['<', '>', '<', '>', '<=', '>=']);
    const fs = R.shuffle([factor(-r1), factor(-r2)]);
    const expr = fs[0] === 'x' || fs[1] !== 'x' ? fs.join('') : fs[1] + fs[0];
    return quadQ({
      A: 1, r1, r2, op, tag: 'אי-שוויון ריבועי בצורת מכפלה', hint: HINT, expr,
      text: `פתרו את אי-השוויון:\n[[${expr} ${op} 0]]`,
      rootStep: `מכפלה שווה ל-[[0]] כשאחד הגורמים שווה ל-[[0]]. השורשים: [[x_1 = ${num(r1)}]], [[x_2 = ${num(r2)}]]`,
    });
  },
  verify: verifyQuad,
};

/* 2. x² + bx + c < 0 */
const standard = {
  id: 'standard',
  make(R) {
    const [r1, r2] = twoRoots(R, -7, 8, true), op = R.pick(['<', '>', '<', '>', '<=', '>=']);
    const p = poly([1, -(r1 + r2), r1 * r2]);
    return quadQ({
      A: 1, r1, r2, op, tag: 'אי-שוויון ריבועי', hint: HINT, expr: p,
      text: `פתרו את אי-השוויון:\n[[${p} ${op} 0]]`,
      rootStep: `פותרים את המשוואה [[${p} = 0]]. השורשים: [[x_1 = ${num(r1)}]], [[x_2 = ${num(r2)}]]`,
    });
  },
  verify: verifyQuad,
};

/* 3. −x² + bx + c > 0: the parabola frowns */
const negative = {
  id: 'negative-leading',
  make(R) {
    const [r1, r2] = twoRoots(R, -6, 7, true), op = R.pick(['<', '>', '<', '>', '<=', '>=']), A = R.pick([-1, -1, -2]);
    const p = poly([A, -A * (r1 + r2), A * r1 * r2]);
    return quadQ({
      A, r1, r2, op, tag: 'אי-שוויון ריבועי עם מקדם שלילי', expr: p,
      hint: 'מצאו את השורשים, ושימו לב למקדם של [[x^2]]: הוא שלילי, ולכן הפרבולה הפוכה (עצובה). איפה היא מעל ציר ה-[[x]]?',
      text: `פתרו את אי-השוויון:\n[[${p} ${op} 0]]`,
      rootStep: `פותרים את המשוואה [[${p} = 0]]. השורשים: [[x_1 = ${num(r1)}]], [[x_2 = ${num(r2)}]]`,
    });
  },
  verify: verifyQuad,
};

/* 4. read the solution from a drawn parabola */
const fromGraph = {
  id: 'from-graph',
  make(R) {
    let r1, r2, A;
    do { r1 = R.int(-5, 3); r2 = r1 + R.int(2, 5); A = R.sign(); } while (r2 > 5);
    const op = R.pick(['<', '>']);
    const f = (x) => A * (x - r1) * (x - r2);
    const depth = Math.abs(f((r1 + r2) / 2));
    const x0 = Math.min(r1 - 2, -1), x1 = Math.max(r2 + 2, 1);
    const [y0, y1] = A > 0 ? [-Math.ceil(depth) - 1, 5] : [-5, Math.ceil(depth) + 1];
    const pts = [];
    for (let i = 0; i <= (x1 - x0) * 20; i++) { const x = x0 + i / 20, y = f(x); if (y >= y0 && y <= y1) pts.push([Math.round(x * 100) / 100, Math.round(y * 1000) / 1000]); }
    const shape = shapeOf(A, op);
    const good = { shape, lo: r1, hi: r2, strict: true };
    return {
      tag: 'קריאת פתרון מגרף',
      text: `בשרטוט הגרף של פונקציה ריבועית [[f(x)]].\nלפי הגרף, עבור אילו ערכים של [[x]] מתקיים [[f(x) ${op} 0]]?`,
      // board #118: the graph is drawn by the step-by-step screen, where the student marks the range on it
      quad: { mode: 'graph', A, r1, r2, op, x: [x0, x1], y: [y0, y1], pts },
      hint: `[[f(x) ${op} 0]] פירושו שהגרף נמצא ${op === '>' ? 'מעל ציר' : 'מתחת לציר'} ה-[[x]]. מצאו בשרטוט את נקודות החיתוך עם הציר, ובדקו בין אילו ערכים של [[x]] זה קורה.`,
      steps: [
        `הגרף חותך את ציר ה-[[x]] בנקודות [[x = ${num(r1)}]] ו-[[x = ${num(r2)}]].`,
        `[[f(x) ${op} 0]] פירושו שהגרף ${op === '>' ? 'מעל ציר' : 'מתחת לציר'} ה-[[x]].`,
        `בשרטוט רואים שזה קורה ${shape === 'in' ? 'בין שתי נקודות החיתוך' : 'משמאל לנקודת החיתוך השמאלית ומימין לנקודת החיתוך הימנית'}.`,
        `הפתרון: ${setStr(good)}`,
      ],
      data: { coefs: [A, -A * (r1 + r2), A * r1 * r2], op, good },
    };
  },
  verify(q) {
    const base = verifyQuad(q); if (base !== true) return base;
    const { coefs, op, good } = q.data, { pts, x, y } = q.quad;
    if (pts.length < 40) return 'the curve is too short';
    for (const [px, py] of pts) {
      if (Math.abs(py - value(coefs, px)) > 0.01) return 'the drawn curve is not the function';
      if (Math.abs(py) > 0.05 && (op === '>' ? py > 0 : py < 0) !== inSet(good, px)) return 'the drawing disagrees with the answer';
      if (px < x[0] || px > x[1] || py < y[0] || py > y[1]) return 'curve leaves the grid';
    }
    // both signs are visible, and the roots are inside the grid
    if (!pts.some(([, v]) => v > 0.5) || !pts.some(([, v]) => v < -0.5)) return 'one side of the axis is not visible';
    return q.quad.r1 > x[0] && q.quad.r2 < x[1] && y[0] < 0 && y[1] > 0 ? true : 'the roots are not inside the grid';
  },
};

export default {
  id: 'quad-inequality',
  name: 'אי-שוויון ריבועי',
  grade: 'ט׳',
  about: 'מוצאים שורשים, משרטטים סקיצה של הפרבולה וקוראים ממנה איפה הביטוי חיובי ואיפה שלילי',
  place: 'הנושא "אי־שוויונות" ← פרק חדש אחרי "3. מערכת אי-שוויונות" (כיתה ט׳). כדאי ללמוד אותו אחרי "פרבולה" ← "9. חיוביות/שליליות", כי השיטה נשענת עליו',
  lesson: [
    { t: 'מהו אי-שוויון ריבועי?', items: [
      'באי-שוויון ריבועי מופיע [[x^2]], למשל [[x^2 - 7x + 10 < 0]]. הפתרון אינו מספר אחד אלא תחום של מספרים.',
      'פותרים בעזרת הפרבולה [[y = x^2 - 7x + 10]]: שואלים איפה היא מתחת לציר ה-[[x]] (ערכים שליליים) ואיפה היא מעליו (ערכים חיוביים).',
    ] },
    { t: 'שלושה שלבים', items: [
      { list: [
        'מוצאים את השורשים: פותרים את המשוואה שבה הביטוי שווה ל-[[0]].',
        'משרטטים סקיצה: מקדם חיובי של [[x^2]] נותן פרבולה ישרה (מחייכת), שהיא פרבולת מינימום. מקדם שלילי נותן פרבולה הפוכה (עצובה), שהיא פרבולת מקסימום.',
        'מסמנים על הסקיצה את התחום המתאים (איפה הפרבולה מעל ציר ה-[[x]] או מתחתיו), ורק אחר כך כותבים אותו.',
      ] },
      { fig: { type: 'grid', x: [-1, 7], y: [-3, 5], curves: [{ color: 'blue', pts: Array.from({ length: 121 }, (_, i) => { const x = 0.5 + i * 0.05; return [Math.round(x * 100) / 100, Math.round((x * x - 7 * x + 10) * 1000) / 1000]; }).filter(([, y]) => y <= 5) }], points: [{ x: 2, y: 0, color: 'orange' }, { x: 5, y: 0, color: 'orange' }], caption: 'הפרבולה [[y = x^2 - 7x + 10]]: מתחת לציר בין [[2]] ל-[[5]], ומעליו משני הצדדים' } },
      'בפרבולה ישרה יש שתי צורות של תשובה:',
      { list: [
        'הביטוי שלילי בין השורשים: [[2 < x < 5]]',
        'הביטוי חיובי משני צדי השורשים: [[x < 2]] או [[x > 5]]',
      ] },
    ] },
    { t: 'דוגמה', items: [
      { ex: 'פתרו: [[x^2 - 7x + 10 > 0]]', sol: [
        'פותרים [[x^2 - 7x + 10 = 0]]. השורשים: [[x_1 = 2]], [[x_2 = 5]]',
        'המקדם של [[x^2]] חיובי, לכן הפרבולה ישרה (מחייכת).',
        'מחפשים איפה היא מעל ציר ה-[[x]]: משני צדי השורשים.',
        'הפתרון: [[x < 2]] או [[x > 5]]',
      ] },
      { ex: 'פתרו: [[-x^2 + 4x + 5 >= 0]]', sol: [
        'פותרים [[-x^2 + 4x + 5 = 0]]. השורשים: [[x_1 = -1]], [[x_2 = 5]]',
        'המקדם של [[x^2]] שלילי, לכן הפרבולה הפוכה (עצובה): היא מעל הציר דווקא בין השורשים.',
        'הסימן הוא [[>=]], לכן גם השורשים עצמם כלולים.',
        'הפתרון: [[-1 <= x <= 5]]',
      ] },
    ] },
    { t: 'טעויות נפוצות', items: [
      { note: 'לא פותרים אי-שוויון ריבועי כמו משוואה. מ-[[x^2 - 7x + 10 > 0]] לא נובע "[[x > 2]] ו-[[x > 5]]". חייבים לבדוק בסקיצה איפה הפרבולה מעל הציר.' },
      { note: 'כשהמקדם של [[x^2]] שלילי הכול מתהפך: הפרבולה הפוכה, והיא חיובית בין השורשים.' },
      { note: 'בסימן [[<]] או [[>]] השורשים אינם כלולים בפתרון. בסימן [[<=]] או [[>=]] הם כלולים.' },
    ] },
  ],
  // board #114 (Sulaiman): no "how many whole numbers solve it" questions in this chapter
  gens: [factored, standard, negative, fromGraph],
};
