/* "המפגש על הכביש" (qtypes es-5-2-e) in tab "תרגול נוסף" of chapter "5. שאלות מילוליות".
   Two movers set out at the same time toward each other. Step 1: a guess of the meeting time (not a check).
   Then a time slider (half hours) moves them on a drawn road, and step "הזמן המדויק" checks the typed time.
   Pure logic, no React. Tests: node --test src/topics/equation-solver/road.test.mjs
   Component: ./RoadTab.jsx. Brief: design/qtypes-build/_night-build/brief-es-5-2-e.md.

   Settings: road (a car from עיר א׳ and a truck / bus from עיר ב׳, 50…100 km/h by 10, D 100…450),
             bikes (two named cyclists, 10…24 km/h by 2, D 8…60), walk (two named walkers, 3…6 km/h, D 3…20).
   t0 = D / (v1 + v2), a multiple of 0.25 in 0.5…4; about half of the deck is NOT on the slider's half-hour grid,
   so reading the slider gives only "between"; the exact time needs the equation v1·t + v2·t = D.
   Math inside Hebrew is [[…]]; "*" is drawn "·". */
import { hasX } from './words.js';
import { parseEquation, linearOf } from '../new/work.js';
import { makeR, num } from '../new/core.js';

export const TAG = 'המפגש על הכביש';
export const ASK = 'קראו את הסיפור. קודם מנחשים, אחר כך מזיזים את הזמן ורואים איפה הם, ובסוף כותבים את הזמן המדויק';
export const LABELS = { 1: 'שלב 1: מנחשים', 2: 'שלב 2: מזיזים את הזמן', 3: 'שלב 3: הזמן המדויק' };
export const ASK1 = 'בעוד כמה שעות ייפגשו? כתבו ניחוש';
export const ASK2 = 'הזיזו את המחוון: כל צעד הוא חצי שעה';
export const ASK3 = 'אחרי כמה שעות בדיוק ייפגשו? אפשר לכתוב מספר עשרוני, למשל [[1.25]]';
export const ASK_EQ = 'כתבו משוואה: כמה ק״מ הם עוברים יחד ב-[[t]] שעות, וכמה זה צריך להיות?';
export const STEP = 0.5;

const GIRLS = ['נועה', 'מאיה', 'תמר', 'שירה', 'לילא', 'יסמין', 'דנה', 'נור'];
const BOYS = ['עומר', 'איתי', 'רועי', 'אמיר', 'כרים', 'דניאל', 'תומר', 'סאמי'];
const ON_GRID = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
const OFF_GRID = [0.75, 1.25, 1.75, 2.25, 2.75, 3.25];
export const SETTINGS = { road: 0.5, bikes: 0.3, walk: 0.2 };
const close = (u, v) => Math.abs(u - v) < 1e-7 * Math.max(1, Math.abs(u), Math.abs(v));

/** "1.75" → "שעה ו-45 דקות" (plain words, the numbers as math) */
export function hm(t) {
  const h = Math.floor(t + 1e-9), m = Math.round((t - h) * 60);
  const hs = h === 0 ? '' : h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : `[[${h}]] שעות`;
  if (!m) return hs;
  return hs ? `${hs} ו-[[${m}]] דקות` : `[[${m}]] דקות`;
}

function speeds(R, setting) {
  if (setting === 'road') return [R.int(5, 10) * 10, R.int(5, 10) * 10];
  if (setting === 'bikes') return [R.int(5, 12) * 2, R.int(5, 12) * 2];
  return [R.int(3, 6), R.int(3, 6)];
}
const RANGE = { road: [100, 450], bikes: [8, 60], walk: [3, 20] };

/** one exercise */
export function make(R = makeR(), setting = null, offGrid = null) {
  let s = setting;
  if (!s) { let t = R.rand(); s = 'walk'; for (const [k, w] of Object.entries(SETTINGS)) { t -= w; if (t < 0) { s = k; break; } } }
  const off = offGrid ?? R.rand() < 0.5;
  for (let g = 0; g < 5000; g++) {
    const [v1, v2] = speeds(R, s);
    const t0 = R.pick(off ? OFF_GRID : ON_GRID);
    const D = (v1 + v2) * t0;
    if (!Number.isInteger(D) || D < RANGE[s][0] || D > RANGE[s][1]) continue;
    // a trap answer that equals the real one would pass for the wrong reason
    if (close(D / v1, t0) || close(D / v2, t0) || (v1 !== v2 && close(D / Math.abs(v1 - v2), t0))) continue;
    return build({ setting: s, v1, v2, t0, D, ...people(R, s) });
  }
  throw new Error('road: no story');
}

