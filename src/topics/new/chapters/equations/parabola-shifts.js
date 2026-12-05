/* הזזות של פרבולה (כיתה ט׳) — board #84
   y = ax² + k (vertical), y = a(x − p)² (horizontal), y = a(x − p)² + k (both), reflection in the x-axis.
   The classic mistake is the sign of the horizontal shift: (x − 3)² moves RIGHT, (x + 3)² moves LEFT. */
import { num, signed } from '../../core.js';

/** a(x − h)² + k as math text: "(x - 3)^2 + 2", "-2(x + 1)^2", "x^2 - 4" */
const vf = (a, h, k) => `${a === 1 ? '' : a === -1 ? '-' : num(a)}${h === 0 ? 'x^2' : `(x ${signed(-h)})^2`}${k === 0 ? '' : ` ${signed(k)}`}`;
/** the text back to numbers (used by verify, so a wrong sign on screen is caught) */
function parseVF(s) {
  const m = /^(-?\d*)(?:x\^2|\(x ([+-]) (\d+)\)\^2)(?: ([+-]) (\d+))?$/.exec(s);
  if (!m) return null;
  const a = m[1] === '' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
  const h = m[2] ? (m[2] === '-' ? 1 : -1) * Number(m[3]) : 0;
  const k = m[4] ? (m[4] === '-' ? -1 : 1) * Number(m[5]) : 0;
  return (x) => a * (x - h) * (x - h) + k;
}
/** the vertex of a parabola given as a function, found by scanning whole x (no formula) */
function vertexOf(f) {
  const up = f(100) > f(0) || f(-100) > f(0);
  let best = -30;
  for (let x = -30; x <= 30; x++) if (up ? f(x) < f(best) : f(x) > f(best)) best = x;
  return [best, f(best), up];
}
const pt = (x, y) => `(${num(x)}, ${num(y)})`;
const units = (n) => (n === 1 ? 'יחידה אחת' : `${n} יחידות`);
/** "3 יחידות ימינה ו-2 יחידות למטה" / "… ויחידה אחת למטה" (Hebrew joins ו straight onto a word, with "-" onto a digit) */
const andJoin = (parts) => parts.filter(Boolean).reduce((s, p) => (s ? `${s} ${/^\d/.test(p) ? 'ו-' : 'ו'}${p}` : p), '');
const hWord = (h) => (h > 0 ? 'ימינה' : 'שמאלה'), vWord = (k) => (k > 0 ? 'למעלה' : 'למטה');
const inBrackets = (h) => (h > 0
  ? `בתוך הסוגריים כתוב [[x - ${h}]], לכן ההזזה האופקית היא ${units(h)} ימינה`
  : `בתוך הסוגריים כתוב [[x + ${-h}]], כלומר [[x - (${num(h)})]], לכן ההזזה האופקית היא ${units(-h)} שמאלה`);
const answers = (q) => q.rows.flatMap((r) => r.parts.filter((p) => p && typeof p === 'object' && 'ans' in p).map((p) => p.ans));
/** "[[x - 2]] מתאפס כאשר [[x = 2]]" — where the inside of the square is 0 (board #140: the students meet
   the vertex only in chapters 4–5, so the chapter talks about this place and about named points, never "vertex") */
const zeroAt = (h) => (h === 0 ? 'ה-[[x]] שבתוך הריבוע מתאפס כאשר [[x = 0]]'
  : `[[${h > 0 ? `x - ${h}` : `x + ${-h}`}]] מתאפס כאשר [[x = ${num(h)}]]`);

/* 1. which shift takes y = ax² to the given parabola? */
const describe = {
  id: 'describe-shift',
  make(R) {
    const a = R.pick([1, 1, 1, 2, -1]);
    const base = vf(a, 0, 0);
    let h = 0, k = 0, opts, steps;
    const kind = R.pick(['h', 'h', 'v', 'both', 'both']);
    if (kind === 'both') {
      h = R.nz(-6, 6); k = R.nz(-6, 6, [h, -h]);
      opts = [[h, k], [-h, k], [h, -k], [-h, -k]];
      steps = [`${inBrackets(h)}.`, `המספר החופשי הוא [[${num(k)}]], לכן ההזזה האנכית היא ${units(Math.abs(k))} ${vWord(k)}.`];
    } else {
      const n = R.int(1, 8);
      if (kind === 'h') h = R.sign() * n; else k = R.sign() * n;
      opts = [[n, 0], [-n, 0], [0, n], [0, -n]];
      steps = kind === 'h'
        ? [`${inBrackets(h)}.`, 'ההזזה האופקית תמיד הפוכה לסימן שבסוגריים: [[x - 3]] מזיז ימינה, [[x + 3]] מזיז שמאלה.']
        : [`המספר [[${num(k)}]] נמצא מחוץ לריבוע, לכן זו הזזה אנכית: ${k > 0 ? 'לכל ערך של הפונקציה מוסיפים' : 'מכל ערך של הפונקציה מחסרים'} [[${Math.abs(k)}]].`, `הגרף כולו זז ${units(Math.abs(k))} ${vWord(k)}.`];
    }
    const say = ([dx, dy]) => andJoin([dx ? `${units(Math.abs(dx))} ${hWord(dx)}` : '', dy ? `${units(Math.abs(dy))} ${vWord(dy)}` : '']);
    const order = R.shuffle(opts);
    const shown = vf(a, h, k);
    steps.push(`בדיקה עם נקודה: הנקודה [[(0, 0)]] נמצאת על [[y = ${base}]]. אחרי ההזזה היא עוברת ל-[[${pt(h, k)}]], ואכן היא על הפרבולה החדשה: [[${subst(a, h, k, h)}]].`);
    steps.push(`ההזזה: ${say([h, k])}.`);
    return {
      tag: 'זיהוי הזזה',
      text: `הפרבולה [[y = ${shown}]] התקבלה מהזזה של הפרבולה [[y = ${base}]].\nמהי ההזזה?`,
      choices: { options: order.map(say), correct: order.findIndex(([dx, dy]) => dx === h && dy === k) },
      hint: kind === 'v'
        ? 'מספר שמוסיפים או מחסרים מחוץ לריבוע מזיז את הגרף למעלה או למטה.'
        : 'מה שבתוך הסוגריים קובע ימינה או שמאלה, והכיוון הפוך לסימן: [[(x - 3)^2]] מתאפס כאשר [[x = 3]], ולכן הפרבולה זזה ימינה. מספר שמוסיפים מחוץ לריבוע מזיז למעלה, ומספר שמחסרים מזיז למטה.',
      steps,
      data: { shown, base, order },
    };
  },
  verify(q) {
    const f = parseVF(q.data.shown), b = parseVF(q.data.base); if (!f || !b) return 'cannot read the function';
    const [x, y, up] = vertexOf(f), [x0, y0, up0] = vertexOf(b);
    if (x0 !== 0 || y0 !== 0 || up !== up0) return 'the base parabola is wrong';
    for (const t of [-3, 0, 2, 5]) if (f(t + x) - y !== b(t)) return 'not a pure shift of the base';
    const hits = q.data.order.filter(([dx, dy]) => dx === x && dy === y);
    if (hits.length !== 1) return 'no single option fits';
    const [dx, dy] = q.data.order[q.choices.correct];
    if (dx !== x || dy !== y) return 'wrong option marked';
    const opt = q.choices.options[q.choices.correct];
    if (x !== 0 && !opt.includes(x > 0 ? 'ימינה' : 'שמאלה')) return 'horizontal word is wrong';
    if (y !== 0 && !opt.includes(y > 0 ? 'למעלה' : 'למטה')) return 'vertical word is wrong';
    return true;
  },
};

