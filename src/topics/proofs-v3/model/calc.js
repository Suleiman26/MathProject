/* Proofs v3: a calculation question ("חשבו את ∢ACD"). Pure (no React): the screen is ../Calc.jsx, the checks run in
   content/content.test.mjs. The schema is written at the top of ../Calc.jsx.

   This file: read the typed number · is it right · the one calm sentence for a wrong number · the parts hint 1 lights ·
   the tool of hint 2 · the numbers written on the drawing · a new drawing of the same question (לבד, "one more similar") ·
   an exam written as parts (`parts:[{ label:'א', goal, rows }, { label:'ב', kind:'num', … }]`) cut into the screens
   that show it. */
import { text, relabel, partsOf, angPart, termText } from './claims.js';
import { turned, renamed } from './figure.js';

export const TOL = 0.01;                          // a typed number this close to the answer is right (rounded decimals)
export const UNITS = ['°', ''];
export const isCalc = (x) => !!x && x.kind === 'num';

/** The number the student typed, or null: "120", "7.5", "7,5", " 120° ", "15/2", "-3". */
export function parseNum(s) {
  if (s == null) return null;
  const t = String(s).replace(/[°\s‎‏]/g, '').replace(/,/g, '.').replace(/[−–]/g, '-');
  if (/^-?\d+(\.\d+)?$/.test(t) || /^-?\.\d+$/.test(t)) return Number(t);
  const f = t.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (f && Number(f[2]) !== 0) return Number(f[1]) / Number(f[2]);
  return null;
}
export const isRight = (q, x) => x != null && Math.abs(x - q.answer) < TOL;
/** The answer as it is written ("120°", "7.5"). */
export const answerText = (q) => `${String(+q.answer.toFixed(4))}${q.unit || ''}`;

/** The given facts of a question: its own, and in an exam part the exam's too (the caller merges them). */
export const factsOf = (q) => q.facts || [];
/** What the drawing marks: `marks` when written, else the given facts. */
export const marksOfCalc = (q) => q.marks || factsOf(q);

const num = (x) => +(+x).toFixed(4);
/** Wrong numbers → ONE calm sentence. The author's `wrong: { '60': 'sentence' }` first; else a number from the given
    ("את זה כבר יודעים"); else the general sentence. Not a number at all → how to write one. */
export function wrongOf(q, typed) {
  const x = parseNum(typed);
  if (x == null) return { kind: 'nan', text: 'כותבים רק מספר, למשל 40.' };
  const w = q.wrong || {};
  const hit = Object.keys(w).find((k) => Math.abs(Number(k) - x) < TOL);
  if (hit) return { kind: 'author', text: w[hit] };
  const known = factsOf(q).filter((f) => f.k === 'val').map((f) => num(f.v));
  if (known.some((v) => Math.abs(v - x) < TOL)) return { kind: 'given', text: 'את המספר הזה כבר יודעים — הוא כתוב בנתון. מה צריך לחשב?' };
  return { kind: 'calc', text: 'עוד לא. בדקו שוב את החישוב — או בקשו רמז.' };
}

/** Hint 1: the parts to light up ({ kind, part } like lookOf) — the author's `look` names, else `of` and the given. */
export function lookOfCalc(q, fig = q.fig) {
  const names = q.look;
  if (names && names.length) return names.map((n) => (n.startsWith('△') ? { kind: 'tri', part: [...n.slice(1)] } : n.startsWith('∢') ? { kind: 'ang', part: angPart(fig, n) } : { kind: 'seg', part: n }));
  const out = [];
  for (const c of [...factsOf(q).filter((f) => f.k === 'val'), ...(q.of ? [{ k: 'val', x: q.of, v: 0 }] : [])]) { try { out.push(...partsOf(c, fig)); } catch { /* not on the drawing */ } }
  return out;
}
/** Hint 1's question. */
export const askOfCalc = (q) => q.lookAsk || (q.of ? `מה כבר ידוע על החלקים המודגשים, ואיך הם קשורים ל־${termText(q.of)}?` : 'מה כבר ידוע על החלקים המודגשים?');
/** Hint 2's tool: the author's `tool`, else the first step whose reason is not "נתון". */
export function toolOfCalc(q) {
  if (q.tool) return q.tool;
  const s = (q.steps || []).find((x) => x.reason && x.reason !== 'given');
  return s ? s.reason : null;
}

/** The numbers written on the drawing: every `val` of the marks ("50°" in its angle, "6" on its side), and "?" on the
    term asked. → [{ kind:'ang'|'seg', part, text, ask }] (angles as { v, r }, segments as names). */
