/* node --test src/topics/new/new.test.mjs
   The "חדש" module (board #84): every chapter keeps the contract, and every generator is
   run thousands of times: the question must be well-formed, its own independent verify()
   must agree with the answer, and the answer checker must accept exactly the right answers.
   Since 2026-11-21 most chapters live in real topics (./placed.js): they are all still tested
   here, and the last tests check that every chapter is in exactly one place. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import CHAPTERS, { ALL } from './chapters/index.js';
import { PLACED } from './placed.js';
import STATISTICS from '../statistics/chapters.js';
import SYSTEMS from '../systems/chapters.js';
import wordProblems, { wordsLinear, wordsQuadratic } from './chapters/equations/word-problems.js';
import frequency, { VARS, KINDS } from './chapters/data/frequency.js';
import central, { PARTS, SUBS, MEAN_TABLES, MODE_QUANT, MODE_NOMINAL, PICS } from './chapters/data/central.js';
import { PIC_KINDS, PIC_KIND_IDS, picCats, picName } from './pic-kinds.js';
import { checkRoots, checkMark, checkWrite, expectedMark, shapeOf as qShape, SIGNS, writeStr } from './quad-work.js';
import { checkDrag, dragMsg } from './drag-work.js';
import { checkExpand, checkCombine, termsText } from './expand-work.js';
import parabolaShifts, { SUBS as SHIFT_SUBS } from './chapters/equations/parabola-shifts.js';
import { seeded, makeR, validate, validateChapter, boxesOf, checkAll, checkBox, parseNum, num, fracStr, poly, sum, deck, choiceGroups, partGens } from './core.js';

const RUNS = Number(process.env.RUNS || 3000);

/* a quadratic inequality step by step (board #118): each step accepts exactly the right answer */
function checkQuadSteps(q) {
  const qd = q.quad, J = JSON.stringify(q);
  assert.equal(checkRoots(qd, String(qd.r2), String(qd.r1), parseNum), 'ok', `roots in any order: ${J}`);
  assert.equal(checkRoots(qd, String(qd.r1), String(qd.r2 + 1), parseNum), 'err', J);
  assert.equal(checkRoots(qd, String(-qd.r1), String(-qd.r2), parseNum), qd.r1 === -qd.r2 ? 'ok' : 'err', J);
  const m = expectedMark(qd), f = { r1: m.filled, r2: m.filled };
  assert.equal(checkMark(qd, { parts: m.parts, filled: f }), 'ok', J);
  assert.equal(checkMark(qd, { parts: [], filled: f }), 'empty', J);
  const other = m.parts.length === 1 ? ['left', 'right'] : ['mid'];
  assert.equal(checkMark(qd, { parts: other, filled: f }), 'parts', J);
  assert.equal(checkMark(qd, { parts: [...m.parts, ...other], filled: f }), 'parts', J);
  assert.equal(checkMark(qd, { parts: m.parts, filled: { r1: !m.filled, r2: m.filled } }), 'filled', J);
  const shape = qShape(qd.A, qd.op), strict = qd.op.length === 1;
  const sg = SIGNS[shape].map((opts) => opts[strict ? 0 : 1]), bad = SIGNS[shape].map((opts) => opts[strict ? 1 : 0]);
  const right = { shape, a: String(qd.r1), b: String(qd.r2), s1: sg[0], s2: sg[1] };
  assert.equal(checkWrite(qd, right, parseNum), 'ok', J);
  assert.ok(q.steps[q.steps.length - 1].includes(writeStr({ ...right, s1: sg[0], s2: sg[1] }).replace(/ או /, ']] או [[')), `the solution step shows the accepted answer: ${J}`);
  assert.equal(checkWrite(qd, { ...right, shape: shape === 'in' ? 'out' : 'in' }, parseNum), 'shape', J);
  assert.equal(checkWrite(qd, { ...right, a: right.b, b: right.a }, parseNum), 'order', J);
  assert.equal(checkWrite(qd, { ...right, b: String(qd.r2 + 1) }, parseNum), 'numbers', J);
  assert.equal(checkWrite(qd, { ...right, s1: bad[0] }, parseNum), 'signs', J);
  assert.equal(checkWrite(qd, { ...right, s2: null }, parseNum), 'missing', J);
}

/* opening brackets in two written steps (board #175): step 1 accepts exactly the opened terms in any order (also typed
   with x² and a real minus), and refuses them collected (a note), with a sign flipped or with a term missing (mistakes);
   step 2 accepts the collected answer in any order and refuses it uncollected (a note) or with a wrong coefficient */