/* 2. write the function after a shift: p and k of y = a(x − p)² + k */
const write = {
  id: 'write-shifted',
  make(R) {
    const a = R.pick([1, 1, 2, -1, 3]);
    const base = vf(a, 0, 0);
    const kind = R.pick(['both', 'both', 'h', 'v', 'point']);
    const h = kind === 'v' ? 0 : R.nz(-7, 7), k = kind === 'h' ? 0 : R.nz(-8, 8);
    const moves = andJoin([h ? `${units(Math.abs(h))} ${hWord(h)}` : '', k ? `${units(Math.abs(k))} ${vWord(k)}` : '']);
    const tmpl = `y = ${a === 1 ? '' : a === -1 ? '-' : num(a)}(x - p)^2 + k`;
    const ask = `את הפרבולה החדשה כותבים בצורה [[${tmpl}]]. מצאו את [[p]] ואת [[k]] (מספר שלילי כותבים עם מינוס).`;
    const result = vf(a, h, k);
    // 'point': a named point on the parabola and where it goes (board #140: no "vertex" in this chapter)
    const x0 = R.int(-2, 2), y0 = a * x0 * x0;
    return {
      tag: 'כתיבת הפונקציה אחרי הזזה',
      text: kind === 'point'
        ? `הנקודה [[${pt(x0, y0)}]] נמצאת על הפרבולה [[y = ${base}]]. מזיזים את הפרבולה כך שהנקודה עוברת ל-[[${pt(x0 + h, y0 + k)}]].\n${ask}`
        : `מזיזים את הפרבולה [[y = ${base}]] ${moves}.\n${ask}`,
      rows: [{ parts: ['p =', { ans: h }] }, { parts: ['k =', { ans: k }] }],
      hint: 'בצורה [[y = a(x - p)^2 + k]] המספר [[p]] הוא ההזזה האופקית (ימינה חיובי, שמאלה שלילי) והמספר [[k]] הוא ההזזה האנכית (למעלה חיובי, למטה שלילי). אם אין הזזה בכיוון מסוים, המספר הוא [[0]].',
      steps: [
        kind === 'point' ? `הנקודה זזה מ-[[${pt(x0, y0)}]] ל-[[${pt(x0 + h, y0 + k)}]]: שיעור ה-[[x]]: [[${plusMinus(x0, h)}]], שיעור ה-[[y]]: [[${plusMinus(y0, k)}]]. כלומר הפרבולה זזה ${moves}.`
          : 'בצורה [[y = a(x - p)^2 + k]] המספר [[p]] הוא ההזזה ימינה או שמאלה, והמספר [[k]] הוא ההזזה למעלה או למטה.',
        h === 0 ? 'אין הזזה אופקית, לכן [[p = 0]].' : `הזזה של ${units(Math.abs(h))} ${hWord(h)}: [[p = ${num(h)}]]${h < 0 ? `. בתוך הסוגריים מתקבל [[x - (${num(h)}) = x + ${-h}]]` : ''}`,
        k === 0 ? 'אין הזזה אנכית, לכן [[k = 0]].' : `הזזה של ${units(Math.abs(k))} ${vWord(k)}: [[k = ${num(k)}]]`,
        `הפונקציה: [[y = ${result}]]`,
      ],
      data: { base, result, move: { right: h > 0 ? h : 0, left: h < 0 ? -h : 0, up: k > 0 ? k : 0, down: k < 0 ? -k : 0 }, kind, x0, y0 },
    };
  },
  verify(q) {
    const { base, result, move, kind, x0, y0 } = q.data;
    const f = parseVF(result), b = parseVF(base); if (!f || !b) return 'cannot read the function';
    const [p, k] = answers(q);
    if (p !== move.right - move.left || k !== move.up - move.down) return 'boxes do not match the moves';
    // the result is the base moved by (p, k): f(x) = b(x − p) + k, and its vertex is (p, k)
    for (const x of [-6, -1, 0, 2, 7]) if (f(x) !== b(x - p) + k) return 'the final function is not the shifted base';
    const [vx, vy] = vertexOf(f);
    if (vx !== p || vy !== k) return 'vertex of the final function differs';
    if (!q.steps[q.steps.length - 1].includes(`[[y = ${result}]]`)) return 'last step shows another function';
    if (kind !== 'point') {
      for (const [w, n] of [['ימינה', move.right], ['שמאלה', move.left], ['למעלה', move.up], ['למטה', move.down]]) {
        const first = q.text.split('\n')[0];
        if ((n > 0) !== first.includes(w)) return `direction word ${w} is wrong in the text`;
        if (n > 1 && !first.includes(`${n} יחידות ${w}`)) return 'size is missing in the text';
      }
    } else {
      // the named point is on the base, and where it goes is on the result, moved by (p, k)
      if (b(x0) !== y0 || f(x0 + p) !== y0 + k) return 'the named point does not move with the parabola';
      if (!q.text.includes(`[[${pt(x0, y0)}]]`) || !q.text.includes(`[[${pt(x0 + p, y0 + k)}]]`)) return 'the points are missing in the text';
    }
    return true;
  },
};

/* 3. which formula fits the drawn parabola? The gray y = ±x² and the blue one moved from it: the point
   (0, 0) and where it went (orange) are marked, so the move is read off the grid (no "vertex", board #140) */
