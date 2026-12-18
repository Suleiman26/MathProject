/* node --test src/topics/equation-solver/whereFrom.test.mjs  (qtypes es-5-2-f) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { make, deck, checkPlaces, checkX, win, storyText, eqText, FAMS, ASK, TEXT } from './whereFrom.js';
import { seeded } from '../new/core.js';

const N = 6000;
const all = (() => { const r = seeded(5); return Array.from({ length: N }, (_, i) => make(r, { fam: FAMS[i % FAMS.length] })); })();
const clean = (s) => {
  assert.ok(!/undefined|NaN|null|Infinity/.test(s), s);
  assert.ok(!/ {2}/.test(s), `double space: ${s}`);
  assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
  assert.ok(!/\]\]\./.test(s), `full stop after math: ${s}`);
};
/* an independent reader: the value of one side "3x + 12", "x + (x + 5)", "40 + 15x" at x */
function val(expr, x) {
  const js = expr.replace(/(\d)x/g, '$1*x').replace(/\bx\b/g, `(${x})`).replace(/−/g, '-');
  return Function(`return (${js});`)();
}

test('equations: one whole positive root, every part on a phrase, the story holds every number', () => {
  for (const ex of all) {
    const [l, r] = ex.eq.split(' = ');
    assert.equal(val(l, ex.x), val(r, ex.x), ex.eq);
    assert.notEqual(val(l, ex.x + 1) - val(r, ex.x + 1), 0, 'one root only');
    assert.ok(Number.isInteger(ex.x) && ex.x > 0);
    assert.equal(ex.A * ex.x + ex.B, ex.C * ex.x + ex.D);
    const used = ex.parts.map((p) => p.ph);
    assert.equal(new Set(used).size, used.length);
    const pills = ex.story.filter((s) => typeof s !== 'string').map((s) => s.p).sort();
    assert.deepEqual(pills, ex.phrases.map((_, i) => i));
    assert.equal(ex.phrases.length, ex.parts.length + (ex.decoy === null ? 0 : 1));
    const st = storyText(ex);
    for (const p of ex.parts) if (/^\d+$/.test(p.s)) assert.ok(st.includes(p.s), `${p.s} not in ${st}`);
    assert.ok(ex.phrases.every((ph) => ph.replace(/\[\[x\]\]/g, 'x').length <= 26), `phrase too long: ${ex.phrases}`);
    [st, ...ex.parts.map((p) => p.why), ex.meaning, ...ex.solve, win(ex), ex.decoyWhy || ''].forEach(clean);
  }
});

test('deck: the idea\'s example first, frames rotate, no story twice within 10', () => {
  const d = deck(seeded(2));
  const first = d();
  assert.equal(first.eq, '3x + 12 = 87');
  assert.equal(storyText(first), 'כרטיס אחד עולה [[x]] שקלים. קנו שלושה כרטיסים ושילמו גם 12 שקלים דמי משלוח. שילמו בסך הכול 87 שקלים.');
  let prev = first.fam, same = 0;
  const keys = [];
  for (let i = 0; i < 600; i++) { const ex = d(); if (ex.fam === prev) same += 1; prev = ex.fam; keys.push(ex.key); }
  assert.equal(same, 0);
  let rep = 0; for (let i = 1; i < keys.length; i++) if (keys.slice(Math.max(0, i - 10), i).includes(keys[i])) rep += 1;
  assert.ok(rep < 6, `repeats ${rep}`);
});

test('step 1: right places, missing, wrong lines (one per wrong part), decoy line', () => {
  for (const ex of all.slice(0, 1200)) {
    const right = ex.parts.map((p) => p.ph);
    assert.ok(checkPlaces(ex, right).ok);
    assert.ok(checkPlaces(ex, right.map((p, i) => (i ? p : null))).format);
    const sw = right.slice(); [sw[0], sw[1]] = [sw[1], sw[0]];
    const r = checkPlaces(ex, sw);
    assert.ok(!r.ok && r.lines.length === 2 && r.msg === TEXT.wrong(2));
    r.lines.forEach(clean);
    for (const ln of r.lines) for (const p of ex.phrases) assert.ok(!ln.includes(p) || p.includes('[[x]]'), 'a reason names the right phrase');
    if (ex.decoy !== null) {
      const dc = right.slice(); dc[0] = ex.decoy;
      const q = checkPlaces(ex, dc);
      assert.ok(q.lines[0].includes('רק אומרות מה זה'));
    }
  }
});

