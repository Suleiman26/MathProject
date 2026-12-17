/* "פירמידת כפל" (qtypes pr-3-1-c), tab "תרגול נוסף" of chapter "3. פרמטרי", group "א. כפל פשוט".
   A pyramid of six bricks (bottom b1 b2 b3, middle m1 m2, top t); every brick is the product of the two under it,
   so with exponents p, q, r at the bottom: m1 = p+q, m2 = q+r, t = m1+m2. Three bricks are given, the student finds
   the other three one by one (typed exponent of v^□), upwards (a product) and downwards (what is missing).
   Pure logic, no React. Screen: ./PowSteps.jsx with the pyramid drawing of ./MulPyramid.jsx (Fig).
   Tests: node --test src/topics/powers-roots/mul-pyramid.test.mjs
   Bottom exponents 1–6 (exponent 1 drawn as plain v). Shapes by a bag of five; the same card never twice within 10. */
import { ri, pw, sp, readAll, deckOf, BASE_TEXT, countLine } from './pow-typed.js';
import { bagOf } from './root-typed.js';

export const LETTERS = ['x', 'y', 'a', 'b', 'm', 'n', 't'];
export const BRICKS = ['b1', 'b2', 'b3', 'm1', 'm2', 't'];
/* brick → the two bricks under it */
export const UNDER = { m1: ['b1', 'b2'], m2: ['b2', 'b3'], t: ['m1', 'm2'] };

/* given bricks and the asks in order: up = [the two under it] ; down = [the brick above, the neighbour under it] */
export const SHAPES = {
  UP: { given: ['b1', 'b2', 'b3'], asks: [['m1', 'up', 'b1', 'b2'], ['m2', 'up', 'b2', 'b3'], ['t', 'up', 'm1', 'm2']] },
  MIDDOWN: { given: ['b1', 'm1', 'b3'], asks: [['b2', 'down', 'm1', 'b1'], ['m2', 'up', 'b2', 'b3'], ['t', 'up', 'm1', 'm2']] },
  TOPDOWN: { given: ['t', 'm1', 'b1'], asks: [['m2', 'down', 't', 'm1'], ['b2', 'down', 'm1', 'b1'], ['b3', 'down', 'm2', 'b2']] },
  SIDE: { given: ['b2', 'm1', 'm2'], asks: [['b1', 'down', 'm1', 'b2'], ['b3', 'down', 'm2', 'b2'], ['t', 'up', 'm1', 'm2']] },
  MIX: { given: ['b1', 'b2', 't'], asks: [['m1', 'up', 'b1', 'b2'], ['m2', 'down', 't', 'm1'], ['b3', 'down', 'm2', 'b2']] },
};
export const SHAPE_KEYS = Object.keys(SHAPES);

export function exps(p, q, r) {
  return { b1: p, b2: q, b3: r, m1: p + q, m2: q + r, t: p + 2 * q + r };
}

export const TEXT = {
  ...BASE_TEXT,
  title: 'פירמידת כפל',
  intro: 'כל לבנה היא המכפלה של שתי הלבנים שמתחתיה. מצאו את הלבנים החסרות, אחת אחרי השנייה.',
  up: 'כלפי מעלה: מכפלה',
  down: 'כלפי מטה: לבנה חסרה',
  askUp: 'הלבנה המסומנת היא המכפלה של שתי הלבנים שמתחתיה.',
  askDown: 'בלבנה המסומנת חסרה חזקה: היא כפול השכנה שלה נותנת את הלבנה שמעליהן.',
  lesson: 'כל לבנה היא המכפלה של שתי הלבנים שמתחתיה: כלפי מעלה מחברים את המעריכים, וכלפי מטה מחסרים אותם.',
};
export { countLine };
export const NOTE = 'כתבו בתיבה מספר שלם: המעריך.';