function checkExpandSteps(q, R) {
  const { terms, result } = q.expand, J = JSON.stringify(q);
  const typed = (ts) => termsText(ts).replace(/\^2/g, '²').replace(/-/g, '−');
  assert.equal(checkExpand(termsText(terms), terms).ok, true, `step 1 as written: ${J}`);
  assert.equal(checkExpand(typed(R.shuffle(terms)), terms).ok, true, `step 1 in another order: ${J}`);
  const collected = [2, 1, 0].map((p, i) => [result[i], p]).filter(([c]) => c !== 0);
  const r1 = checkExpand(termsText(collected), terms);
  assert.ok(!r1.ok && r1.format && /כבר כינסתם/.test(r1.msg), `step 1 already collected is a note: ${J}`);
  const i = R.int(0, terms.length - 1);
  const flipped = terms.map((t, k) => (k === i ? [-t[0], t[1]] : t));
  const r2 = checkExpand(termsText(flipped), terms);
  assert.ok(!r2.ok && !r2.format, `a flipped sign is a mistake: ${J}`);
  const r5 = checkExpand(termsText(terms.filter((_, k) => k !== i)), terms);
  assert.ok(!r5.ok && !r5.format, `a missing term is a mistake: ${J}`);
  assert.equal(checkCombine(termsText(collected), result).ok, true, `step 2: ${J}`);
  assert.equal(checkCombine(typed(R.shuffle(collected)), result).ok, true, `step 2 in another order: ${J}`);
  const r3 = checkCombine(termsText(terms), result);
  assert.ok(!r3.ok && r3.format, `step 2 not collected is a note: ${J}`);
  const off = collected.map(([c, p], k) => (k === collected.length - 1 ? [c + 1, p] : [c, p]));
  const r4 = checkCombine(termsText(off), result);
  assert.ok(!r4.ok && !r4.format, `step 2 with a wrong number is a mistake: ${J}`);
}

/* drag the parabola (board #139): only the target is right, the start says "move it", every other
   place gets a message that names what is off (and never a wrong direction word) */
function checkDragSteps(q) {
  const dr = q.drag, J = JSON.stringify(q);
  assert.equal(checkDrag(dr, dr.to).code, 'ok', J);
  assert.equal(checkDrag(dr, dr.from).code, 'none', J);
  assert.ok(dragMsg(dr, checkDrag(dr, dr.from)).warn, J);
  const [h0, k0] = dr.from, [h1, k1] = dr.to;
  for (let h = dr.x[0] + 1; h <= dr.x[1] - 1; h++) for (let k = dr.y[0] + 1; k <= dr.y[1] - 1; k++) {
    if (dr.axis === 'y' && h !== h0) continue;
    if (dr.axis === 'x' && k !== k0) continue;
    const r = checkDrag(dr, [h, k]);
    if ((h === h1 && k === k1) || (h === h0 && k === k0)) continue;
    assert.equal(r.code, 'err', J);
    const m = dragMsg(dr, r).err;
    assert.ok(m && m.length > 10, J);
    // moved the wrong way up / down: the message says so with both words
    if (Math.sign(k - k0) === -Math.sign(k1 - k0) && k1 !== k0) assert.ok(m.includes(`הזזתם ${k > k0 ? 'למעלה' : 'למטה'} במקום ${k1 > k0 ? 'למעלה' : 'למטה'}`), `${m} ${J}`);
    if (Math.sign(h - h0) === -Math.sign(h1 - h0) && h1 !== h0) assert.ok(m.includes(`הזזתם ${h > h0 ? 'ימינה' : 'שמאלה'} במקום ${h1 > h0 ? 'ימינה' : 'שמאלה'}`), `${m} ${J}`);
  }
}

