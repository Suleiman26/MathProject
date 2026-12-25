/* Typing angles on the drawing (./AngleFill.jsx, fixes board #224, #241): the pure part. Tests: node --test src/components/geo/angle-fill.test.mjs
   A part = one "?" of the drawing:
     { id        the angle's id in the figure (geo-core), its `value` is the answer with °
       name      '∢KTL'            answer  74
       f         (p) => 74: the angle as a function of the exercise's free angles (p): so an equation is judged by its meaning
       rule      (found) => text: always true, does not say the answer; found = the ids the student already has (send to an easier angle first)
       wrong     [{ x: (p) => …, msg }]: known slips. A typed number with that value, or an equation that says exactly that, gets msg
       eq        'x + 106 = 180': the plain equation (used when the tool cannot show the student's own form)
       way, why  '∢KTL = 180° - 106° = 74°' + 'זוויות צמודות': shown once the angle is found }
   sys = { at: [p0, p1, p2] (p0 = this exercise, the others = two more of the same kind), others: [(p) => …] the angles that are not asked: the given
   ones, a whole angle that a line splits, an angle that has no number in the drawing } */
import { readNum } from '../../topics/statistics/num-check.js';
import { D } from '../eqbox/own-eq.js';

export const SEEN = 'כבר בדקתם את התשובה הזאת';
export const TEXT = {
  start: 'לחצו על סימן השאלה של זווית בציור, וכתבו שם את הגודל שלה', more: 'עכשיו בחרו זווית אחרת בציור', write: (n) => `כתבו בציור את הגודל של [[${n}]]`,
  check: 'בדיקה', show: 'הצגת הזווית', calc: 'מוסיפים חישוב', eq: 'מוסיפים משוואה', done: 'הזווית כבר כתובה בציור. לחצו על בדיקה',
  number: (n) => `כתבו ב-[[${n}]] מספר בלבד`, empty: (n) => `כתבו בציור כמה מעלות יש ב-[[${n}]]`,
  range: 'כל זווית במשולש גדולה מ-[[0°]] וקטנה מ-[[180°]]',
};
export const read = (s) => readNum(String(s ?? '').replace(/°\s*$/, ''));
const same = (a, b) => Math.abs(a - b) < 1e-6;

/** the message for a wrong number typed in a part */
export function msgOf(part, v, found, sys) {
  if (v <= 0 || v >= 180) return TEXT.range;
  const w = (part.wrong || []).find((x) => same(x.x(sys.at[0]), v));
  return w ? w.msg : part.rule(found);
}
/** what checkOwn / checkCalc (../eqbox/own-eq.js) need to judge an equation or a calculation of this part */
export function specOf(part, parts, sys, found) {
  // a number of an equation is an angle of the drawing, or one short step from it: 180 less it (= the sum of the other two in its triangle), twice it, half of it
  const f = part.f, rest = [...sys.others, ...parts.filter((q) => q !== part).map((q) => q.f)], known = [...rest, (p) => 180 - f(p)];
  rest.forEach((g) => known.push((p) => 180 - g(p), (p) => 2 * g(p), (p) => g(p) / 2, (p) => (180 - g(p)) / 2));
  const elsewhere = parts.filter((q) => q !== part).map((q) => ({ x: q.f, msg: `המשוואה הזאת מתאימה ל-[[${q.name}]], ועכשיו מחפשים את [[${part.name}]]` }));
  return {
    at: sys.at, x: f, known, wrong: [...(part.wrong || []), ...elsewhere], rule: () => part.rule(found), where: 'בציור', what: `[[${part.name}]]`, unit: '°',
    done: 'זו כבר תשובה, ולא משוואה. אם מצאתם את הזווית, כתבו אותה בציור',
    mids: [(p) => 180 - f(p), (p) => 2 * f(p), ...rest], midText: (t) => `נכון. עכשיו המשיכו מ-[[${t}]] אל [[${part.name}]]`,
  };
}

/** Check everything that is typed: vals { id: text }, found = ids that are over, seen { id: [numbers] } (changed here).
    → { empty } | { note, at } | { right: [ids], wrong: [{ id, msg, again }] } */
