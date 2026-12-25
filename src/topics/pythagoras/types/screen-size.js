/* qtype py-2-1-f "מסך לפי האלכסון": a screen with a fixed ratio of width to height grows with one slider (the width); width and height are
   live, the diagonal is not (only a checked screen tells it). First a diagonal is ordered, then the diagonal of another screen with the
   same ratio is worked out. Pure, no React. Test: node --test src/topics/pythagoras/types/screen-size.test.mjs */
import { segBoxDist } from '../../../components/geo/geo-core.js';
import { bag, deckOf, pick } from '../../equations-advanced/more-kit.js';
import { checkBoxes, same } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { apart, share, startFar, evenly, span } from '../../../components/slide/slide-range.js';
import { text, ring, square, boxOf } from '../../../components/slide/live-pic.js';

export const INCH = 'אינץ׳', inch = (v) => `[[${v}]]\u00a0${INCH}`;
export const TEXT = {
  title: 'מסך לפי האלכסון', label1: '1. מכוונים את המסך', label2: '2. מסך אחר', slider: 'הרוחב', row: 'האלכסון',
  lesson: 'כשכופלים את הרוחב ואת הגובה באותו מספר, גם האלכסון נכפל באותו מספר. כך מקבלים שלשות חדשות',
};
/** [width, height, diagonal] of one part of the ratio */
export const RATIOS = { four: [4, 3, 5], twelve: [12, 5, 13], fifteen: [15, 8, 17] };
/** [parts for the ordered diagonal, from, to] */
const poolOf = ([, , d]) => {
  const out = [];
  for (let k = 4; k * d <= 102; k++) for (let a = 3; a < k; a++) for (let b = k + 1; b <= 24; b++) { const v = span(a, b); if (v.length >= 10 && v.length <= 14 && a / b >= 0.25 && apart(v, k)) out.push([k, a, b]); }
  return out;
};
export const POOL = Object.fromEntries(Object.entries(RATIOS).map(([n, t]) => [n, poolOf(t)]));
export const TARGETS = Object.fromEntries(Object.entries(POOL).map(([n, l]) => [n, [...new Set(l.map((x) => x[0]))]]));

const boxHalf = (n) => { const b = boxOf(text(0, 0, n)); return (b[2] - b[0]) / 2; };
const WIDE = 204, HIGH = 146, BEZEL = 6;
/** a screen of w × h px, its bottom side on y, around the middle x: bezel and stand (the look of ctx.js screen()), the screen, its diagonal */
function screenAt(x, y, w, h, { ok, ask }) {
  const p = [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], k = BEZEL, o = [[p[0][0] - k, p[0][1] - k], [p[1][0] + k, p[1][1] - k], [p[2][0] + k, p[2][1] + k], [p[3][0] - k, p[3][1] + k]], f = (n) => n.toFixed(1);
  const box = `M${f(o[0][0] + k)} ${f(o[0][1])}H${f(o[1][0] - k)}a${k} ${k} 0 0 1 ${k} ${k}V${f(o[2][1] - k)}a${k} ${k} 0 0 1 ${-k} ${k}H${f(o[3][0] + k)}a${k} ${k} 0 0 1 ${-k} ${-k}V${f(o[0][1] + k)}a${k} ${k} 0 0 1 ${k} ${-k}Z`;
  const s = y + k, stand = [[[x - 6, s], [x - 6, s + 9]], [[x + 6, s], [x + 6, s + 9]], [[x - 20, s + 9], [x + 20, s + 9]]];
  return {
    fills: [{ pts: p, ok }], lines: [...ring(p, 'main'), { a: p[3], b: p[1], k: ask ? 'ask' : 'main', ok }], marks: h > 20 ? [square(p[2], p[1], p[3])] : [],
    under: [{ d: box, cls: 'gcx-firm', segs: o.map((q, i) => [q, o[(i + 1) % 4]]) }, { d: stand.map(([a, b]) => `M${a.map(f).join(' ')}L${b.map(f).join(' ')}`).join(''), cls: 'gcx-firm', segs: stand }],
  };
}
export function picOf([rw, rh], from, to) {
  const pad = BEZEL + 6 + boxHalf(rh * to), u = Math.min(WIDE / (rw * to), HIGH / (rh * to)), y = Math.round(28 + rh * to * u), h = y + 22;
  return ({ v, at = v, over = false, goal }) => {
    const w = at * u * rw, t = at * u * rh, ok = over && v === goal, s = screenAt(134, y, w, t, { ok, ask: true });
    return { h, ...s, texts: [text(134, y - t - BEZEL - 11, v * rw), text(134 + w / 2 + pad, y - t / 2, v * rh)] };
  };
}
/** the still picture of step 2: one side has its number, the diagonal has the "?" */
export function stillPic([rw, rh], side, n, done) {
  const u = Math.min(196 / rw, 100 / rh), w = rw * u, t = rh * u, y = Math.round(28 + t), x = 136, l = Math.hypot(w, t), s = screenAt(x, y, w, t, { ok: false, ask: !done });
  const at = (d) => text(x - (t / l) * d, y - t / 2 - (w / l) * d, done || '?', done ? 'value' : 'ask', done ? { ok: true } : {});
  let d = 10; while (segBoxDist([x - w / 2, y], [x + w / 2, y - t], boxOf(at(d))) < 4) d += 0.5;      // above the middle of the diagonal, clear of it
  const tag = at(d);
  return { h: y + 22, ...s, texts: [side === 'w' ? text(x, y - t - BEZEL - 11, n) : text(x + w / 2 + BEZEL + 6 + boxHalf(n), y - t / 2, n), tag] };
}