export function valuesOfCalc(q, fig = q.fig, { solved = false } = {}) {
  const out = [];
  const add = (x, t, ask) => {
    try {
      if (x.t === 'ang') out.push({ kind: 'ang', part: angPart(fig, x.p), text: t, ask });
      else if (x.t === 'seg') out.push({ kind: 'seg', part: x.p, text: t, ask });
      else if (x.t === 'area') out.push({ kind: 'area', part: [...x.p], text: t, ask });
    } catch { /* not on the drawing */ }
  };
  for (const c of marksOfCalc(q)) if (c.k === 'val' && !(c.x.t === 'ang' && c.v === 90)) add(c.x, `${c.x.t === 'area' ? 'S = ' : ''}${num(c.v)}${c.u || ''}`, false);
  if (q.of) add(q.of, solved ? answerText(q) : '?', !solved);
  return out;
}

/* ── one more similar question (לבד): turned, maybe mirrored, other letters — the numbers stay ───────────────── */
const POOL = 'ABCDEFGHKLMNOPRST';
export function calcVariant(q, k = 1, deg = 0, flip = false) {
  const letters = Object.keys(q.fig.points);
  const pool = [...[...POOL].filter((c) => !letters.includes(c)), ...letters];
  const map = {};
  letters.forEach((c, i) => { map[c] = pool[(i + k * 3) % pool.length]; });
  if (new Set(Object.values(map)).size !== letters.length) letters.forEach((c, i) => { map[c] = pool[i]; });
  const rl = (c) => (c ? relabel(c, map) : c);
  const rs = (s) => (typeof s === 'string' ? s.replace(/[A-Z]/g, (c) => map[c] || c) : s);
  const rt = (x) => (x && typeof x === 'object' ? { ...x, p: rs(x.p) } : x);
  return {
    ...q, id: `${q.id}~${k}`, fig: renamed(turned(q.fig, deg, flip), map), given: rs(q.given), ask: rs(q.ask), lookAsk: rs(q.lookAsk),
    of: rt(q.of), facts: q.facts && q.facts.map(rl), marks: q.marks && q.marks.map(rl), look: q.look && q.look.map(rs),
    wrong: q.wrong && Object.fromEntries(Object.entries(q.wrong).map(([a, b]) => [a, rs(b)])),
    steps: (q.steps || []).map((s) => ({ ...s, text: rs(s.text), claim: rl(s.claim) })),
  };
}

/* ── an exam as parts ───────────────────────────────────────────────────── */
/**
 * The screens of an exam / master question, in order:
 *   [{ kind:'proof', problem, labels:['סעיף א', …] }  — one proof board for the proof parts (they are next to each other)
 *    { kind:'num', q, label:'סעיף ב' }]               — one calculation screen per calc part
 * An exam written the old way (`stages`) is one proof screen. A calc part gets the exam's drawing and given; its own
 * `given` / `facts` are added ("נתון גם: …").
 */
export function examParts(p) {
  if (!p.parts) return [{ kind: 'proof', problem: p, labels: (p.stages || [{ title: null }]).map((s) => s.title).filter(Boolean) }];
  const out = [];
  let proof = null;
  for (const pt of p.parts) {
    const label = `סעיף ${pt.label}`;
    if (isCalc(pt)) {
      proof = null;
      out.push({
        kind: 'num', label,
        q: { ...pt, id: pt.id || `${p.id}-${pt.label}`, fig: pt.fig || p.fig, given: pt.given ? `${p.given} נתון גם: ${pt.given}` : p.given, facts: [...(p.facts || []), ...(pt.facts || [])], marks: pt.marks || [...(p.marks || p.facts || []), ...(pt.facts || [])] },
      });
      continue;
    }
    if (!proof) {
      proof = { kind: 'proof', labels: [], problem: { id: p.id, fig: p.fig, given: p.given, facts: p.facts || [], plan: p.plan, dir: p.dir, stages: [] } };
      out.push(proof);
    }
    proof.labels.push(label);
    proof.problem.stages.push({ title: label, goal: pt.goal, rows: pt.rows, ...(pt.dir ? { dir: pt.dir } : {}) });
    proof.problem.goal = pt.goal;
  }
  return out;
}
/** The part labels of an exam (the result card: "סעיף א ✓ · סעיף ב ✓"). */
export const examLabels = (p) => examParts(p).flatMap((s) => (s.kind === 'proof' ? s.labels : [s.label]));
/** A short line for a finished part ("סעיף א ✓ △ABD ≅ △CDB"): the goal of a proof part, the answer of a calc part. */
export const partDone = (seg) => (seg.kind === 'proof' ? seg.problem.stages.map((s) => ({ label: s.title, text: text(s.goal) })) : [{ label: seg.label, text: seg.q.of ? `${termText(seg.q.of)} = ${answerText(seg.q)}` : answerText(seg.q) }]);