const matchGraph = {
  id: 'match-graph',
  make(R) {
    let a, h, k;
    do { a = R.sign(); h = R.nz(-4, 4); k = R.nz(-4, 4); } while (a * k > 2);
    const f = (x) => a * (x - h) * (x - h) + k;
    const good = vf(a, h, k), base = vf(a, 0, 0);
    const options = R.shuffle([good, vf(a, -h, k), vf(a, h, -k), vf(a, -h, -k)]);
    return {
      tag: 'התאמת פונקציה לגרף',
      text: `הפרבולה הכחולה התקבלה מהזזה של הפרבולה האפורה [[y = ${base}]]: הנקודה [[(0, 0)]] עברה לנקודה הכתומה.\nאיזו פונקציה מתאימה לפרבולה הכחולה?`,
      fig: {
        type: 'grid', x: [-6, 6], y: [-6, 6],
        curves: [{ pts: lessonCurve((x) => a * x * x, -6, 6), color: 'gray' }, { pts: lessonCurve(f, -6, 6), color: 'blue' }],
        points: [{ x: 0, y: 0, color: 'gray' }, { x: h, y: k, color: 'orange' }],
        alt: 'פרבולה אפורה ופרבולה כחולה שזזה ממנה; הנקודה שאליה עברה (0, 0) מסומנת בכתום',
      },
      choices: { options: options.map((o) => `[[y = ${o}]]`), correct: options.indexOf(good) },
      hint: 'ספרו משבצות: כמה יחידות זזה הנקודה [[(0, 0)]] ימינה או שמאלה, וכמה למעלה או למטה? ימינה [[3]] כותבים [[(x - 3)^2]] ושמאלה [[3]] כותבים [[(x + 3)^2]]; למעלה מוסיפים מספר ולמטה מחסרים.',
      steps: [
        `הנקודה [[(0, 0)]] עברה ל-[[${pt(h, k)}]]: ${andJoin([`${units(Math.abs(h))} ${hWord(h)}`, `${units(Math.abs(k))} ${vWord(k)}`])}.`,
        `${units(Math.abs(h))} ${hWord(h)}: [[p = ${num(h)}]]. ${units(Math.abs(k))} ${vWord(k)}: [[k = ${num(k)}]].`,
        `מציבים בצורה [[y = ${a < 0 ? '-' : ''}(x - p)^2 + k]]${h < 0 ? `. בתוך הסוגריים: [[x - (${num(h)}) = x + ${-h}]]` : ''}`,
        `הפונקציה: [[y = ${good}]]`,
      ],
      data: { options, a },
    };
  },
  verify(q) {
    const blue = q.fig.curves.find((c) => c.color === 'blue'), gray = q.fig.curves.find((c) => c.color === 'gray');
    if (!blue || !gray || blue.pts.length < 40 || gray.pts.length < 40) return 'a curve is missing or too short';
    if (!gray.pts.every(([x, y]) => Math.abs(q.data.a * x * x - y) < 0.01)) return 'the gray curve is not y = ax²';
    if (!q.text.includes(`[[y = ${vf(q.data.a, 0, 0)}]]`)) return 'the text names another gray parabola';
    const fits = q.data.options.map((o) => { const f = parseVF(o); return !!f && blue.pts.every(([x, y]) => Math.abs(f(x) - y) < 0.01); });
    if (fits.filter(Boolean).length !== 1) return `${fits.filter(Boolean).length} options fit the curve`;
    if (!fits[q.choices.correct]) return 'wrong option marked';
    if (q.choices.options[q.choices.correct] !== `[[y = ${q.data.options[q.choices.correct]}]]`) return 'option text differs';
    const g = parseVF(q.data.options[q.choices.correct]);
    if (aOf(g) !== q.data.a) return 'the blue parabola is not a pure shift of the gray one';
    const [vx, vy] = vertexOf(g); const [p0, p1] = q.fig.points;
    // the gray (0, 0) and its moved place (h, k) on the blue curve
    if (p0.x !== 0 || p0.y !== 0 || g(p1.x) !== p1.y) return 'the marked points are wrong';
    return p1.x === vx && p1.y === vy && Math.abs(vx) <= 5 && Math.abs(vy) <= 5 ? true : 'the orange point is not where (0, 0) went';
  },
};

/* 4. reflection in the x-axis */
const reflection = {
  id: 'reflection',
  make(R) {
    const a = R.pick([1, 1, 2, 3, -1, -2]), h = R.nz(-6, 6), k = R.nz(-8, 8);
    const shown = vf(a, h, k), good = vf(-a, h, -k);
    const options = R.shuffle([good, vf(-a, h, k), vf(a, -h, k), vf(-a, -h, -k)]);
    return {
      tag: 'שיקוף ביחס לציר x',
      text: `משקפים את הפרבולה [[y = ${shown}]] ביחס לציר ה-[[x]].\nמהי הפונקציה של הפרבולה החדשה?`,
      choices: { options: options.map((o) => `[[y = ${o}]]`), correct: options.indexOf(good) },
      hint: 'בשיקוף ביחס לציר ה-[[x]] כל נקודה [[(x, y)]] עוברת לנקודה [[(x, -y)]]. לכן כל הביטוי של הפונקציה מוכפל ב-[[-1]], גם המספר החופשי.',
      steps: [
        'בשיקוף ביחס לציר ה-[[x]] כל נקודה [[(x, y)]] עוברת ל-[[(x, -y)]], כלומר כל הפונקציה מוכפלת ב-[[-1]].',
        `[[y = -(${shown}) = ${good}]]`,
        `לדוגמה, הנקודה [[${pt(h + 1, a + k)}]] שעל הפרבולה עוברת ל-[[${pt(h + 1, 0 - (a + k))}]], והפרבולה מתהפכת: ${a > 0 ? 'מישרה להפוכה' : 'מהפוכה לישרה'}.`,
        `הפונקציה החדשה: [[y = ${good}]]`,
      ],
      data: { shown, options },
    };
  },
  verify(q) {
    const f = parseVF(q.data.shown); if (!f) return 'cannot read the function';
    if (!q.text.includes(`[[y = ${q.data.shown}]]`)) return 'the text shows another function';
    const mirror = q.data.options.map((o) => { const g = parseVF(o); return !!g && [-7, -2, 0, 1, 4, 9].every((x) => g(x) === -f(x)); });
    // the example point: on the parabola, and its mirror image
    const m = /הנקודה \[\[\((-?\d+), (-?\d+)\)\]\] שעל הפרבולה עוברת ל-\[\[\((-?\d+), (-?\d+)\)\]\]/.exec(q.steps.join(' '));
    if (!m || f(+m[1]) !== +m[2] || +m[3] !== +m[1] || +m[4] !== -m[2]) return 'the example point is wrong';
    if (mirror.filter(Boolean).length !== 1) return `${mirror.filter(Boolean).length} options are the mirror image`;
    return mirror[q.choices.correct] && q.choices.options[q.choices.correct] === `[[y = ${q.data.options[q.choices.correct]}]]` ? true : 'wrong option marked';
  },
};


/* ═════════ board #139 (Sulaiman, 2026-12-05): three sub-chapters ═════════
   "Start with the vertical shift: explanation, example and exercises (where does a point move, and a
   question where they click the parabola and drag it to the right place). Then the
   horizontal shift with similar practice. Only at the end the combined shift."
   Each sub-chapter: 1 explanation → 2 worked example → 3 practice (./SubFlow.jsx draws it). */