test('helpers', () => {
  assert.equal(num(-3), '-3'); assert.equal(num(0.1 + 0.2), '0.3');
  assert.equal(fracStr(6, 8), '{3|4}'); assert.equal(fracStr(-4, 2), '-2'); assert.equal(fracStr(1, -2), '-{1|2}');
  assert.equal(poly([1, -5, 6]), 'x^2 - 5x + 6'); assert.equal(poly([-1, 0, 4]), '-x^2 + 4'); assert.equal(sum([[0, 'x'], [0, '']]), '0');
  assert.equal(parseNum('−3'), -3); assert.equal(parseNum('2,5'), 2.5); assert.equal(parseNum('2x'), null); assert.equal(parseNum(''), null);
  assert.equal(checkBox({ ans: 5 }, '5').ok, true); assert.equal(checkBox({ ans: 5 }, '6').ok, false);
  assert.equal(checkBox({ ans: 3.14, tol: 0.01 }, '3.142').ok, true);
  assert.equal(checkBox({ frac: [1, 2] }, ['2', '4']).ok, true); assert.equal(checkBox({ frac: [1, 2] }, ['2', '3']).ok, false);
  assert.equal(checkBox({ frac: [1, 2], reduced: true }, ['2', '4']).format, true);
  assert.equal(checkBox({ frac: [1, 2] }, ['1', '0']).format, true);
  const q = { rows: [{ parts: [{ ans: 2 }, { ans: 3 }] }], swap: [[[0], [1]]] };
  assert.equal(checkAll(q, ['3', '2']).solved, true); assert.equal(checkAll(q, ['3', '3']).solved, false);
  const pts = { rows: [{ parts: [{ ans: 1 }, { ans: 2 }] }, { parts: [{ ans: 3 }, { ans: 4 }] }], swap: [[[0, 1], [2, 3]]] };
  assert.equal(checkAll(pts, ['3', '4', '1', '2']).solved, true); assert.equal(checkAll(pts, ['1', '4', '3', '2']).solved, false);
});

test('chapters: unique ids and names', () => {
  assert.equal(ALL.length, 22);
  assert.equal(new Set(ALL.map((c) => c.id)).size, ALL.length);
  assert.equal(new Set(ALL.map((c) => c.name)).size, ALL.length);
});

for (const ch of ALL) {
  test(`chapter ${ch.id}: contract`, () => { assert.deepEqual(validateChapter(ch), []); });
  for (const g of ch.gens) {
    test(`chapter ${ch.id} / ${g.id}: ${RUNS} questions`, () => {
      const R = makeR(seeded(12345));
      const seen = new Set();
      for (let i = 0; i < RUNS; i++) {
        const q = g.make(R);
        const errs = validate(q);
        assert.deepEqual(errs, [], `${JSON.stringify(q)}`);
        const v = g.verify(q);
        assert.equal(v, true, `verify: ${v}\n${JSON.stringify(q)}`);
        if (q.rows) {
          const boxes = boxesOf(q);
          const right = boxes.map((b) => ('frac' in b ? [String(b.frac[0]), String(b.frac[1])] : String(b.ans)));
          assert.equal(checkAll(q, right).solved, true, `the right answer is rejected: ${JSON.stringify(q)}`);
          const wrong = boxes.map((b) => ('frac' in b ? [String(b.frac[0] + b.frac[1]), String(b.frac[1])] : String(b.ans + 1 + (b.tol || 0) * 3)));
          assert.equal(checkAll(q, wrong).solved, false, `a wrong answer is accepted: ${JSON.stringify(q)}`);
        }
        if (q.quad) checkQuadSteps(q);
        if (q.drag) checkDragSteps(q);
        if (q.expand) checkExpandSteps(q, R);
        seen.add(q.text + JSON.stringify(q.rows || q.choices || q.quad || q.drag || q.expand) + JSON.stringify(q.fig || ''));
      }
      assert.ok(seen.size >= Math.min(12, RUNS / 10), `only ${seen.size} different questions`);
    });
  }
  test(`chapter ${ch.id}: deck gives every generator`, () => {
    const next = deck(ch, seeded(7)); const got = new Set();
    for (let i = 0; i < ch.gens.length * 3; i++) got.add(next().gen);
    assert.equal(got.size, ch.gens.length);
  });
}

/* board #139: the shifts chapter is shown as three sub-chapters (vertical, horizontal, combined); each one is a
   whole chapter by itself, and together they are exactly the chapter's generators and lesson */