export function makeCard(r, kind, key) {
  const his = kind === 'his', side = kind.startsWith('h') && !his ? 'h' : 'w', name = his ? 'four' : kind.slice(1), t = RATIOS[name], [rw, rh, rd] = t;
  const [goal, from, to] = his ? [10, 6, 18] : evenly(r, POOL[name], ([g, a, b]) => (g - a) / (b - a)), vals = span(from, to), D = goal * rd;
  let n = 6; if (!his) do { n = pick(r, name === 'four' ? span(2, 18) : span(2, 6)); } while (n === goal);
  const w2 = n * rw, h2 = n * rh, d2 = n * rd, given = side === 'w' ? w2 : h2, other = side === 'w' ? h2 : w2, ratio = `[[${rw} : ${rh}]]`, was = side === 'w' ? 'הרוחב' : 'הגובה', else2 = side === 'w' ? 'הגובה' : 'הרוחב';
  const c = { key, kind, side, name, t, goal, from, to, vals, D, n, d2, given, other, start: his ? 14 : startFar(r, vals, [goal]), sig: `${name}${goal},${side}${n}` };
  c.text = `גודל של מסך הוא אורך האלכסון שלו. במסך הזה היחס בין הרוחב לגובה הוא ${ratio}, והוא נשמר כשמגדילים. באיזה רוחב האלכסון הוא ${inch(D)}?`;
  const pic = picOf(t, from, to);
  c.draw = (now) => pic({ ...now, goal });
  c.figLabel = (v) => `מסך: רוחב ${v * rw}, גובה ${v * rh}`;
  c.slide = {
    label: TEXT.label1, sliders: [{ label: TEXT.slider, min: from, max: to, start: c.start, fmt: (v) => String(v * rw) }], answer: goal,
    check: (v) => {
      if (v === goal) return { ok: true };
      const say = `ברוחב [[${v * rw}]] ובגובה [[${v * rh}]] האלכסון הוא ${inch(v * rd)}`;
      return { msg: v * (rw + rh) === D ? `${say}. הוא קצר מהסכום של הרוחב והגובה` : `${say}, ולא [[${D}]]` };
    },
    line: (v, over) => (over ? `האלכסון: ${inch(v * rd)}` : null),
    solved: `[[${goal * rw}^2 + ${goal * rh}^2 = ${D * D}]], והאלכסון הוא ${inch(D)}`,
  };
  c.ask2 = `במסך אחר עם אותו יחס, ${ratio}, ${was} הוא ${inch(given)}. מה אורך האלכסון?`;
  c.still = (over) => stillPic(t, side, given, over && d2);
  c.figLabel2 = `מסך, ${was} ${given}, האלכסון לא ידוע`;
  c.msg2 = (v) => {
    if (v <= 0) return 'אורך גדול מ-[[0]]';
    if (same(v, given)) return `זה ${was}. מה האלכסון?`;
    if (same(v, other)) return `זה ${else2}. עכשיו אפשר למצוא את האלכסון`;
    if (same(v, given + other)) return 'האלכסון קצר מסכום הצלעות. במשפט פיתגורס מחברים את הריבועים שלהן';
    if (same(v, d2 * d2)) return 'זה ריבוע האלכסון. צריך עוד להוציא שורש';
    if (same(v, given * other)) return 'זה השטח של המסך. מה האלכסון?';
    if (v < given) return `האלכסון הוא היתר, ולכן הוא ארוך מהניצב [[${given}]]`;
    return `קודם מוצאים את ${else2} לפי היחס ${ratio}, ואז משתמשים במשפט פיתגורס`;
  };
  c.check2 = (vals2) => onceCheck(c, 's2', vals2, (x) => checkBoxes([d2], x, (i, v) => c.msg2(v), [TEXT.row]));
  c.done2 = [`${w2}^2 + ${h2}^2 = ${d2 * d2}`, `√${d2 * d2} = ${d2}`];
  c.say2 = `${else2} הוא [[${other}]] לפי היחס`;
  return c;
}
/** the student's own equation for the diagonal (components/eqbox/PythSteps.jsx, fixes board #209). The other side comes from the ratio */
export const eqSpec = (c) => {
  const [rw, rh] = RATIOS[c.name], find = `קודם מוצאים את ${c.side === 'w' ? 'הגובה' : 'הרוחב'} לפי היחס, ואז כותבים את המשוואה`;
  return {
    kind: 'hyp', known: [c.given, c.other], hidden: [c.other], what: 'אורך האלכסון',
    other: (v, sq) => (same(v, rw) || same(v, rh) ? `[[${v}]] הוא מספר מהיחס, ולא אורך של צלע. ${find}` : sq || v < c.given ? find : null),
    miss: (v) => (same(v, c.other) ? find : null),
  };
};
export const spot = (c) => share(c.vals, c.goal);
/** 4 : 3 in three cards of four; the given side turns */
const KINDS = ['wfour', 'hfour', 'wfour', 'hfour', 'wfour', 'hfour', 'wtwelve', 'hfifteen'], KINDS2 = ['wfour', 'hfour', 'wfour', 'hfour', 'wfour', 'hfour', 'htwelve', 'wfifteen'];
export function makeDeck(r = Math.random) {
  const one = bag(r, KINDS), two = bag(r, KINDS2); let i = 0;
  return deckOf(r, () => { const k = i++; return k === 0 ? 'his' : Math.floor((k - 1) / 8) % 2 ? two() : one(); }, makeCard, 'sc');
}