/** the parabola's points inside a box, for the lesson drawings */
const lessonCurve = (f, y0, y1, x0 = -6, x1 = 6) => {
  const pts = [];
  for (let i = 0; i <= (x1 - x0) * 20; i++) { const x = x0 + i / 20, y = f(x); if (y >= y0 && y <= y1) pts.push([Math.round(x * 100) / 100, Math.round(y * 1000) / 1000]); }
  return pts;
};
const coef = (a) => (a === 1 ? '' : a === -1 ? '-' : num(a));
const plusMinus = (from, d) => `${num(from)} ${signed(d)} = ${num(from + d)}`;
/** "a(x1 − h)² + k = y" with the numbers put in, for the check line of a moved point */
function subst(a, h, k, x) {
  const sq = h !== 0 ? `${coef(a)}(${num(x)} ${signed(-h)})^2` : a === 1 && x >= 0 ? `${num(x)}^2` : `${coef(a)}(${num(x)})^2`;
  return `${sq}${k === 0 ? '' : ` ${signed(k)}`} = ${num(a * (x - h) * (x - h) + k)}`;
}
const GRID = { x: [-6, 6], y: [-6, 6] };
/** a start or target vertex height that keeps the parabola's arms on the grid */
const kRange = (a) => (a > 0 ? [-5, 3] : [-3, 5]);
const otherWord = { 'ימינה': 'שמאלה', 'שמאלה': 'ימינה', 'למעלה': 'למטה', 'למטה': 'למעלה' };
/** the text says the move (size and direction) and never the opposite direction */
function saysMove(text, n, word) { return text.includes(`${units(Math.abs(n))} ${word}`) && !text.includes(otherWord[word]); }
/** the a of a parabola given as a function (second difference / 2) */
const aOf = (f) => (f(1) - 2 * f(0) + f(-1)) / 2;

/* ── vertical: where does a point go ── */
const vPoint = {
  id: 'v-point',
  make(R) {
    const a = R.pick([1, 1, 1, -1, 2]);
    const kind = R.pick(['words', 'words', 'formula']);
    const k0 = R.bool(0.55) ? 0 : R.nz(-5, 5);
    const d = R.nz(-6, 6), k1 = k0 + d;
    const base = vf(a, 0, k0), result = vf(a, 0, k1), move = `${units(Math.abs(d))} ${vWord(d)}`;
    const x0 = a === 2 ? R.int(-2, 2) : R.nz(-3, 3), y0 = a * x0 * x0 + k0, y1 = y0 + d;
    const steps = [];
    if (kind === 'formula') steps.push(`המספר החופשי משתנה מ-[[${num(k0)}]] ל-[[${num(k1)}]]: הפרבולה זזה ${move}.`);
    steps.push(`בהזזה אנכית שיעור ה-[[x]] לא משתנה: [[x = ${num(x0)}]].`);
    steps.push(`שיעור ה-[[y]] ${d > 0 ? 'גדל' : 'קטן'} ב-[[${Math.abs(d)}]]: [[${plusMinus(y0, d)}]].`);
    steps.push(`הנקודה החדשה: [[${pt(x0, y1)}]]. בדיקה: [[${subst(a, 0, k1, x0)}]]`);
    return {
      tag: 'לאן זזה הנקודה',
      text: kind === 'words'
        ? `הנקודה [[${pt(x0, y0)}]] נמצאת על הפרבולה [[y = ${base}]].\nמזיזים את הפרבולה ${move}. לאן עוברת הנקודה?`
        : `הנקודה [[${pt(x0, y0)}]] נמצאת על הפרבולה [[y = ${base}]].\nמזיזים את הפרבולה כך שמתקבלת הפרבולה [[y = ${result}]]. לאן עוברת הנקודה?`,
      rows: [{ label: 'הנקודה החדשה:', parts: ['(', { ans: x0 }, ',', { ans: y1 }, ')'] }],
      hint: 'בהזזה אנכית כל נקודה זזה ישר למעלה או ישר למטה: שיעור ה-[[x]] נשאר, ולשיעור ה-[[y]] מוסיפים (למעלה) או ממנו מחסרים (למטה) את גודל ההזזה.',
      steps,
      data: { kind, base, result, d, x0, y0 },
    };
  },
  verify(q) {
    const { kind, base, result, d, x0, y0 } = q.data;
    const f = parseVF(base), g = parseVF(result); if (!f || !g) return 'cannot read the function';
    for (const t of [-3, 0, 1, 4]) if (g(t) !== f(t) + d) return 'the result is not the base moved up / down by d';
    if (!q.text.includes(`[[y = ${base}]]`)) return 'the base is missing in the text';
    if (kind === 'formula' ? !q.text.includes(`[[y = ${result}]]`) : !saysMove(q.text, d, vWord(d))) return 'the move is wrong in the text';
    const [bx, by] = answers(q);
    if (f(x0) !== y0 || !q.text.includes(`[[${pt(x0, y0)}]]`)) return 'the point is not on the base';
    return bx === x0 && by === g(x0) ? true : 'the new point is wrong';
  },
};

/* ── drag questions: one maker for the three sub-chapters ──
   Board #140 (Sulaiman): most parabolas start with their turning point OFF the y-axis, e.g. y = (x − 2)² + 1,
   in all three sub-chapters. The orange point the student grabs is "the orange point" in the text (never
   "vertex": that word comes only in chapters 4–5). */