/** the step check: up → e = a + b ; down → e = T − s */
export function check(ask, E, v, vals) {
  const r = readAll(vals, 1, NOTE);
  if (!r.nums) return r;
  const [e] = r.nums;
  const [id, kind, x, y] = ask;
  if (kind === 'up') {
    const a = E[x], b = E[y];
    if (e === a + b) return { ok: true };
    if (e === a * b) return { msg: 'בכפל חזקות עם אותו בסיס מחברים את המעריכים, לא כופלים אותם.' };
    if ((a === 1 && e === b) || (b === 1 && e === a)) return { msg: `ל-[[${v}]] בלי מעריך יש מעריך [[1]]: [[${sp(`${v} = ${v}^1`)}]]` };
    return { msg: `המכפלה [[${sp(`${pw(v, a)} · ${pw(v, b)}`)}]] היא חזקה של [[${v}]]: חברו את המעריכים.` };
  }
  const T = E[x], s = E[y], want = T - s;
  if (e === want) return { ok: true };
  if (e === T + s) return { msg: `הלבנה המסומנת כפול [[${pw(v, s)}]] צריכה לתת [[${pw(v, T)}]], ולכן מחסרים את המעריכים.` };
  if (s > 1 && T % s === 0 && e === T / s) return { msg: 'מחסרים את המעריכים, לא מחלקים אותם.' };
  return { msg: `בדקו בכפל: [[${sp(`${pw(v, e)} · ${pw(v, s)} = ${pw(v, e + s)}`)}]], ולא [[${pw(v, T)}]]` };
}

export function solvedLine(ask, E, v) {
  const [id, kind, x, y] = ask;
  if (kind === 'up') return `${pw(v, E[x])} · ${pw(v, E[y])} = ${pw(v, E[id])}`;
  return `${pw(v, E[y])} · ${pw(v, E[id])} = ${pw(v, E[x])}`;
}

const say = (v, e) => (e === 1 ? v : `${v} בחזקת ${e}`);
const NAMES = { b1: 'למטה מימין', b2: 'למטה באמצע', b3: 'למטה משמאל', m1: 'באמצע מימין', m2: 'באמצע משמאל', t: 'בראש' };
export function aria(E, v, given) {
  return `פירמידת כפל. ${BRICKS.map((b) => `${NAMES[b]}: ${given.includes(b) ? say(v, E[b]) : 'חסר'}`).join(', ')}.`;
}

export function items() {
  const out = [];
  for (const shape of SHAPE_KEYS) for (let p = 1; p <= 6; p++) for (let q = 1; q <= 6; q++) for (let r = 1; r <= 6; r++) out.push({ shape, p, q, r });
  return out;
}

export function makeDeck(r = Math.random) {
  const nextShape = bagOf(SHAPE_KEYS, r);
  const pick = deckOf((rr) => {
    const shape = nextShape();
    return { shape, p: ri(rr, 1, 6), q: ri(rr, 1, 6), r: ri(rr, 1, 6) };
  }, r, 10);
  let lastV = null;
  return () => {
    const it = pick();
    let v;
    do v = LETTERS[ri(r, 0, LETTERS.length - 1)]; while (v === lastV);
    lastV = v;
    const E = exps(it.p, it.q, it.r);
    const S = SHAPES[it.shape];
    return {
      key: `py,${it.shape},${it.p},${it.q},${it.r},${v},${r()}`,
      it, v, E, given: S.given, asks: S.asks.map((a) => a[0]),
      qAria: aria(E, v, S.given),
      lesson: TEXT.lesson,
      steps: S.asks.map((ask) => ({
        label: ask[1] === 'up' ? TEXT.up : TEXT.down,
        ask: ask[1] === 'up' ? TEXT.askUp : TEXT.askDown,
        row: [{ t: 'pow', base: v, aria: 'המעריך' }],
        check: (vals) => check(ask, E, v, vals),
        solved: solvedLine(ask, E, v),
      })),
    };
  };
}
