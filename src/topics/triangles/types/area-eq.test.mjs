// node --test src/topics/triangles/types/area-eq.test.mjs   (board #227, #231, #233, #237: the equation a student adds, over all cards)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../equations-advanced/more-kit.js';
import { checkOwn } from '../../../components/eqbox/own-eq.js';
import { checkEq, valueOfX } from '../../../components/eqbox/pyth-core.js';
import { pickEquation } from '../../../components/eqbox/solve-steps.js';
import { layout } from '../../../components/geo/geo-core.js';
import { lint, maths, nums, printed, rightAt, sample } from './tri-testkit.mjs';
import * as HH from './hyp-height.js';
import * as SP from './side-per-area.js';
import * as GL from './guess-length.js';
import * as TH from './two-halves.js';

const dec = (v) => Math.round(v * 1e6) / 1e6, by = (cards) => [...new Map(cards.map((c) => [c.sig, c])).values()];
/** every way to write k·x/2 = S */
const right = (k, x, S) => [`${k}${x}/2=${S}`, `${k}*${x}/2=${S}`, `${S}=${k}*${x}/2`, `${x}*${k}/2=${S}`, `(${k}*${x})/2=${S}`, `${k}${x}=2*${S}`, `${k}${x}=${2 * S}`, `${dec(k / 2)}${x}=${S}`, `0.5*${k}*${x}=${S}`, `${k}/2*${x}=${S}`, `${x}=${2 * S}/${k}`, `${x}=2*${S}/${k}`, `${k}${x}:2=${S}`, `${2 * S}/${x}=${k}`];
function eqOk(eq, k, S, ans, forbidden) {
  const x = eq.spec.letter || 'x', seen = [];
  lint(eq.ask); assert.ok(checkOwn(eq.spec, eq.standard).ok, eq.standard);
  for (const e of right(k, x, S)) { const r = checkOwn(eq.spec, e); assert.ok(r.ok, `${e} ${JSON.stringify(r)}`); assert.ok(pickEquation(r.eq, eq.standard)); }
  for (const e of [`${k}${x}=${S}`, `${k}+${x}/2=${S}`, `${k}${x}/2=${S + 1}`, `${k}${x}/2=${4 * S}`, `${x}/2=${S}`, ...forbidden]) { const r = checkOwn(eq.spec, e); assert.ok(!r.ok, `${e} accepted`); lint(r.msg); if (!r.format) assert.ok(!nums(r.msg).includes(ans) || e.includes(String(ans)), `${e}: ${r.msg}`); seen.push(r.msg); }
  // the right root by chance: a yellow note, never "right" and never "wrong"
  for (const e of [`${x}+1=${dec(ans + 1)}`, `7${x}=${dec(7 * ans)}`, `${x}+${dec(S - ans)}=${S}`]) { const r = checkOwn(eq.spec, e); if (!r.ok) assert.ok(r.format, e); else assert.ok(!/^x\+|^h\+/.test(e), `${e} accepted`); }
  assert.ok(checkOwn(eq.spec, `${x}=${ans}`).format);
  return seen;
}
test('hyp-height: the area with the hypotenuse and its height, or with the two legs', () => {
  const texts = new Set();
  for (const c of by(sample(HH.makeDeck, seeded(3), 900))) {
    const n = maths(c.text).filter((x) => /^\d/.test(x)).map(Number), askH = c.kind === 'h', base = askH ? n[2] : n[2];
    assert.ok(c.text.includes(`שטח המשולש [[${c.name}]]`)); assert.ok([...c.name].every((l) => layout(c.fig, { H: 200 }).texts.some((t) => t.text === l)), 'its letters are in the drawing');
    const m = eqOk(c.eq, base, c.S, c.ans, askH ? [`${n[0]}h/2=${c.S}`, `${n[1]}h/2=${c.S}`, `${n[0]}*${n[1]}*h=${c.S}`] : [`${n[0]}x/2=${c.S}`, `${n[1]}x/2=${c.S}`]);
    m.forEach((t) => texts.add(t.replace(/[A-Z\d.]+/g, '#')));
    // the product of the legs is twice the same area
    if (askH) assert.ok(checkOwn(c.eq.spec, `${n[2]}h=${n[0]}*${n[1]}`).ok);
  }
  console.log([...texts].join('\n'));
});
test('two halves: the length from the area of a half, or of the whole triangle', () => {
  const texts = new Set(); let k = 0;
  for (const c of by(sample(TH.makeDeck, seeded(4), 1500))) {
    const eq = c.steps[1].eq; if (c.kind === 'len') { assert.ok(!eq && !c.steps[0].eq); continue; }
    const [g, ans, want] = c.kind === 'half' ? [c.B, c.H, c.alt] : [c.H, c.B, c.half]; k += 1;
    eqOk(eq, g, c.S, ans, [`${g}x/2=${c.W}`]).forEach((t) => texts.add(t.replace(/[A-Z\d.]+/g, '#')));
    for (const e of [`${g}*${want}/2=${c.S}`, `${g}*${want[1]}${want[0]}/2=${c.S}`, `${g}x=${c.W}`, c.kind === 'half' ? `${2 * g}x/2=${c.W}` : `${g}*2x/2=${c.W}`]) assert.ok(checkOwn(eq.spec, e).ok, e);
  }
  console.log(k, 'cards\n' + [...texts].join('\n'));
});
test('the missing side: the equation of Pythagoras for this very triangle', () => {
  for (const c of [...by(sample(SP.makeDeck, seeded(5), 900)), ...by(sample(GL.makeDeck, seeded(6), 900))]) {
    const s = c.eqSpec, [a, b] = s.known, miss = c.miss, R = rightAt(c.fig), hyp = !miss.includes(R);
    assert.equal(valueOfX(s), c.ans); assert.equal(s.kind, hyp ? 'hyp' : 'leg'); assert.equal(s.name, miss);
    for (const v of s.known) assert.ok(c.fig.sides.some((x) => [x.a, x.b].sort().join('') !== miss && printed(c.fig, [x.a, x.b].sort().join('')) === String(v)));
    const eqs = hyp ? [`${a}²+${b}²=x²`, `x²=${a}²+${b}²`, `x²-${a}²=${b}²`] : [`x²+${a}²=${b}²`, `${b}²-${a}²=x²`, `${a}²=${b}²-x²`], sol = (c.solved1.join ? c.solved1 : c.solved2)[0].replace(/\[|\]/g, '').replace(/\^2/g, '²');
    for (const e of [...eqs, sol, sol.replace(/x/, miss)]) { const r = checkEq(s, e); assert.ok(!r.note && !r.msg, `${e} ${JSON.stringify(r)}`); }
    for (const e of [`${a}+${b}=x`, `${a}²+${b}²=x`, hyp ? `x²+${a}²=${b}²` : `${a}²+${b}²=x²`]) { const r = checkEq(s, e); assert.ok(r.note || r.msg, e); }
  }
});