function dragMake(R, axis) {
  const a = R.pick([1, 1, -1, -1, 2]);
  const [lo, hi] = kRange(a);
  const kind = R.pick(['words', 'words', 'formula']);
  const offY = R.bool(0.75);
  let h0 = 0, k0 = 0, h1 = 0, k1 = 0;
  if (axis === 'y') {
    h0 = offY ? R.nz(-4, 4) : 0;
    k0 = R.bool(0.5) ? 0 : R.int(lo, hi);
    h1 = h0;
    do { k1 = R.int(lo, hi); } while (k1 === k0);
  } else if (axis === 'x') {
    h0 = offY ? R.nz(-4, 4) : 0;
    k0 = R.bool(0.5) ? 0 : R.int(Math.max(lo, -2), Math.min(hi, 2));
    k1 = k0;
    do { h1 = R.int(-5, 5); } while (h1 === h0);
  } else {
    h0 = offY ? R.nz(-3, 3) : 0;
    k0 = R.bool(0.6) ? R.int(Math.max(lo, -2), Math.min(hi, 2)) : 0;
    do { h1 = R.int(-5, 5); } while (h1 === h0);
    do { k1 = R.int(lo, hi); } while (k1 === k0);
  }
  const base = vf(a, h0, k0), result = vf(a, h1, k1);
  const dx = h1 - h0, dy = k1 - k0;
  const hMove = dx ? `${units(Math.abs(dx))} ${hWord(dx)}` : '', vMove = dy ? `${units(Math.abs(dy))} ${vWord(dy)}` : '';
  const move = andJoin([hMove, vMove]);
  const steps = [];
  if (kind === 'formula') {
    if (dx) steps.push(`ימינה או שמאלה: בנוסחה הכחולה ${zeroAt(h0)}, ובנוסחה החדשה ${zeroAt(h1)}. מ-[[${num(h0)}]] ל-[[${num(h1)}]] זה ${hMove}.`);
    else if (h0 !== 0) steps.push('מה שבתוך הסוגריים לא משתנה, לכן אין הזזה ימינה או שמאלה.');
    if (dy) steps.push(`למעלה או למטה: המספר החופשי משתנה מ-[[${num(k0)}]] ל-[[${num(k1)}]]: ${vMove}.`);
    else if (k0 !== 0) steps.push('המספר החופשי לא משתנה, לכן אין הזזה למעלה או למטה.');
    steps.push(`לכן גוררים את הפרבולה ${move}: הנקודה הכתומה עוברת מ-[[${pt(h0, k0)}]] ל-[[${pt(h1, k1)}]].`);
  } else {
    steps.push(`כל הפרבולה זזה ${move}, וגם הנקודה הכתומה [[${pt(h0, k0)}]] שעליה.`);
    if (dx) steps.push(`${hMove}: [[x = ${plusMinus(h0, dx)}]].`);
    if (dy) steps.push(`${vMove}: [[y = ${plusMinus(k0, dy)}]].`);
    steps.push(`הנקודה הכתומה עוברת ל-[[${pt(h1, k1)}]]. הפונקציה החדשה: [[y = ${result}]].`);
  }
  const hint = kind === 'formula'
    ? (axis === 'y' ? 'השוו את המספרים החופשיים של שתי הפונקציות: ההפרש הוא גודל ההזזה, והסימן שלו אומר למעלה או למטה.'
      : axis === 'x' ? 'בדקו בכל נוסחה מתי מה שבתוך הסוגריים מתאפס: ההפרש הוא גודל ההזזה. שימו לב: [[(x - 3)^2]] מזיז ימינה, [[(x + 3)^2]] מזיז שמאלה.'
        : 'השוו את הנוסחאות: מה שבתוך הסוגריים קובע כמה ימינה או שמאלה (הכיוון הפוך לסימן), והמספר החופשי קובע כמה למעלה או למטה.')
    : 'ספרו משבצות מהנקודה הכתומה: כל משבצת היא יחידה אחת.';
  return {
    tag: 'גוררים את הפרבולה',
    text: kind === 'formula'
      ? `הפרבולה הכחולה היא [[y = ${base}]].\nגררו אותה כך שתהיה הגרף של [[y = ${result}]].`
      : `הפרבולה הכחולה היא [[y = ${base}]].\nגררו אותה ${move}.`,
    drag: { a, from: [h0, k0], to: [h1, k1], axis, ...GRID, formula: kind === 'formula' },
    hint,
    steps,
    data: { kind, base, result },
  };
}
function dragVerify(q, axis) {
  const { kind, base, result } = q.data, dr = q.drag;
  const f = parseVF(base), g = parseVF(result); if (!f || !g) return 'cannot read the function';
  if (dr.axis !== axis) return 'wrong axis';
  if (aOf(f) !== dr.a || aOf(g) !== dr.a) return 'the drawn shape is not the function';
  const [fx, fy] = vertexOf(f), [gx, gy] = vertexOf(g);
  if (fx !== dr.from[0] || fy !== dr.from[1]) return 'the start is not the base vertex';
  if (gx !== dr.to[0] || gy !== dr.to[1]) return 'the target is not the result vertex';
  for (const t of [-4, -1, 0, 2, 5]) if (g(t) !== f(t - (gx - fx)) + (gy - fy)) return 'the result is not a pure shift';
  if (axis === 'y' && gx !== fx) return 'a vertical task moves sideways';
  if (axis === 'x' && gy !== fy) return 'a horizontal task moves up / down';
  if (axis === 'both' && (gx === fx || gy === fy)) return 'a combined task needs both moves';
  if (!q.text.includes(`[[y = ${base}]]`)) return 'the base is missing in the text';
  // the solution names where the orange point goes
  if (!q.steps[q.steps.length - 1].includes(`[[${pt(gx, gy)}]]`)) return 'the solution does not say where the orange point goes';
  if (kind === 'formula') return q.text.includes(`[[y = ${result}]]`) ? true : 'the target is missing in the text';
  if (gx !== fx && !saysMove(q.text, gx - fx, hWord(gx - fx))) return 'horizontal words are wrong';
  if (gy !== fy && !saysMove(q.text, gy - fy, vWord(gy - fy))) return 'vertical words are wrong';
  return true;
}
const vDrag = { id: 'v-drag', make: (R) => dragMake(R, 'y'), verify: (q) => dragVerify(q, 'y') };
const hDrag = { id: 'h-drag', make: (R) => dragMake(R, 'x'), verify: (q) => dragVerify(q, 'x') };
const cDrag = { id: 'c-drag', make: (R) => dragMake(R, 'both'), verify: (q) => dragVerify(q, 'both') };