test('parabola shifts: three sub-chapters, in order, that make the whole chapter', () => {
  assert.deepEqual(SHIFT_SUBS.map((s) => s.name), ['הזזה אנכית', 'הזזה אופקית', 'הזזה משולבת']);
  for (const sub of SHIFT_SUBS) {
    assert.deepEqual(validateChapter(sub), [], sub.id);
    assert.ok(sub.lesson.some((c) => c.items.some((it) => it && it.ex != null)), `${sub.id}: a worked example`);
    assert.ok(sub.lesson.some((c) => c.items.some((it) => typeof it === 'string')), `${sub.id}: an explanation`);
  }
  assert.deepEqual(SHIFT_SUBS.flatMap((s) => s.gens.map((g) => g.id)).sort(), parabolaShifts.gens.map((g) => g.id).sort());
  assert.equal(new Set(parabolaShifts.gens.map((g) => g.id)).size, parabolaShifts.gens.length);
  // the first two practise one direction only, with a point question and a drag question each
  const kinds = (sub, gen) => { const R = makeR(seeded(3)); const g = sub.gens.find((x) => x.id === gen); return Array.from({ length: 300 }, () => g.make(R)); };
  for (const q of kinds(SHIFT_SUBS[0], 'v-drag')) assert.equal(q.drag.axis, 'y');
  for (const q of kinds(SHIFT_SUBS[1], 'h-drag')) assert.equal(q.drag.axis, 'x');
  for (const q of kinds(SHIFT_SUBS[2], 'c-drag')) assert.equal(q.drag.axis, 'both');
  // the sign convention, on the real functions: (x − 3)² is the parabola moved RIGHT
  const hq = kinds(SHIFT_SUBS[1], 'h-drag');
  assert.ok(hq.some((q) => q.data.result.includes('(x - ') && q.drag.to[0] > 0) && hq.some((q) => q.data.result.includes('(x + ') && q.drag.to[0] < 0));
  for (const q of hq) { const m = /\(x ([+-]) (\d+)\)/.exec(q.data.result); if (m) assert.equal(q.drag.to[0], (m[1] === '-' ? 1 : -1) * Number(m[2]), q.data.result); }
  // board #140: every sub-chapter's drag also starts with the turning point OFF the y-axis (e.g. y = (x − 2)² + 1)
  for (const [sub, gen] of [[SHIFT_SUBS[0], 'v-drag'], [SHIFT_SUBS[1], 'h-drag'], [SHIFT_SUBS[2], 'c-drag']]) {
    const qs = kinds(sub, gen), off = qs.filter((q) => q.drag.from[0] !== 0);
    assert.ok(off.length > qs.length / 2 && off.length < qs.length, `${gen}: ${off.length} of ${qs.length} start off the y-axis`);
    assert.ok(off.some((q) => q.drag.from[1] !== 0), `${gen}: some start off both axes`);
  }
});

/* board #140 (Sulaiman): the vertex is taught only in chapters 4–5, so nothing a student reads in this chapter
   (explanations, worked examples, questions, hints, solutions, options, the drag feedback) says "קודקוד" */
test('parabola shifts: no "vertex" word anywhere a student reads', () => {
  const words = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(words) : v && typeof v === 'object' ? Object.values(v).flatMap(words) : []);
  const all = [parabolaShifts.about, ...SHIFT_SUBS.flatMap((s) => [s.name, s.about, ...s.parts.map((p) => p.name)]), ...words(parabolaShifts.lesson)];
  const R = makeR(seeded(140));
  for (const g of parabolaShifts.gens) for (let i = 0; i < 400; i++) {
    const q = g.make(R);
    all.push(...words({ tag: q.tag, text: q.text, hint: q.hint, steps: q.steps, rows: q.rows, choices: q.choices, fig: q.fig }));
    if (q.drag) {
      all.push(dragMsg(q.drag, checkDrag(q.drag, q.drag.from)).warn);
      const [h, k] = q.drag.from, r = checkDrag(q.drag, [h + (q.drag.axis === 'y' ? 0 : 1), k + (q.drag.axis === 'x' ? 0 : 1)]);
      if (r.code === 'err') all.push(dragMsg(q.drag, r).err);
    }
  }
  const bad = all.filter((s) => /קודקוד/.test(s));
  assert.deepEqual(bad.slice(0, 3), []);
});

/* the word problems live in two topics (board #84): the two halves together are the whole chapter */
test('word problems: the linear and the quadratic half make the whole chapter', () => {
  for (const half of [wordsLinear, wordsQuadratic]) assert.deepEqual(validateChapter(half), []);
  assert.deepEqual([...wordsLinear.gens, ...wordsQuadratic.gens].map((g) => g.id).sort(), wordProblems.gens.map((g) => g.id).sort());
  assert.ok(wordsQuadratic.gens.every((g) => g.id === 'quadratic-story'));
  assert.ok(wordsLinear.lesson.every((card) => !wordsQuadratic.lesson.slice(1).includes(card)));
  // every card is in one of the halves, in order; "what is a word problem" (board #189) opens the linear one only
  assert.deepEqual(wordProblems.lesson.filter((c) => wordsLinear.lesson.includes(c) || wordsQuadratic.lesson.includes(c)), wordProblems.lesson);
  const four = 'ארבעה שלבים לכל שאלה';
  assert.deepEqual(wordsLinear.lesson.slice(0, 2).map((c) => c.t), ['מהי שאלה מילולית?', four]);
  assert.equal(wordsQuadratic.lesson[0].t, four);
});