function people(R, s) {
  if (s === 'road') {
    const bus = R.rand() < 0.5;
    return {
      A: { n: 'המכונית', bare: 'מכונית', f: true, icon: 'car' },
      B: bus ? { n: 'האוטובוס', bare: 'אוטובוס', f: false, icon: 'bus' } : { n: 'המשאית', bare: 'משאית', f: true, icon: 'truck' },
      ends: ['עיר א׳', 'עיר ב׳'],
    };
  }
  const a = R.pick(GIRLS), b = R.pick(BOYS);
  return { A: { n: a, f: true, icon: 'p' }, B: { n: b, f: false, icon: 'p' }, ends: [a, b] };
}

const passed = (p) => (p.f ? 'עברה' : 'עבר');
function build(e) {
  const { setting, v1, v2, t0, D, A, B } = e;
  const sum = v1 + v2;
  let story;
  if (setting === 'road') {
    story = [
      `המרחק בין עיר א׳ לעיר ב׳ הוא [[${D}]] ק״מ. ${A.bare} יוצאת מעיר א׳ במהירות [[${v1}]] קמ״ש, ובאותו זמן ${B.bare} ${B.f ? 'יוצאת' : 'יוצא'} מעיר ב׳ לקראתה במהירות [[${v2}]] קמ״ש.`,
      'אחרי כמה שעות ייפגשו?',
    ];
  } else if (setting === 'bikes') {
    story = [
      `${A.n} ו${B.n} גרים במרחק [[${D}]] ק״מ זה מזה. הם יוצאים באותו זמן על אופניים זה לקראת זה: ${A.n} במהירות [[${v1}]] קמ״ש ו${B.n} במהירות [[${v2}]] קמ״ש.`,
      'אחרי כמה שעות ייפגשו?',
    ];
  } else {
    story = [
      `${A.n} ו${B.n} יוצאים באותו זמן ברגל זה לקראת זה. המרחק ביניהם [[${D}]] ק״מ. ${A.n} הולכת במהירות [[${v1}]] קמ״ש, ו${B.n} הולך במהירות [[${v2}]] קמ״ש.`,
      'אחרי כמה שעות ייפגשו?',
    ];
  }
  const d1 = v1 * t0, d2 = v2 * t0;
  const steps = [
    `אחרי [[t]] שעות ${A.n} ${passed(A)} [[${v1}t]] ק״מ, ו${B.n} ${passed(B)} [[${v2}t]] ק״מ. יחד הם עוברים את כל הדרך: [[${v1}t + ${v2}t = ${D}]]`,
    `מכנסים איברים דומים: [[${sum}t = ${D}]]`,
    `מחלקים ב-[[${sum}]]: [[t = ${num(t0)}]]`,
  ];
  const time = Number.isInteger(t0) ? `[[${t0}]] שעות` : `[[${num(t0)}]] שעות (${hm(t0)})`;
  const win = `כל הכבוד! הם נפגשים אחרי ${time}: [[${num(d1)} + ${num(d2)} = ${D}]]`;
  const key = `${setting}:${v1}:${v2}:${D}`;
  const tMax = Math.min(5, Math.ceil(t0) + 1);
  const eq = `${v1}t + ${v2}t = ${D}`;
  return { ...e, sum, eq, story, steps, win, key, d1, d2, tMax };
}

/** the idea's own example, first in every deck */
export const FIRST = () => build({ setting: 'road', v1: 80, v2: 70, t0: 2, D: 300,
  A: { n: 'המכונית', bare: 'מכונית', f: true, icon: 'car' }, B: { n: 'המשאית', bare: 'משאית', f: true, icon: 'truck' }, ends: ['עיר א׳', 'עיר ב׳'] });

export function deck(rand = Math.random) {
  const R = makeR(rand);
  const seen = [];
  let n = 0;
  return () => {
    let ex = n === 0 ? FIRST() : null;
    for (let g = 0; !ex && g < 50; g++) { const t = make(R); if (!seen.slice(-10).includes(t.key)) ex = t; }
    if (!ex) ex = make(R);
    seen.push(ex.key);
    return { ...ex, n: ++n };
  };
}

/** a typed time: "1.75", "7/4", "1 3/4" → number | null */
export function readTime(src) {
  const s = String(src == null ? '' : src).replace(/[‎‏‪-‮⁦-⁩]/g, '').replace(/[−–—]/g, '-').replace(/^\s*t\s*=\s*/i, '').replace(/שעות|שעה/g, '').trim();
  let m;
  if ((m = /^(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s)) && Number(m[3])) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  if ((m = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(s)) && Number(m[2])) return Number(m[1]) / Number(m[2]);
  if (/^\d+(\.\d+)?$/.test(s) || /^\.\d+$/.test(s)) return Number(s);
  return null;
}