export function checkAll(parts, sys, vals, found, seen, now) {
  const list = parts.filter((p) => !found.includes(p.id) && String(vals[p.id] ?? '').trim());
  if (!list.length) return { empty: true };
  const odd = list.find((p) => read(vals[p.id]) === null);
  if (odd) return { note: TEXT.number(odd.name), at: odd.id };
  const right = list.filter((p) => same(read(vals[p.id]), p.answer)).map((p) => p.id), all = [...found, ...right];
  const wrong = list.filter((p) => !right.includes(p.id)).sort((a, b) => (b.id === now) - (a.id === now)).map((p) => {
    const v = read(vals[p.id]), old = (seen[p.id] = seen[p.id] || []), again = old.includes(v);
    if (!again) old.push(v);
    return { id: p.id, msg: msgOf(p, v, all, sys), again };
  });
  return { right, wrong };
}
/** the line of an angle that was found: the student's own equation or calculation, or the plain way */
export const lineOf = (part, mine) => (!mine ? `[[${part.way}]]` : mine.calc ? `[[${part.name} = ${mine.calc}]]` : `[[${mine.eq}]], ולכן [[${part.name} = ${D(part.answer)}°]]`);

/* ── places on the drawing (px of the layout) ── */
const meet = (a, b, e) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + e && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + e;
const segHits = (p, q, b) => { for (let i = 0; i <= 24; i++) { const x = p[0] + ((q[0] - p[0]) * i) / 24, y = p[1] + ((q[1] - p[1]) * i) / 24; if (Math.abs(x - b.x) < b.w / 2 && Math.abs(y - b.y) < b.h / 2) return true; } return false; };
/** the "?" of a part: where the layout put its number */
export const spotOf = (L, id) => L.texts.find((t) => t.for === id && t.kind !== 'letter');
/** is q between the two sides of the angle? */
function inWedge(a, q) { const d = [q[0] - a.v[0], q[1] - a.v[1]], r = Math.hypot(...d); return r > 0 && Math.acos(Math.max(-1, Math.min(1, (d[0] * a.bis[0] + d[1] * a.bis[1]) / r))) <= a.wide / 2; }
/** where the open box (w × h) of a part stands: as near its "?" as can be, never on a letter, a number, another "?" or the corner of its own angle, and inside the angle when there is room */
export function boxSpot(L, id, w, h) {
  const t = spotOf(L, id), an = L.angles.find((a) => a.id === id), rest = L.texts.filter((x) => x !== t);
  let best = null;
  for (let r = 0; r <= 64; r += 4) for (let k = 0; k < (r ? 24 : 1); k++) {
    const b = { x: t.x + r * Math.cos((k * Math.PI) / 12), y: t.y + r * Math.sin((k * Math.PI) / 12), w, h };
    b.x = Math.min(L.W - w / 2 - 2, Math.max(w / 2 + 2, b.x)); b.y = Math.min(L.H - h / 2 - 2, Math.max(h / 2 + 2, b.y));
    const v = { x: an.v[0], y: an.v[1], w: 12, h: 12 }, hits = rest.filter((x) => meet(b, x, 2)).length + (meet(b, v, 0) ? 1 : 0);
    const cost = Math.hypot(b.x - t.x, b.y - t.y) + 1000 * hits + (inWedge(an, [b.x, b.y]) ? 0 : 18) + 7 * L.lines.filter((l) => segHits(l.a, l.b, b)).length;
    if (!best || cost < best.cost - 1e-9) best = { ...b, cost, hits };
  }
  return best;
}
/** the open part a tap at q means: the nearest "?", or the angle whose corner was tapped between its two sides; null = none */
export function tapped(L, q, ids) {
  let best = null;
  for (const id of ids) {
    const t = spotOf(L, id), a = L.angles.find((x) => x.id === id), inside = Math.hypot(q[0] - a.v[0], q[1] - a.v[1]) <= 60 && inWedge(a, q);
    const far = Math.min(Math.hypot(q[0] - t.x, q[1] - t.y), inside ? 6 : Infinity);
    if (far <= 30 && (!best || far < best.far)) best = { id, far };
  }
  return best && best.id;
}