test('home list of chapters (src/home/chapters.js, chapterInfo.js) matches the chapter buttons', async () => {
  const { CHAPTERS: HOME } = await import('../../home/chapters.js');
  const { CHAPTER_INFO } = await import('../../home/chapterInfo.js');
  for (const [slug, list] of [['new', CHAPTERS], ['statistics', STATISTICS]]) {
    const names = list.map((c, i) => `${i + 1}. ${c.name}`);
    assert.deepEqual(HOME[slug], names, slug);
    assert.deepEqual(Object.keys(CHAPTER_INFO[slug]), names, slug);
  }
  assert.deepEqual(HOME.systems, []);   // one chapter: no chapter buttons
  assert.equal(SYSTEMS.length, 1);
});

test('every chapter is in exactly one place: the "חדש" module or a real topic (placed.js)', async () => {
  const { CHAPTERS: HOME } = await import('../../home/chapters.js');
  const { CHAPTER_INFO } = await import('../../home/chapterInfo.js');
  const placed = new Set(PLACED.map((p) => p.id));
  for (const c of ALL) assert.equal(placed.has(c.id) + CHAPTERS.includes(c), 1, c.id);
  assert.deepEqual(STATISTICS.map((c) => c.id), PLACED.filter((p) => p.topic === 'statistics').map((p) => p.id));
  for (const p of PLACED) {
    assert.ok(ALL.some((c) => c.id === p.id), `${p.id}: no such chapter`);
    if (p.chapter) {
      assert.ok((HOME[p.topic] || []).includes(p.chapter), `${p.topic}: no chapter button "${p.chapter}" in src/home/chapters.js`);
      assert.ok(CHAPTER_INFO[p.topic] && CHAPTER_INFO[p.topic][p.chapter], `${p.topic}: no line for "${p.chapter}" in chapterInfo.js`);
    } else assert.deepEqual(HOME[p.topic], [], `${p.topic}: a one-chapter topic has no chapter buttons`);
    // the topic's page really shows it: its code imports the chapter's file and has the button text
    const dir = new URL(`../${p.topic}/`, import.meta.url);
    const code = ['Topic.jsx', 'chapters.js'].map((f) => { try { return readFileSync(new URL(f, dir), 'utf8'); } catch (e) { return ''; } }).join('\n');
    assert.ok(code.includes(`/${p.id}.js'`), `${p.topic} does not import ${p.id}.js`);
    if (p.chapter && p.topic !== 'statistics') {
      const label = p.chapter.replace(/^\d+(\.| —) /, '');
      assert.ok(code.includes(label), `${p.topic}: no button "${label}"`);
    }
  }
});

/* board #102: "what is the variable, and is it quantitative or nominal" */
test('frequency / variable: a mixed pool, one right answer per question, the kind follows the values', () => {
  const quant = VARS.filter((c) => c.vals.every((x) => typeof x === 'number'));
  const nominal = VARS.filter((c) => c.vals.every((x) => typeof x === 'string'));
  assert.equal(quant.length + nominal.length, VARS.length, 'a context mixes numbers and names');
  assert.ok(quant.length >= 8 && nominal.length >= 8, `${quant.length} quantitative, ${nominal.length} nominal`);
  assert.equal(new Set(VARS.map((c) => c.v)).size, VARS.length, 'two contexts have the same variable');
  for (const c of VARS) {
    assert.ok(['תלמידים', 'ילדים', 'משפחות'].includes(c.who), c.who);
    assert.equal(new Set(c.vals).size, 4, c.v);
  }
  const g = frequency.gens.find((x) => x.id === 'variable');
  const R = makeR(seeded(102)); const seenV = new Set(); const kinds = new Set();
  for (let i = 0; i < 400; i++) {
    const q = g.make(R);
    assert.equal(g.verify(q), true);
    const [a, b] = choiceGroups(q);
    assert.equal(choiceGroups(q).length, 2);
    assert.equal(a.options.length, 4);
    assert.deepEqual(b.options, KINDS);
    // the right option is the survey's variable, and it is not one of the generic wrong answers
    assert.equal(a.options[a.correct], q.data.v);
    assert.ok(a.options.filter((o, k) => k !== a.correct).every((o) => o.includes('נשאלו') || o.startsWith('כמה ')));
    // its kind comes from the values shown in the table
    const numeric = q.fig.rows.every((r) => /^\[\[\d+\]\]$/.test(r[0]));
    assert.equal(b.options[b.correct], numeric ? 'משתנה כמותי' : 'משתנה שמי');
    seenV.add(q.data.v); kinds.add(b.correct);
  }
  assert.equal(seenV.size, VARS.length, 'every context comes up');
  assert.equal(kinds.size, 2);
  // a question with the wrong kind marked, or a second right option, is caught by verify()
  const q = g.make(makeR(seeded(5)));
  const flipped = { ...q, choices: [q.choices[0], { ...q.choices[1], correct: 1 - q.choices[1].correct }] };
  assert.notEqual(g.verify(flipped), true);
  const twoRight = { ...q, choices: [{ ...q.choices[0], options: q.choices[0].options.map((o, k) => (k === (q.choices[0].correct + 1) % 4 ? q.data.v + ' ' : o)) }, q.choices[1]] };
  assert.notEqual(g.verify(twoRight), true);
});