/* the surface rules a student could use without reading; each places one card and wins if all is right */
function play(ex, rule, r) {
  const n = ex.parts.length, P = ex.phrases.length;
  const at = Array(n).fill(null), taken = new Set();
  const digits = (s) => (s.replace(/\[\[x\]\]/g, '').match(/\d+/g) || []);
  const pick = (cands) => { const c = cands.filter((j) => !taken.has(j)); return c.length ? c[Math.floor(r() * c.length)] : null; };
  const order = [];
  ex.story.forEach((s) => { if (typeof s !== 'string') order.push(s.p); });
  for (let i = 0; i < n; i++) {
    const s = ex.parts[i].s;
    let j = null;
    if (rule === 'digits') { const d = s.match(/\d+/g) || []; j = pick([...Array(P).keys()].filter((k) => d.some((x) => digits(ex.phrases[k]).includes(x)))); }
    if (rule === 'x' && /x/.test(s)) j = pick([...Array(P).keys()].filter((k) => ex.phrases[k].includes('[[x]]')));
    if (rule === 'smart') {
      if (s === 'x') j = pick([...Array(P).keys()].filter((k) => ex.phrases[k].includes('[[x]]')));
      else { const d = s.match(/\d+/g) || []; j = pick([...Array(P).keys()].filter((k) => d.some((x) => digits(ex.phrases[k]).includes(x)))); }
    }
    if (rule === 'order') j = order.filter((k) => !taken.has(k))[0];
    if (j === null) j = pick([...Array(P).keys()]);
    at[i] = j; taken.add(j);
  }
  return checkPlaces(ex, at).ok;
}

test('anti-guessing: no surface rule wins far above chance', () => {
  const r = seeded(13);
  const rate = (rule) => all.filter((ex) => play(ex, rule, r)).length / all.length;
  const res = { chance: rate('chance'), digits: rate('digits'), x: rate('x'), order: rate('order'), smart: rate('smart') };
  console.log('whole card right in one try:', JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, Math.round(v * 100) / 100]))));
  assert.ok(res.chance < 0.15);
  assert.ok(res.digits <= 0.6, `digits ${res.digits}`);
  assert.ok(res.x <= 0.6, `x ${res.x}`);
  assert.ok(res.order <= 0.6, `order ${res.order}`);
});

test('step 2: right, format, every slip, the check line is true, never the answer', () => {
  for (const ex of all.slice(0, 3000)) {
    assert.ok(checkX(String(ex.x), ex).ok);
    assert.ok(checkX('', ex).format && checkX('x=3', ex).format);
    const tries = [...ex.slips.map(([v]) => v), ex.x + 1, ex.x - 1, 0, -2, ex.x * 2, ex.D, 2.5];
    for (const v of tries) {
      if (!Number.isFinite(v) || Math.abs(v - ex.x) < 1e-9) continue;
      const res = checkX(String(Math.round(v * 1000) / 1000), ex);
      assert.ok(!res.ok && !res.format, `${v}`);
      clean(res.msg);
      assert.ok(!res.msg.includes(`x = ${ex.x}]]`), `answer shown: ${res.msg}`);
      // every "a = b" with numbers only inside the message is true
      for (const m of res.msg.matchAll(/\[\[([^\]]*)\]\]/g)) {
        const parts = m[1].split(' = ');
        if (parts.length < 2 || /[a-wyz]/.test(m[1])) continue;
        if (/x/.test(m[1])) continue;
        const vals = parts.map((p) => Function(`return (${p.replace(/\*/g, '*').replace(/−/g, '-')});`)());
        for (const q of vals) assert.ok(Math.abs(q - vals[0]) < 1e-9, `false equation: ${m[1]}`);
      }
    }
  }
});

test('texts', () => { clean(ASK); Object.values(TEXT).forEach((t) => clean(typeof t === 'function' ? t(2) : t)); assert.equal(eqText(all[0]), all[0].eq); });

test('age stories are real ages: the parent ≥ 24 and ≥ 18 years older, total ≤ 80 (every generated card)', () => {
  const r = seeded(21);
  let n = 0;
  for (let i = 0; i < 20000; i++) {
    const ex = make(r);
    if (ex.fam !== 'ageTimes') continue;
    n += 1;
    const k = ex.A - 1;
    assert.ok(k * ex.x >= 24 && (k - 1) * ex.x >= 18 && ex.D <= 80, `child ${ex.x}, parent ${k * ex.x}`);
  }
  assert.ok(n > 1000, `ageTimes cards ${n}`);
});

test('consecutive numbers, second wording reads naturally', () => {
  const ex = make(seeded(2), { fam: 'consec', v: 2, x: 27 });
  assert.equal(storyText(ex), 'הגדול, האמצעי והקטן, שהוא [[x]], הם שלושה מספרים עוקבים, וסכומם 84.');
});