/* ── horizontal: where does a point go ── */
const hPoint = {
  id: 'h-point',
  make(R) {
    const a = R.pick([1, 1, 1, -1, 2]);
    const kind = R.pick(['words', 'words', 'formula']);
    const h0 = R.bool(0.55) ? 0 : R.nz(-4, 4);
    let d; do { d = R.nz(-6, 6); } while (Math.abs(h0 + d) > 8);
    const h1 = h0 + d;
    const base = vf(a, h0, 0), result = vf(a, h1, 0), move = `${units(Math.abs(d))} ${hWord(d)}`;
    const t = R.nz(-2, 2), x0 = h0 + t, y0 = a * t * t, x1 = x0 + d;
    const steps = [];
    if (kind === 'formula') {
      steps.push(`ב-[[y = ${base}]] ${zeroAt(h0)}, וב-[[y = ${result}]] ${zeroAt(h1)}.`);
      steps.push(`מ-[[${num(h0)}]] ל-[[${num(h1)}]]: הפרבולה זזה ${move}.`);
    }
    steps.push(`בהזזה אופקית שיעור ה-[[y]] לא משתנה: [[y = ${num(y0)}]].`);
    steps.push(`${d > 0 ? 'ימינה מוסיפים' : 'שמאלה מחסרים'}: [[${plusMinus(x0, d)}]].`);
    steps.push(`הנקודה החדשה: [[${pt(x1, y0)}]]. בדיקה: [[${subst(a, h1, 0, x1)}]]`);
    return {
      tag: 'לאן זזה הנקודה',
      text: kind === 'words'
        ? `הנקודה [[${pt(x0, y0)}]] נמצאת על הפרבולה [[y = ${base}]].\nמזיזים את הפרבולה ${move}. לאן עוברת הנקודה?`
        : `הנקודה [[${pt(x0, y0)}]] נמצאת על הפרבולה [[y = ${base}]].\nמזיזים את הפרבולה כך שמתקבלת הפרבולה [[y = ${result}]]. לאן עוברת הנקודה?`,
      rows: [{ label: 'הנקודה החדשה:', parts: ['(', { ans: x1 }, ',', { ans: y0 }, ')'] }],
      hint: kind === 'formula'
        ? 'בדקו בכל אחת מהנוסחאות מתי מה שבתוך הסוגריים מתאפס. ההפרש הוא גודל ההזזה, וכל נקודה של הפרבולה זזה בדיוק כך.'
        : 'בהזזה אופקית כל נקודה זזה ישר ימינה או ישר שמאלה: שיעור ה-[[y]] נשאר, ולשיעור ה-[[x]] מוסיפים (ימינה) או ממנו מחסרים (שמאלה).',
      steps,
      data: { kind, base, result, d, x0, y0 },
    };
  },
  verify(q) {
    const { kind, base, result, d, x0, y0 } = q.data;
    const f = parseVF(base), g = parseVF(result); if (!f || !g) return 'cannot read the function';
    // moving right by d: g(x) = f(x − d)
    for (const t of [-3, 0, 1, 4]) if (g(t) !== f(t - d)) return 'the result is not the base moved sideways by d';
    if (!q.text.includes(`[[y = ${base}]]`)) return 'the base is missing in the text';
    if (kind === 'formula' ? !q.text.includes(`[[y = ${result}]]`) : !saysMove(q.text, d, hWord(d))) return 'the move is wrong in the text';
    const [bx, by] = answers(q);
    if (kind === 'formula' && !q.steps.join(' ').includes(`מ-[[${num(vertexOf(f)[0])}]] ל-[[${num(vertexOf(g)[0])}]]`)) return 'the zero places are wrong in the steps';
    if (f(x0) !== y0 || !q.text.includes(`[[${pt(x0, y0)}]]`)) return 'the point is not on the base';
    return by === y0 && g(bx) === y0 && bx === x0 + d ? true : 'the new point is wrong';
  },
};

/* ── combined: a point moved both ways ── */
const cPoint = {
  id: 'c-point',
  make(R) {
    const a = R.pick([1, 1, -1, 2]);
    const kind = R.pick(['words', 'words', 'formula']);
    const [h0, k0] = R.bool(0.6) ? [0, 0] : [R.int(-3, 3), R.int(-4, 4)];
    const dx = R.nz(-5, 5), dy = R.nz(-5, 5);
    const h1 = h0 + dx, k1 = k0 + dy;
    const base = vf(a, h0, k0), result = vf(a, h1, k1);
    const move = andJoin([`${units(Math.abs(dx))} ${hWord(dx)}`, `${units(Math.abs(dy))} ${vWord(dy)}`]);
    const t = R.nz(-2, 2), x0 = h0 + t, y0 = a * t * t + k0, x1 = x0 + dx, y1 = y0 + dy;
    const steps = [];
    if (kind === 'formula') {
      steps.push(`ימינה או שמאלה: ב-[[y = ${base}]] ${zeroAt(h0)}, וב-[[y = ${result}]] ${zeroAt(h1)}: מ-[[${num(h0)}]] ל-[[${num(h1)}]] זה ${units(Math.abs(dx))} ${hWord(dx)}.`);
      steps.push(`למעלה או למטה: המספר החופשי משתנה מ-[[${num(k0)}]] ל-[[${num(k1)}]]: ${units(Math.abs(dy))} ${vWord(dy)}.`);
    }
    steps.push(`${units(Math.abs(dx))} ${hWord(dx)}: [[x = ${plusMinus(x0, dx)}]].`);
    steps.push(`${units(Math.abs(dy))} ${vWord(dy)}: [[y = ${plusMinus(y0, dy)}]].`);
    steps.push(`הנקודה החדשה: [[${pt(x1, y1)}]]. בדיקה: [[${subst(a, h1, k1, x1)}]]`);
    return {
      tag: 'לאן זזה הנקודה',
      text: kind === 'words'
        ? `הנקודה [[${pt(x0, y0)}]] נמצאת על הפרבולה [[y = ${base}]].\nמזיזים את הפרבולה ${move}. לאן עוברת הנקודה?`
        : `הנקודה [[${pt(x0, y0)}]] נמצאת על הפרבולה [[y = ${base}]].\nמזיזים את הפרבולה כך שמתקבלת הפרבולה [[y = ${result}]]. לאן עוברת הנקודה?`,
      rows: [{ label: 'הנקודה החדשה:', parts: ['(', { ans: x1 }, ',', { ans: y1 }, ')'] }],
      hint: 'כל נקודה של הפרבולה זזה אותו מרחק ובאותו כיוון: ימינה מוסיפים לשיעור ה-[[x]] ושמאלה מחסרים ממנו; למעלה מוסיפים לשיעור ה-[[y]] ולמטה מחסרים ממנו.',
      steps,
      data: { kind, base, result, dx, dy, x0, y0 },
    };
  },
  verify(q) {
    const { kind, base, result, dx, dy, x0, y0 } = q.data;
    const f = parseVF(base), g = parseVF(result); if (!f || !g) return 'cannot read the function';
    for (const t of [-3, 0, 1, 4]) if (g(t) !== f(t - dx) + dy) return 'the result is not the base moved by (dx, dy)';
    const [fx, fy] = vertexOf(f), [gx, gy] = vertexOf(g);
    if (gx - fx !== dx || gy - fy !== dy) return 'the vertices do not move by (dx, dy)';
    if (!q.text.includes(`[[y = ${base}]]`)) return 'the base is missing in the text';
    if (kind === 'formula' ? !q.text.includes(`[[y = ${result}]]`) : !(saysMove(q.text, dx, hWord(dx)) && saysMove(q.text, dy, vWord(dy)))) return 'the move is wrong in the text';
    if (f(x0) !== y0 || !q.text.includes(`[[${pt(x0, y0)}]]`)) return 'the point is not on the base';
    const [bx, by] = answers(q);
    return bx === x0 + dx && by === y0 + dy && g(bx) === by ? true : 'the new point is wrong';
  },
};