test('validate: several multiple-choice groups on one card (board #102)', () => {
  const base = { tag: 'ת', text: 'ש', steps: ['פ'] };
  assert.deepEqual(validate({ ...base, choices: [{ ask: 'א', options: ['1', '2'], correct: 1 }, { ask: 'ב', options: ['כן', 'לא'], correct: 0 }] }), []);
  assert.ok(validate({ ...base, choices: [{ ask: 'א', options: ['1', '1'], correct: 0 }, { ask: 'ב', options: ['כן', 'לא'], correct: 0 }] }).length > 0);
  assert.ok(validate({ ...base, choices: [{ ask: 'א', options: ['1', '2'], correct: 2 }, { ask: 'ב', options: ['כן', 'לא'], correct: 0 }] }).length > 0);
  assert.ok(validate({ ...base, choices: [{ options: ['1', '2'], correct: 0 }, { ask: 'ב', options: ['כן', 'לא'], correct: 0 }] }).length > 0, 'a group without its question line');
  assert.deepEqual(validate({ ...base, choices: { options: ['1', '2'], correct: 0 } }), []);
});

/* board #105: the statistical-measures chapter, practised in four parts */
test('parseNum: a thousands separator ("12,000") is a whole number, "2,5" and "0,125" stay decimals', () => {
  assert.equal(parseNum('12,000'), 12000); assert.equal(parseNum('1,250,000'), 1250000); assert.equal(parseNum('306,000.5'), 306000.5);
  assert.equal(parseNum('2,5'), 2.5); assert.equal(parseNum('0,125'), 0.125); assert.equal(parseNum('12,00'), 12);
  assert.equal(parseNum('12,0000'), 12); assert.equal(parseNum('1,2,3'), null);
  assert.equal(checkBox({ ans: 12240 }, '12,240').ok, true); assert.equal(checkBox({ ans: 12.24 }, '12,24').ok, true);
});