/** the guess (not a check) → { ok, v } | { ok: false, msg } */
export function readGuess(src, ex) {
  if (!String(src == null ? '' : src).trim()) return { ok: false, msg: 'כתבו ניחוש: כמה שעות?' };
  const v = readTime(src);
  if (v == null) return { ok: false, msg: 'כתבו מספר אחד, למשל [[2]]' };
  if (v > 24) return { ok: false, msg: 'זה יותר מיממה. נחשו מספר שעות קטן יותר' };
  return { ok: true, v, start: Math.min(ex.tMax, Math.round(v / STEP) * STEP) };
}

/** where they are at time t (for the drawing and the readout) */
export function at(t, ex) {
  const d1 = Math.min(ex.v1 * t, ex.D), d2 = Math.min(ex.v2 * t, ex.D);
  const gap = ex.D - (ex.v1 + ex.v2) * t;
  return { d1, d2, gap, met: close(gap, 0), past: gap < 0 && !close(gap, 0) };
}

/** step 3: the exact time → { ok } | { ok: false, format?, msg } */
export function checkT(src, ex) {
  if (!String(src == null ? '' : src).trim()) return { ok: false, format: true, msg: 'כתבו כאן את הזמן בשעות' };
  const v = readTime(src);
  if (v == null) return { ok: false, format: true, msg: 'כתבו מספר אחד: כמה שעות, למשל [[1.5]]' };
  const { v1, v2, D, A, B, t0, sum } = ex;
  if (close(v, t0)) return { ok: true };
  const closer = `בכל שעה המרחק ביניהם קטן ב-[[${v1} + ${v2} = ${sum}]] ק״מ`;
  if (close(v, D / v1) || close(v, D / v2)) {
    const who = close(v, D / v1) ? A : B;
    return { ok: false, msg: `ב-[[${num(v)}]] שעות ${who.n} לבד ${who.f ? 'הייתה עוברת' : 'היה עובר'} את כל הדרך. אבל שניהם נוסעים זה לקראת זה: ${closer}` };
  }
  if (close(v, t0 * 60)) return { ok: false, msg: `כתבתם בדקות? כאן כותבים בשעות: [[${num(t0 * 60)}]] דקות הן [[${num(t0)}]] שעות` };
  if (v1 !== v2 && close(v, D / Math.abs(v1 - v2))) return { ok: false, msg: `הם נוסעים זה לקראת זה, ולכן לא מחסירים את המהירויות: ${closer}` };
  const X = sum * v;
  return { ok: false, msg: `נציב [[t = ${num(v)}]]: יחד הם עוברים [[${v1} * ${num(v)} + ${v2} * ${num(v)} = ${num(X)}]] ק״מ, ${X < D ? 'פחות' : 'יותר'} מ-[[${D}]]` };
}

const bareX = (n) => n.t === 'x' || (n.t === 'grp' && bareX(n.a));

/** "פותרים בשלבים": the equation the student writes before solving it, any equal form, the unknown t (or x)
    → { ok, eq } | { ok: false, format?, msg } */
export function checkEqT(src, ex) {
  const s = String(src == null ? '' : src);
  const p = parseEquation(s.replace(/[tT]/g, 'x'));
  if (!p.ok) return { ok: false, format: true, msg: p.msg.replace(/\[\[x\]\]/g, '[[t]]').replace('[[2x]]', '[[2t]]').replace('x2', 't2') };
  const { L, R } = p;
  if (!hasX(L) && !hasX(R)) return { ok: false, format: true, msg: 'במשוואה צריך להופיע הנעלם [[t]]: מספר השעות' };
  if ((bareX(L) && !hasX(R)) || (bareX(R) && !hasX(L))) return { ok: false, format: true, msg: 'זו כבר התוצאה. כתבו קודם את המשוואה שיוצאת מהסיפור' };
  const { v1, v2, D, A, B, t0 } = ex;
  const way = `אחרי [[t]] שעות ${A.n} ${passed(A)} [[${v1}t]] ק״מ, ו${B.n} ${passed(B)} [[${v2}t]] ק״מ`;
  const lin = linearOf(L, R);
  if (!lin) return { ok: false, msg: `זו לא משוואה כמו בסיפור. דרך = מהירות · זמן: ${way}` };
  if (close(lin.a, 0)) return { ok: false, msg: `ה-[[t]] נעלם מהמשוואה. ${way}` };
  const root = -lin.b / lin.a;
  if (close(root, t0)) return { ok: true, eq: s.replace(/[xXT]/g, 't') };
  if (close(root, D / v1) || close(root, D / v2)) return { ok: false, msg: 'כך רק אחד מהם נוסע. שניהם מתקדמים זה לקראת זה: חברו את שתי הדרכים' };
  if (v1 !== v2 && close(Math.abs(root), D / Math.abs(v1 - v2))) return { ok: false, msg: 'הם מתקדמים זה לקראת זה, ולכן מחברים את שתי הדרכים ולא מחסירים' };
  return { ok: false, msg: `המשוואה עוד לא מתאימה לסיפור. ${way}. כמה ק״מ זה צריך להיות יחד?` };
}
