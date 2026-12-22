/* Shared by the tests of the three dot-paper types of batch B2. checkGraph (graph-testkit) does not know a check that answers with a yellow note
   ({ empty, note }), so here every one of the 99 crossings is judged again from the points alone, and the pictures go through its picture(). */
import assert from 'node:assert/strict';
import { picture } from '../../../components/graph/graph-testkit.mjs';
import { frame, texts } from '../../../components/graph/graph-core.js';
import { lint } from './tri-testkit.mjs';
import { SPOTS, WIN } from './dots.js';

export const same = (p, q) => p[0] === q[0] && p[1] === q[1];
/** measures from the points, not with the type's own helpers */
export const deg = (v, p, q) => { const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]); let d = Math.abs(a - b) * 180 / Math.PI; if (d > 180) d = 360 - d; return d; };
export const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const area2 = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]));
export const isRight = (x) => Math.abs(x - 90) < 1e-7;
export const inside = (t) => [...String(t).matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);

/** one place (n = 1): want(p) → 'ok' | 'note' | 'bad'; truth(msg, p) → is it true? → how many places are right */
export function everyPlace(p, want, truth, name) {
  const fixed = p.given.filter((g) => g.kind === 'point').map((g) => g.at); let ok = 0;
  for (const q of SPOTS) {
    if (fixed.some((g) => same(g, q))) continue;
    const r = p.check([q]), w = want(q); assert.equal(r.ok ? 'ok' : r.empty ? 'note' : 'bad', w, `${name} ${q}`);
    if (w === 'ok') { ok++; continue; }
    const t = r.note || r.msg; lint(t); if (w === 'bad') { assert.ok(same(r.bad.p, q) && r.bad.i === 0); assert.ok(truth(t, q), `not true at ${q}: ${t} (${name})`); }
  }
  assert.ok(ok > 0); assert.ok(p.check(p.answer).ok, name);
  return ok;
}
/** the question, the shown answer, the student's own drawing at every place and the finished drawing at every right place: every letter has a clear
    place. Only the student's own letter may find none, where the lines leave no room (mostly a corner of the paper): it is left out then → { seen, lost } */
export function pictures(p, name, pts = SPOTS.map((q) => [q])) {
  const n = { seen: 0, lost: 0 }, look = (items, v, at) => {
    const dots = items.filter((s) => s.kind === 'point'), mine = dots[dots.length - 1]; n.seen++;
    const { lost } = texts(frame(WIN), { shapes: items.filter((s) => s.kind !== 'point'), dots: [...dots.map((d) => d.at), ...v], named: dots, still: 'off' });
    if (v.length === 1 && lost.length === 1 && lost[0] === mine.name) n.lost++; else picture(WIN, items, v, `${name} ${at} ${v.join(' ')}`, false, 'off');
  };
  picture(WIN, p.given, [], name, false, 'off'); picture(WIN, [...p.given, ...p.after(p.answer)], p.answer, `${name} answer`, false, 'off');
  for (const v of pts) {
    if (v.some((q) => p.given.some((g) => g.kind === 'point' && same(g.at, q)))) continue;
    look([...p.given, ...p.own(v)], v, 'own'); if (p.check(v).ok) look([...p.given, ...p.after(v)], v, 'after');
  }
  return n;
}
export const textsOf = (p) => [p.ask, p.label, p.solved].forEach((t) => lint(t));
export function choice(c) {
  [c.ask, c.why, ...c.opts.map((o) => o.text), ...c.opts.filter((o) => o.key !== c.right).map((o) => c.wrong(o.key))].forEach((t) => lint(t));
  assert.equal(c.opts.filter((o) => o.key === c.right).length, 1);
}
export const plain = (t) => t.replace(/\[\[|\]\]/g, '').length;