test('practice parts: the chapter contract checks them, and the deck draws only from the open part', () => {
  assert.deepEqual(central.parts.map((p) => [p.id, p.name]), [['mode', 'שכיח'], ['mean', 'ממוצע'], ['median', 'חציון'], ['range', 'טווח']]);
  assert.equal(central.parts, PARTS);
  // board #132: five sub-chapters, an introduction then each measure with its own explanation and practice,
  // in the order of the parts
  assert.deepEqual(central.subs.map((s) => [s.name, s.part || null]),
    [['הקדמה', null], ['שכיח', 'mode'], ['ממוצע', 'mean'], ['חציון', 'median'], ['טווח', 'range']]);
  assert.equal(central.subs, SUBS);
  assert.deepEqual(validateChapter(central), []);
  // the explanations are the same cards, split differently: every card once, in the lesson order
  assert.deepEqual(central.subs.flatMap((s) => s.lesson), central.lesson);
  assert.deepEqual(central.subs.map((s) => s.lesson.map((c) => c.t)), [['ארבעה מדדים סטטיסטיים'], ['שכיח'],
    ['ממוצע', 'ממוצע מטבלת שכיחויות'], ['חציון'], ['טווח', 'דוגמה מסכמת: כל המדדים יחד']]);
  // the mean sub-chapter teaches and practises the mean of a frequency table
  const meanSub = central.subs.find((s) => s.id === 'mean');
  assert.ok(meanSub.lesson.some((c) => c.items.some((it) => it.ex && it.fig2 && it.fig2.type === 'table')));
  assert.ok(PARTS.find((p) => p.id === 'mean').gens.includes('mean-from-table'));
  const badSubs = (subs) => validateChapter({ ...central, subs });
  assert.ok(badSubs(SUBS.slice(0, 4)).some((e) => e.includes('exactly one sub-chapter')), 'a card and a part left out');
  assert.ok(badSubs([...SUBS, { id: 'x', name: 'x', part: 'nope', lesson: [SUBS[0].lesson[0]] }]).length >= 2, 'unknown part, a card twice');
  assert.ok(badSubs([...SUBS.slice(0, 4), { ...SUBS[4], lesson: [{ t: 'ת', items: ['א'] }] }]).some((e) => e.includes('cards of chapter.lesson')));
  central.parts.forEach((p, i) => {
    const next = deck(central, seeded(i + 1), i), got = new Set();
    for (let k = 0; k < 60; k++) got.add(next().gen);
    assert.deepEqual([...got].sort(), [...p.gens].sort(), p.id);
    assert.deepEqual(partGens(central, i).map((g) => g.id), p.gens);
  });
  assert.equal(partGens(central, null).length, central.gens.length);
  const bad = (parts, lesson = central.lesson) => validateChapter({ ...central, parts, lesson });
  assert.ok(bad(PARTS.slice(0, 3)).some((e) => e.includes('in no part')), 'a generator left out');
  assert.ok(bad([...PARTS.slice(0, 3), { ...PARTS[3], gens: ['mode-range', 'median'] }]).some((e) => e.includes('two parts')));
  assert.ok(bad([...PARTS, { id: 'x', name: 'x', gens: ['nope'] }]).some((e) => e.includes('no generator "nope"')));
  assert.ok(bad(PARTS, [...central.lesson, { t: 'ת', part: 'nope', items: ['א'] }]).some((e) => e.includes('no part "nope"')));
  // a chapter without parts is unchanged: no parts, the deck uses every generator
  assert.ok(ALL.filter((c) => c.id !== 'central').every((c) => c.parts == null));
});

test('mode practice: one mode, every kind of source, numbers and names', () => {
  const R = makeR(seeded(105)); const seen = new Set();
  for (const id of PARTS[0].gens) {
    const g = central.gens.find((x) => x.id === id);
    for (let i = 0; i < 1500; i++) {
      const q = g.make(R);
      assert.equal(g.verify(q), true);
      const kind = q.fig.type === 'pics' ? q.fig.kind : q.rows ? 'number' : 'name';
      seen.add(`${id}:${kind}`);
      if (q.choices) assert.ok(q.choices.options.length >= 3);
      // the number of a number mode is never also the count of the mode (the wrong method must not pass)
      if (q.rows && q.rows[1]) assert.notEqual(q.rows[0].parts[0].ans, q.rows[1].parts[0].ans);
    }
  }
  for (const want of ['mode-table:number', 'mode-table:name', 'mode-bars:number', 'mode-bars:name', 'mode-list:number', 'mode-list:name',
    'mode-picture:shirt', 'mode-picture:car', 'mode-picture:balloon', 'mode-picture:shape']) assert.ok(seen.has(want), want);
  // verify() catches a wrong mode and a tie
  const g = central.gens.find((x) => x.id === 'mode-picture');
  const q = g.make(makeR(seeded(1)));
  assert.notEqual(g.verify({ ...q, choices: { ...q.choices, correct: (q.choices.correct + 1) % q.choices.options.length } }), true);
  const tie = { ...q, text: 'בתמונה [[5]] בלונים.', fig: { ...q.fig, kind: 'balloon', items: ['red', 'blue', 'red', 'green', 'blue'] },
    choices: { options: ['אדום', 'כחול', 'ירוק'], correct: 0 }, data: { n: 5 } };
  assert.equal(g.verify(tie), 'the mode is not unique');
});

