/* What every geoDrag type runs in its own test (qtypes batch B2).
     dragOk(props) → problems of a geoDrag({…}) or geoDrags({ …, rounds }), looked at in EVERY place the point can stand (several points: one at a
       time from the start and from the answer): the start is no right place (a later round: the answer of the round before), the shown answer is a
       place the point can reach and is right by the step's own check, a right place exists, every wrong place has a text, neighbouring places are
       ≥ 8px apart, the drawing never rescales, no text of a point that stands still moves (figures that are functions: `loose: true` lets letters step
       aside), no text touches a line, and the handle stays on the stage.
       What `draw` paints is seen only through the step's lines(L, place, s) → [[p, q], …] px: give it whenever a moving line can reach a text.
     places(props) → { all: [place], right: [place] } of a one-point step
     blindDrag(cards, stepOf(card) → props) → how often a place chosen without looking is right: { still: "בדיקה" with nothing moved (a yellow note,
       so always 0), first, middle, last: the ends and the middle of the way (a lattice: of its box), any: a random place } */
import { CLEAR, layout, segBoxDist, textErrors, toScreen } from './geo-core.js';
import { constrain } from './interact-core.js';
import { dragCheck, keyOfPlace, moveOf, placesOf, samePlace } from './geodrag-core.js';

const names = (p) => Object.keys(p.start);
/** with pull: a place near enough is left at once for the place it is pulled to */
const walk = (p, from) => names(p).flatMap((n) => placesOf(moveOf(p.move, n)).map((q) => ({ ...from, [n]: q }))).filter((at) => !p.accept || p.accept(at)).map((at) => (p.pull && p.pull(at)) || at);
const ask = (p, at) => dragCheck({ at }, { ...p, start: { _: [NaN, NaN] }, still: '-' });
export function places(p) { const all = walk(p, p.start); return { all, right: all.filter((at) => ask(p, at).ok) }; }

export function dragOk({ rounds, ...props }) {
  if (rounds) {
    let start = props.start; const ends = [];
    return rounds.flatMap((r) => { const out = dragOk({ ...props, ...r, start, ends: [...ends] }).map((x) => `${r.label}: ${x}`); start = r.answer; ends.push({ how: 'done', at: r.answer }); return out; });
  }
  const p = props, { start, answer, none, h = 240, pad = 30, fig, grip = {}, loose, lines, ends = [] } = p, out = new Set(), seen = walk(p, start), more = answer ? walk(p, answer) : [];
  const all = [...new Map([start, ...(answer ? [answer] : []), ...seen, ...more].map((at) => [keyOfPlace(at), at])).values()];
  const L0 = layout(typeof fig === 'function' ? fig(start, {}) : fig, { H: h, pad });
  if (ask(p, start).ok) out.add('the start is already right');
  if (!(none && none.right)) {
    if (!answer) out.add('no answer to show'); else {
      if (!ask(p, answer).ok) out.add('the shown answer is not right');
      if (p.pull) { if (![...seen, ...more].some((at) => samePlace(at, answer))) out.add('the answer cannot be reached'); } else for (const n of names(p)) { const q = constrain(answer[n], moveOf(p.move, n)).p; if (!samePlace({ [n]: q }, { [n]: answer[n] })) out.add(`${n} cannot reach the answer`); }
      if (p.accept && !p.accept(answer)) out.add('the answer is refused');
    }
    if (none && !none.msg) out.add('"none" has no message');
  } else if (all.some((at) => ask(p, at).ok)) out.add('"none" is right, but a place passes');
  for (const n of names(p)) {
    const q = placesOf(moveOf(p.move, n)).map((x) => toScreen(L0, x));
    for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (d < 7.99) out.add(`${n}: places ${d.toFixed(1)}px apart`); }
    const [gx, gy] = grip[n] || [0, 0];
    for (const [x, y] of q) if (x + gx < 11 || x + gx > 277 || y + gy < 11 || y + gy > h - 11) out.add(`${n}: the handle leaves the stage`);
  }
  const text = (L) => L.texts.filter((t) => !(t.kind === 'letter' && names(p).includes(t.text)) && !(typeof fig === 'function' && loose)).map((t) => `${t.text} ${t.x.toFixed(1)} ${t.y.toFixed(1)}`).join('|'), T0 = text(L0);
  for (const at of all) {
    const r = ask(p, at);
    if (!r.ok && !(r.empty ? r.note : r.msg)) out.add(`no text at ${keyOfPlace(at)}`);
    if (lines) {
      const L = typeof fig === 'function' ? layout(fig(at, {}), { H: h, pad }) : L0;
      for (const t of L.texts) for (const [a, b] of lines(L, at, { ends })) if (segBoxDist(a, b, [t.x - t.w / 2, t.y - t.h / 2, t.x + t.w / 2, t.y + t.h / 2]) < CLEAR) out.add(`${t.kind} "${t.text}" on a drawn line at ${keyOfPlace(at)}`);
    }
    if (typeof fig !== 'function' && at !== all[0]) continue;
    for (const s of typeof fig === 'function' ? [{}, { locked: true, ok: true }, { locked: true, shown: true }] : [{}]) {
      const L = layout(typeof fig === 'function' ? fig(at, s) : fig, { H: h, pad });
      if (JSON.stringify(L.fit) !== JSON.stringify(L0.fit)) out.add('the drawing rescales');
      if (text(L) !== T0) out.add(`a text moves at ${keyOfPlace(at)}`);
      if (L.errors.length || textErrors(L).length) out.add(`${[...L.errors, ...textErrors(L)][0]} at ${keyOfPlace(at)}`);
    }
  }
  return [...out];
}

export function blindDrag(cards, stepOf, r = Math.random) {
  const n = { still: 0, first: 0, middle: 0, last: 0, any: 0 };
  for (const c of cards) {
    const p = stepOf(c), { all } = places(p), ok = (at) => (ask(p, at).ok ? 1 : 0);
    n.still += dragCheck({ at: p.start }, { still: '-', ...p }).ok ? 1 : 0;
    n.first += ok(all[0]); n.last += ok(all[all.length - 1]); n.any += ok(all[Math.floor(r() * all.length)]);
    const m = moveOf(p.move, names(p)[0]), mid = m.box ? all.reduce((b, at) => { const d = (x) => Math.hypot(x[names(p)[0]][0] - (m.box[0][0] + m.box[1][0]) / 2, x[names(p)[0]][1] - (m.box[0][1] + m.box[1][1]) / 2); return d(at) < d(b) ? at : b; }, all[0]) : all[Math.floor((all.length - 1) / 2)];
    n.middle += ok(mid);
  }
  return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, +(v / cards.length).toFixed(3)]));
}