/* ── the three sub-chapters ── */
const gray = (f, y0, y1, x0, x1) => ({ pts: lessonCurve(f, y0, y1, x0, x1), color: 'gray' });
const SUB = { grade: 'ט׳', place: 'הנושא "פרבולה" ← "2. הזזות של פרבולה"' };

export const vertical = {
  ...SUB,
  id: 'shift-vertical',
  name: 'הזזה אנכית',
  about: 'מזיזים את הפרבולה למעלה ולמטה: מוסיפים או מחסרים מספר',
  lesson: [
    { t: 'הזזה אנכית: למעלה ולמטה', items: [
      'כשמוסיפים מספר לפונקציה [[y = x^2]], כל הגרף עולה. כשמחסרים מספר, כל הגרף יורד.',
      { f: 'y = ax^2 + k' },
      'כל נקודה של הגרף זזה אותו מרחק, ישר למעלה או ישר למטה: שיעור ה-[[x]] שלה לא משתנה, ורק שיעור ה-[[y]] גדל או קטן ב-[[k]]. למשל הנקודה [[(0, 0)]] עוברת ל-[[(0, k)]].',
      { list: ['[[y = x^2 + 3]]: הזזה של [[3]] יחידות למעלה. הנקודה [[(0, 0)]] עוברת ל-[[(0, 3)]].', '[[y = x^2 - 2]]: הזזה של [[2]] יחידות למטה. הנקודה [[(0, 0)]] עוברת ל-[[(0, -2)]].'] },
      { fig: { type: 'grid', x: [-4, 4], y: [-3, 7], curves: [gray((x) => x * x, -3, 7, -4, 4), { pts: lessonCurve((x) => x * x + 3, -3, 7, -4, 4), color: 'blue' }, { pts: lessonCurve((x) => x * x - 2, -3, 7, -4, 4), color: 'orange' }], points: [{ x: 0, y: 3, color: 'blue' }, { x: 0, y: -2, color: 'orange' }, { x: 0, y: 0, color: 'gray' }], caption: 'אפור: [[y = x^2]], כחול: [[y = x^2 + 3]], כתום: [[y = x^2 - 2]]', alt: 'שלוש פרבולות זו מעל זו' } },
      { ex: 'הנקודה [[(2, 4)]] נמצאת על הפרבולה [[y = x^2]]. מזיזים את הפרבולה [[3]] יחידות למטה. לאן עוברת הנקודה, ומהי הפונקציה החדשה?', fig2: { type: 'grid', x: [-4, 4], y: [-4, 6], curves: [gray((x) => x * x, -4, 6, -4, 4), { pts: lessonCurve((x) => x * x - 3, -4, 6, -4, 4), color: 'blue' }], lines: [{ from: [2, 4], to: [2, 1], color: 'orange', dashed: true }], points: [{ x: 2, y: 4, color: 'gray', label: '(2, 4)', dx: -8 }, { x: 2, y: 1, color: 'blue', label: '(2, 1)', dx: 8 }], alt: 'הפרבולה והנקודה יורדות 3 יחידות' }, sol: [
        'בהזזה אנכית שיעור ה-[[x]] לא משתנה: נשאר [[2]].',
        'למטה מחסרים: שיעור ה-[[y]] קטן ב-[[3]]: [[4 - 3 = 1]].',
        'הנקודה החדשה: [[(2, 1)]]. הפונקציה החדשה: [[y = x^2 - 3]] (בדיקה: [[2^2 - 3 = 1]]).',
      ] },
      { ex: 'הנקודה [[(1, 3)]] נמצאת על הפרבולה [[y = x^2 + 2]]. הפרבולה זזה ונעשית [[y = x^2 - 3]]. כמה יחידות ולאיזה כיוון היא זזה, ולאן עוברת הנקודה?', sol: [
        'המספר החופשי משתנה מ-[[2]] ל-[[-3]]: יורדים [[5]] יחידות ([[2 - 5 = -3]]). הזזה של [[5]] יחידות למטה.',
        'שיעור ה-[[x]] לא משתנה: נשאר [[1]]. שיעור ה-[[y]] קטן ב-[[5]]: [[3 - 5 = -2]].',
        'הנקודה החדשה: [[(1, -2)]] (בדיקה: [[1^2 - 3 = -2]]).',
      ] },
    ] },
  ],
  gens: [vPoint, vDrag],
  parts: [
    { id: 'v-move', name: 'לאן זזה הנקודה', gens: ['v-point'] },
    { id: 'v-drag', name: 'גוררים את הפרבולה', gens: ['v-drag'] },
  ],
};

export const horizontal = {
  ...SUB,
  id: 'shift-horizontal',
  name: 'הזזה אופקית',
  about: 'מזיזים את הפרבולה ימינה ושמאלה: מחליפים את x ב-(x − p)',
  lesson: [
    { t: 'הזזה אופקית: ימינה ושמאלה', items: [
      'כשמחליפים את [[x]] ב-[[x - p]], הגרף זז לצדדים.',
      { f: 'y = a(x - p)^2' },
      'ב-[[y = x^2]] הנקודה [[(0, 0)]] היא המקום שבו מה שבתוך הריבוע מתאפס. ב-[[y = (x - 3)^2]] מה שבתוך הסוגריים מתאפס כאשר [[x = 3]], לכן הנקודה [[(0, 0)]] עוברת ל-[[(3, 0)]]: הפרבולה זזה [[3]] יחידות ימינה. כל נקודה זזה אותו מרחק: שיעור ה-[[y]] שלה לא משתנה.',
      { list: ['[[y = (x - 3)^2]]: הזזה של [[3]] יחידות ימינה. הנקודה [[(0, 0)]] עוברת ל-[[(3, 0)]].', '[[y = (x + 3)^2]]: הזזה של [[3]] יחידות שמאלה. הנקודה [[(0, 0)]] עוברת ל-[[(-3, 0)]].'] },
      { fig: { type: 'grid', x: [-6, 6], y: [-1, 6], curves: [gray((x) => x * x, -1, 6), { pts: lessonCurve((x) => (x - 3) * (x - 3), -1, 6), color: 'blue' }, { pts: lessonCurve((x) => (x + 3) * (x + 3), -1, 6), color: 'orange' }], caption: 'אפור: [[y = x^2]], כחול: [[y = (x - 3)^2]], כתום: [[y = (x + 3)^2]]' } },
      { note: 'טעות נפוצה: לחשוב ש-[[(x + 3)^2]] מזיז ימינה כי יש פלוס. הכיוון הפוך לסימן! בודקים מתי הסוגריים מתאפסים: [[x + 3 = 0]] כאשר [[x = -3]], כלומר שמאלה.' },
      { ex: 'הנקודה [[(1, 1)]] נמצאת על הפרבולה [[y = x^2]]. מזיזים את הפרבולה [[4]] יחידות שמאלה. לאן עוברת הנקודה, ומהי הפונקציה החדשה?', fig2: { type: 'grid', x: [-6, 3], y: [-1, 6], curves: [gray((x) => x * x, -1, 6, -6, 3), { pts: lessonCurve((x) => (x + 4) * (x + 4), -1, 6, -6, 3), color: 'blue' }], lines: [{ from: [1, 1], to: [-3, 1], color: 'orange', dashed: true }], points: [{ x: 1, y: 1, color: 'gray', label: '(1, 1)', dx: 8, dy: 14 }, { x: -3, y: 1, color: 'blue', label: '(-3, 1)', dx: 8, dy: 14 }], alt: 'הפרבולה והנקודה זזות 4 יחידות שמאלה' }, sol: [
        'בהזזה אופקית שיעור ה-[[y]] לא משתנה: נשאר [[1]].',
        'שמאלה מחסרים: שיעור ה-[[x]] קטן ב-[[4]]: [[1 - 4 = -3]].',
        'הנקודה החדשה: [[(-3, 1)]]. הנקודה [[(0, 0)]] עברה ל-[[(-4, 0)]], לכן הפונקציה החדשה היא [[y = (x + 4)^2]] (בדיקה: [[(-3 + 4)^2 = 1]]).',
      ] },
      { ex: 'איך זזה הפרבולה [[y = x^2]] כדי להגיע אל [[y = (x - 5)^2]]? לאן עוברת הנקודה [[(0, 0)]]?', sol: [
        'הסוגריים מתאפסים כאשר [[x - 5 = 0]], כלומר [[x = 5]].',
        'הנקודה [[(0, 0)]] עוברת ל-[[(5, 0)]] (בדיקה: [[(5 - 5)^2 = 0]]). הפרבולה זזה [[5]] יחידות ימינה, אף שבסוגריים כתוב מינוס.',
      ] },
    ] },
  ],
  gens: [hPoint, hDrag],
  parts: [
    { id: 'h-move', name: 'לאן זזה הנקודה', gens: ['h-point'] },
    { id: 'h-drag', name: 'גוררים את הפרבולה', gens: ['h-drag'] },
  ],
};