test('mean of a frequency table: every context, the answers checked one by one, friendly numbers', () => {
  const g = central.gens.find((x) => x.id === 'mean-from-table');
  const R = makeR(seeded(1050)); const ctxs = new Set(); let salaries = 0;
  for (let i = 0; i < 5000; i++) {
    const q = g.make(R);
    assert.equal(g.verify(q), true);
    ctxs.add(q.text);
    const [count, total, mean] = q.rows.map((r) => r.parts[0].ans);
    // recompute from the table as a student would: the cells as shown
    const cells = q.fig.rows.map(([v, c]) => [parseNum(v.slice(2, -2)), parseNum(c.slice(2, -2))]);
    assert.equal(count, cells.reduce((s, [, c]) => s + c, 0));
    assert.equal(total, cells.reduce((s, [v, c]) => s + v * c, 0));
    assert.ok(Math.abs(mean - total / count) < 1e-9, 'the mean is exact');
    assert.ok(Math.abs(mean * 10 - Math.round(mean * 10)) < 1e-9, 'at most one decimal');
    assert.notEqual(mean, Math.round((total / cells.length) * 10) / 10, 'dividing by the rows would give the same mean');
    if (q.text.includes('משכורות')) {
      salaries++;
      assert.ok(q.fig.rows.every(([v]) => /^\[\[\d{1,2},000\]\]$/.test(v)), 'salaries are written with a thousands separator');
      assert.ok(q.steps.join(' ').includes(',000'));
      // typed with a thousands separator, the answers are accepted
      assert.equal(checkAll(q, [String(count), total.toLocaleString('en-US'), mean.toLocaleString('en-US')]).solved, true);
    }
  }
  assert.equal(new Set([...ctxs].map((t) => t.split('.')[0])).size, MEAN_TABLES.length, 'every context comes up');
  assert.ok(salaries > 300);
});

/* board #110: 20 kinds of pictures, 15 quantitative and 15 nominal variables in the mode tables and charts */
test('mode pictures: 20 kinds, each with its own story, every one comes up, names unique inside a kind', () => {
  assert.equal(PIC_KIND_IDS.length, 20);
  assert.deepEqual(PICS.map((p) => p.kind).sort(), [...PIC_KIND_IDS].sort(), 'one story per kind');
  assert.ok(PIC_KIND_IDS.filter((k) => !PIC_KINDS[k].colors).length >= 6, 'not all of them are colours');
  for (const k of PIC_KIND_IDS) {
    const names = picCats(k).map((c) => picName(k, c));
    assert.ok(names.length >= 4 && new Set(names).size === names.length, k);
  }
  const g = central.gens.find((x) => x.id === 'mode-picture');
  const R = makeR(seeded(110)); const kinds = new Map();
  for (let i = 0; i < 2000; i++) {
    const q = g.make(R);
    assert.equal(g.verify(q), true);
    kinds.set(q.fig.kind, (kinds.get(q.fig.kind) || 0) + 1);
  }
  assert.equal(kinds.size, 20);
  assert.ok(Math.min(...kinds.values()) >= 80, 'the kinds come up evenly (a shuffled bag)');
});

test('mode tables and bar charts: 15 quantitative and 15 nominal variables, all come up, one mode', () => {
  assert.ok(MODE_QUANT.length >= 15 && MODE_NOMINAL.length >= 15, `${MODE_QUANT.length} + ${MODE_NOMINAL.length}`);
  assert.ok(MODE_QUANT.every((c) => c.vals.every((x) => typeof x === 'number')));
  assert.ok(MODE_NOMINAL.every((c) => c.vals.every((x) => typeof x === 'string')));
  const heads = [...MODE_QUANT, ...MODE_NOMINAL].map((c) => c.head);
  assert.equal(new Set(heads).size, heads.length, 'every variable is different');
  for (const c of [...MODE_QUANT, ...MODE_NOMINAL]) {
    assert.ok(c.ask && c.who && c.head, JSON.stringify(c));
    assert.equal(new Set(c.vals).size, 4, c.head);
  }
  for (const id of ['mode-table', 'mode-bars']) {
    const g = central.gens.find((x) => x.id === id);
    const R = makeR(seeded(1100)); const seen = { q: new Set(), n: new Set() };
    for (let i = 0; i < 3000; i++) {
      const q = g.make(R);
      assert.equal(g.verify(q), true);   // verify() recounts the data: exactly one mode
      const head = id === 'mode-table' ? q.fig.head[0] : q.fig.xLabel;
      seen[q.rows ? 'q' : 'n'].add(head);
    }
    assert.equal(seen.q.size, MODE_QUANT.length, `${id}: quantitative variables`);
    assert.equal(seen.n.size, MODE_NOMINAL.length, `${id}: nominal variables`);
  }
});