export const combined = {
  ...SUB,
  id: 'shift-combined',
  name: 'הזזה משולבת',
  about: 'שתי ההזזות יחד: y = a(x − p)² + k זז לפי p ימינה או שמאלה, ולפי k למעלה או למטה',
  lesson: [
    { t: 'שילוב של שתי ההזזות', items: [
      { f: 'y = a(x - p)^2 + k' },
      'זו הפרבולה [[y = ax^2]] אחרי הזזה אופקית של [[p]] והזזה אנכית של [[k]]. הנקודה [[(0, 0)]] של [[y = ax^2]] עוברת ל-[[(p, k)]].',
      'כל נקודה של הפרבולה זזה אותו מרחק ובאותו כיוון: ימינה או שמאלה לפי [[p]], ולמעלה או למטה לפי [[k]].',
      { ex: 'איזו הזזה של [[y = x^2]] נותנת את [[y = (x + 4)^2 - 1]]? לאן עוברת הנקודה [[(0, 0)]]?', fig2: { type: 'grid', x: [-7, 3], y: [-2, 5], curves: [gray((x) => x * x, -2, 5, -7, 3), { pts: lessonCurve((x) => (x + 4) * (x + 4) - 1, -2, 5, -7, 3), color: 'blue' }], lines: [{ from: [0, 0], to: [-4, -1], color: 'orange', dashed: true }], points: [{ x: 0, y: 0, color: 'gray' }, { x: -4, y: -1, color: 'blue', label: '(-4, -1)', dx: 8, dy: 16 }], alt: 'הפרבולה זזה 4 שמאלה ו-1 למטה' }, sol: [
        'בתוך הסוגריים כתוב [[x + 4]], כלומר [[x - (-4)]]: הזזה של [[4]] יחידות שמאלה.',
        'המספר החופשי הוא [[-1]]: הזזה של יחידה אחת למטה.',
        'הנקודה [[(0, 0)]] עוברת ל-[[(-4, -1)]] (בדיקה: [[(-4 + 4)^2 - 1 = -1]]).',
      ] },
      { ex: 'מזיזים את [[y = 2x^2]] [[5]] יחידות ימינה ו-[[3]] יחידות למעלה. מהי הפונקציה?', sol: [
        'ימינה [[5]]: [[p = 5]]. למעלה [[3]]: [[k = 3]].',
        'הפונקציה: [[y = 2(x - 5)^2 + 3]]',
      ] },
    ] },
    { t: 'שיקוף ביחס לציר x', items: [
      'בשיקוף ביחס לציר ה-[[x]] הגרף מתהפך כמו במראה: כל נקודה [[(x, y)]] עוברת ל-[[(x, -y)]]. בנוסחה כופלים את כל הפונקציה ב-[[-1]].',
      { note: 'המינוס חל על כל הפונקציה, גם על המספר החופשי. ההזזה האופקית (מה שבתוך הסוגריים) לא משתנה.' },
      { ex: 'משקפים את [[y = (x - 2)^2 + 3]] ביחס לציר ה-[[x]]. מהי הפונקציה החדשה?', sol: [
        '[[y = -((x - 2)^2 + 3) = -(x - 2)^2 - 3]]',
        'למשל הנקודה [[(2, 3)]] שעל הפרבולה עוברת ל-[[(2, -3)]], והפרבולה הישרה (המחייכת) הופכת להפוכה (עצובה).',
      ] },
    ] },
  ],
  gens: [cPoint, cDrag, describe, write, matchGraph, reflection],
  parts: [
    { id: 'c-move', name: 'לאן זזה הנקודה', gens: ['c-point'] },
    { id: 'c-drag', name: 'גוררים את הפרבולה', gens: ['c-drag'] },
    { id: 'c-formula', name: 'הזזה ונוסחה', gens: ['describe-shift', 'write-shifted', 'match-graph'] },
    { id: 'c-mirror', name: 'שיקוף', gens: ['reflection'] },
  ],
};

export const SUBS = [vertical, horizontal, combined];

export default {
  id: 'parabola-shifts',
  name: 'הזזות של פרבולה',
  grade: 'ט׳',
  about: 'מזיזים את הפרבולה למעלה, למטה, ימינה ושמאלה, וקוראים את ההזזה ישר מהנוסחה',
  place: 'הנושא "פרבולה" ← פרק חדש אחרי "1. השפעת מקדמים" (ולפני "2. ציר סימטריה")',
  // the whole chapter (for the engine's checks); the page shows it as the three sub-chapters below
  lesson: SUBS.flatMap((s) => s.lesson),
  gens: SUBS.flatMap((s) => s.gens),
  subs: SUBS,
};
