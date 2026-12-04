'use client';
/* Proofs v3: the one proof screen (design/proofs-plan/thinking.md §D), top to bottom:
   נתון + צ״ל card (shrinks to one pinned צ״ל line on scroll) · the tool pill · the drawing · "מה עושים עכשיו" ·
   the proof table · the theorem strip (full wording of the active line's reason only) · the feedback line ·
   the thumb zone (chips, a small "רמז", one main button).
   Modes: example (read, one "למה מותר?") · reasons (משלימים Q1: pick the reasons) · last2 (Q2: the last two lines) ·
   alone / exam / master (plan first, then tap the drawing for each claim and pick the reason from the full list,
   lines in any honest order) · chips (לבד with chip banks, after two shown lines).
   Hints: 1 where to look → 2 which tool (opens the card) → 3 show the line. Mistakes: amber, one sentence;
   2nd → hint 2 by itself, 3rd → the line is shown and the proof moves on. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Figure, { idOf } from './Figure.jsx';
import { MathText, Claim, IcBulb, IcNext, IcDown, IcCheck, IcClose, IcPen, TriSign } from './ui.jsx';
import { text, same, eq, seg, ang, cong } from './model/claims.js';
import { justifies } from './model/logic.js';
import { classifyClaim, classifyReason, AFTER } from './model/mistakes.js';
import { GROUPS } from './model/reasons.js';
import { stagesOf, rowsOf, eligible, marksFor, lookOf, whyOf, askOf, planOf, claimChipsOf, reasonChipsOf, THEOREM_OF } from './model/problem.js';
import { segKey, angKey, triKey } from '../proofs/core.js';

const CONG_TH = ['sas', 'asa', 'sss', 'hl'];

/** The full wording of a reason, the two halves in two colours. */
export function Wording({ card, small }) {
  if (!card) return null;
  if (card.if) return <span className={`pv3-word${small ? ' is-small' : ''}`}><span className="pv3-if"><MathText s={card.if} /></span> <span className="pv3-then"><MathText s={card.then} /></span></span>;
  return <span className={`pv3-word${small ? ' is-small' : ''}`}><MathText s={card.full} /></span>;
}

export default function ProofBoard({ problem, mode, R, chapter, lesson = null, whyRow = -1, whyChoices = [], fold = false, onOpenCard, onDone, doneLabel = 'הבא', title = null }) {
  const p = problem, fig = p.fig;
  const stages = useMemo(() => stagesOf(p), [p]);
  const rows = useMemo(() => rowsOf(p), [p]);
  const fixed = mode === 'reasons' || mode === 'last2' || mode === 'chips';
  const free = mode === 'alone' || mode === 'exam' || mode === 'master';
  const theorem = THEOREM_OF(p);
  const askPlan = mode === 'alone' && !!theorem;
  const planChoices = useMemo(() => {
    const th = CONG_TH.filter((id) => chapter.reasons.includes(id) && (id !== 'hl' || !lesson || lesson.n >= 5));
    return th.includes(theorem) ? th : [...th, theorem].filter(Boolean);
  }, [chapter, lesson, theorem]);

  const initialDone = mode === 'example' ? [0] : mode === 'last2' ? rows.slice(0, Math.max(0, rows.length - 2)).map((r) => r.i) : [];
  const [done, setDone] = useState(initialDone);                 // written lines, in the order written
  const [chosen, setChosen] = useState({});                      // line → the reason the student picked (when another valid one)
  const [shownLines, setShownLines] = useState([]);              // lines written by "הראו לי את השורה"
  const [phase, setPhase] = useState(askPlan ? 'plan' : mode === 'example' ? 'read' : mode === 'reasons' ? 'reason' : 'claim');
  const [pending, setPending] = useState(null);                  // a line whose claim is written, waiting for its reason
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(0);
  const [fb, setFb] = useState(null);                            // { tone:'ok'|'warn'|'info', text, why? }
  const [stripRow, setStripRow] = useState(mode === 'example' ? 0 : null);
  const [plan, setPlan] = useState(null);
  const [kind, setKind] = useState(null);                        // לבד: 'seg' | 'ang' | 'tri' | 'list'
  const [sel, setSel] = useState([]);
  const [chooser, setChooser] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [openStage, setOpenStage] = useState(null);
  const [pinned, setPinned] = useState(false);
  const [compare, setCompare] = useState(false);
  const stats = useRef({ shown: false, hints: 0, mistakes: 0 });
  const sentinel = useRef(null), topRef = useRef(null);

  // the full given card scrolls away → a pinned line with the צ״ל
  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setPinned(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const finished = done.length === rows.length;
  // keep the line being worked on in view, above the thumb zone
  const tableRef = useRef(null);
  useEffect(() => {
    const t = tableRef.current; if (!t) return;
    const el = t.querySelector('.pv3-row.is-active') || t.querySelector('.pv3-row.is-strip');
    if (el && el.scrollIntoView && done.length > (mode === 'example' ? 1 : 0)) { try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch { /* old browsers */ } }
  }, [done.length, phase, pending]); // eslint-disable-line react-hooks/exhaustive-deps
  const known = (list = done) => [...(p.facts || []), ...list.map((i) => rows[i].claim)];
  const stageOfRow = (i) => rows[i].si;
  const curStage = finished ? stages.length - 1 : Math.min(...rows.filter((r) => !done.includes(r.i)).map((r) => r.si));
  const goalNow = stages[curStage].goal;
  // the line asked now: the fixed order's next line, else the pending one, else the first one that may be written
  const target = useMemo(() => {
    if (finished) return null;
    if (pending != null) return rows[pending];
    if (mode === 'example') return rows.find((r) => !done.includes(r.i)) || null;
    if (fixed) return rows.find((r) => !done.includes(r.i)) || null;
    const el = eligible(p, done);
    return el[0] || rows.find((r) => !done.includes(r.i)) || null;
  }, [done, pending, finished, mode, fixed, p, rows]);

  const resetLine = () => { setTries(0); setHint(0); };
  const mistake = (t, row) => {
    stats.current.mistakes += 1;
    const n = tries + 1;
    setTries(n);
    if (n >= AFTER.show && row) { showLine(row, t); return; }
    setFb({ tone: 'warn', text: t });
    if (n >= AFTER.tool && row && row.reason && onOpenCard && R[row.reason] && R[row.reason].fig) { setHint((h) => Math.max(h, 2)); onOpenCard(row.reason); }
  };
  function writeLine(row, reasonId, how) {
    const next = [...done, row.i];
    setDone(next);
    if (reasonId !== row.reason) setChosen((c) => ({ ...c, [row.i]: reasonId }));
    setPending(null); setKind(null); setSel([]); setChooser(null);
    setStripRow(row.i);
    resetLine();
    if (how === 'shown') { setShownLines((s) => [...s, row.i]); stats.current.shown = true; }
    return next;
  }
  function showLine(row, before) {
    writeLine(row, row.reason, 'shown');
    setFb({ tone: 'info', text: `${before ? `${before} ` : ''}הנה השורה: **${text(row.claim)}** · ${R[row.reason].short}.`, why: whyOf(p, row, R) });
    setPhase('next');
  }

  /* ── hints ─────────────────────────────────────────────────────────── */
  function askHint() {
    if (phase === 'plan') {
      stats.current.hints += 1;
      const h = hint + 1; setHint(h);
      const ci = rows.findIndex((r) => r.reason === theorem);
      if (h === 1) setFb({ tone: 'info', text: 'מה שווה בשני המשולשים: צלעות או זוויות? והאם השווה נמצא **בין** השניים האחרים?' });
      else if (h === 2) { setFb({ tone: 'info', text: `אילו שלושה דברים שווים? ${rows.slice(0, ci).map((r) => text(r.claim)).join(' · ')}` }); }
      else { setPlan(theorem); setPhase('claim'); stats.current.shown = true; setFb({ tone: 'info', text: `המשפט: **${R[theorem].short}** — ${R[theorem].plain}` }); setHint(0); setTries(0); }
      return;
    }
    if (!target) return;
    stats.current.hints += 1;
    const h = Math.min(3, hint + 1);
    setHint(h);
    if (h === 1) setFb({ tone: 'info', text: askOf(p, target) });
    else if (h === 2) {
      const c = R[target.reason];
      setFb({ tone: 'info', text: `הכלי לשורה הזו: **${c.short}**.` });
      if (c.fig && onOpenCard) onOpenCard(target.reason);
    } else showLine(target);
  }

  /* ── example ───────────────────────────────────────────────────────── */
  function nextExample() {
    setFb(null);
    const nx = rows.find((r) => !done.includes(r.i));
    if (!nx) return;
    if (nx.i === whyRow && phase !== 'whyDone') { setPhase('why'); setTries(0); return; }
    setDone([...done, nx.i]); setStripRow(nx.i); setPhase('read');
  }
  function answerWhy(id) {
    const row = rows[whyRow];
    if (id === row.reason) { setDone([...done, row.i]); setStripRow(row.i); setPhase('read'); setFb({ tone: 'ok', text: `נכון! ${whyOf(p, row, R)}` }); return; }
    const n = tries + 1; setTries(n);
    if (n >= 2) { setDone([...done, row.i]); setStripRow(row.i); setPhase('read'); setFb({ tone: 'info', text: `הנימוק הוא **${R[row.reason].short}**: ${whyOf(p, row, R)}` }); return; }
    setFb({ tone: 'warn', text: 'הטענה נכונה. חפשו נימוק אחר.' });
  }

  /* ── plan ("איזה משפט?") ───────────────────────────────────────────── */
  function pickPlan(id) {
    if (id === theorem) { setPlan(id); setPhase('claim'); resetLine(); setFb({ tone: 'ok', text: `נכון! ${R[id].plain}` }); return; }
    const ci = rows.findIndex((r) => r.reason === theorem);
    const c = classifyReason(id, rows[ci].claim, { fig, known: known(rows.slice(0, ci).map((r) => r.i)), facts: p.facts });
    stats.current.mistakes += 1;
    const n = tries + 1; setTries(n);
    if (n >= AFTER.show) { setPlan(theorem); setPhase('claim'); stats.current.shown = true; resetLine(); setFb({ tone: 'info', text: `${c.text} המשפט כאן: **${R[theorem].short}**.` }); return; }
    setFb({ tone: 'warn', text: c.text });
  }

  /* ── a claim ───────────────────────────────────────────────────────── */
  function tryClaim(claim) {
    setChooser(null);
    const remaining = rows.filter((r) => !done.includes(r.i));
    if (fixed) {
      const row = target;
      if (same(claim, row.claim, fig)) { acceptClaim(row); return; }
      const c = classifyClaim(claim, { fig, goal: goalNow, done: done.map((i) => rows[i].claim), rows: remaining.filter((r) => r.i !== row.i).map((r) => r.claim), focusReason: row.reason, wrong: row.wrong || {} });
      mistake(c.text, row);
      return;
    }
    const el = eligible(p, done);
    const hitRow = el.find((r) => same(r.claim, claim, fig));
    if (hitRow) { acceptClaim(hitRow); return; }
    const focus = target;
    const c = classifyClaim(claim, { fig, goal: goalNow, done: done.map((i) => rows[i].claim), rows: remaining.map((r) => r.claim), focusReason: focus && focus.reason, wrong: (focus && focus.wrong) || {} });
    mistake(c.text, focus);
  }
  function acceptClaim(row) {
    setPending(row.i); setPhase('reason'); setKind(null); setSel([]); resetLine();
    setFb({ tone: 'ok', text: `נכון: ${text(row.claim)}. עכשיו הנימוק.` });
    if (free) setSheet(true);
  }

  /* ── a reason ──────────────────────────────────────────────────────── */
  function tryReason(id) {
    setSheet(false);
    const row = mode === 'reasons' ? target : rows[pending];
    if (!row) return;
    const before = known(done);
    const ok = id === row.reason || justifies(id, row.claim, before, fig, p.facts || []);
    if (ok) {
      writeLine(row, id);
      setPhase('next');
      setFb({ tone: 'ok', text: `נכון! ${whyOf(p, row, R)}` });
      return;
    }
    mistake(classifyReason(id, row.claim, { fig, known: before, facts: p.facts || [] }).text, row);
  }

  function goOn() {
    setFb(null);
    if (finished) { setPhase('end'); return; }
    if (fb && fb.tone === 'warn') return;
    setPhase(mode === 'reasons' ? 'reason' : 'claim');
  }

  // the end: finished lines → the notebook page
  useEffect(() => { if (finished && mode !== 'example' && phase === 'next' && !fb) setPhase('end'); }, [finished, phase, fb, mode]);

  /* ── tapping the drawing (לבד) ─────────────────────────────────────── */
  const partIndex = useMemo(() => {
    // a part is called the way the problem writes it (AD, not DA; ∢BAC, not ∢CAB) when the problem names it
    const said = { seg: {}, ang: {} };
    for (const c of [...(p.facts || []), ...rows.map((r) => r.claim)]) for (const x of [c.x, c.y]) {
      if (!x || typeof x !== 'object') continue;
      if (x.t === 'seg') said.seg[segKey(x.p)] ??= x.p;
      if (x.t === 'ang' && x.p.length === 3) { try { said.ang[angKey(fig, { v: x.p[1], r: [x.p[0], x.p[2]] })] ??= x.p; } catch { /* not on the figure */ } }
    }
    const m = {};
    for (const s of fig.segs) m[`s:${segKey(s)}`] = { kind: 'seg', name: said.seg[segKey(s)] || s };
    for (const a of fig.angles) { const k = angKey(fig, a); m[`a:${k}`] = { kind: 'ang', name: said.ang[k] || `${a.r[0]}${a.v}${a.r[1]}`, part: a }; }
    for (const q of Object.keys(fig.points)) m[`p:${q}`] = { kind: 'pt', name: q };
    return m;
  }, [fig]);
  function onTap(id, near) {
    if (near && near.length > 1) { setChooser(near); return; }
    pick(id);
  }
  function pick(id) {
    setChooser(null); setFb(null);
    setSel((cur) => {
      if (kind === 'tri') { if (cur.length >= 6) return [id]; return [...cur, id]; }
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      if (cur.length >= 2) return [id];
      return [...cur, id];
    });
  }
  const tris = fig.tris.map((t) => t.join(''));
  // a side / an angle that belongs to both triangles: offered as "AD = AD"
  const self = useMemo(() => {
    if (sel.length !== 1 || !partIndex[sel[0]]) return null;
    const x = partIndex[sel[0]];
    if (x.kind === 'seg' && tris.length >= 2 && tris.every((t) => [...x.name].every((q) => t.includes(q)))) return eq(seg(x.name), seg(x.name));
    if (x.kind === 'ang' && tris.length >= 2) {
      const v = x.part.v, k = angKey(fig, x.part);
      const names = fig.tris.map((t) => (t.includes(v) ? `${t.filter((q) => q !== v)[0]}${v}${t.filter((q) => q !== v)[1]}` : null));
      if (names.every((nm) => nm && angKey(fig, { v, r: [nm[0], nm[2]] }) === k)) return eq(ang(names[0]), ang(names[1]));
    }
    return null;
  }, [sel, partIndex, fig, tris]); // eslint-disable-line react-hooks/exhaustive-deps
  const preview = useMemo(() => {
    const ps = sel.map((id) => partIndex[id]).filter(Boolean);
    if (kind === 'seg' && ps.length === 2) return eq(seg(ps[0].name), seg(ps[1].name));
    if (kind === 'ang' && ps.length === 2) return eq(ang(ps[0].name), ang(ps[1].name));
    if (kind === 'tri' && ps.length === 6) return cong(ps.slice(0, 3).map((x) => x.name).join(''), ps.slice(3).map((x) => x.name).join(''));
    return null;
  }, [sel, kind, partIndex]);
  const triDraft = kind === 'tri' ? (() => { const n = sel.map((id) => partIndex[id] && partIndex[id].name); const a = n.slice(0, 3).join('').padEnd(3, '_'), b = n.slice(3).join('').padEnd(3, '_'); return `△${a} ≅ △${b}`; })() : null;

  /* ── what the drawing shows ────────────────────────────────────────── */
  const marks = useMemo(() => marksFor(p, done), [p, done]);
  const focus = useMemo(() => {
    if (finished) return [];
    if (hint >= 1 && target) return lookOf(p, target);
    if (mode === 'example' && stripRow != null) return lookOf(p, rows[stripRow]);
    if (mode === 'reasons' && target) return lookOf(p, target);
    if (pending != null) return lookOf(p, rows[pending]);
    return [];
  }, [hint, target, mode, stripRow, pending, finished, p, rows]);
  const tapMode = free && phase === 'claim' && (kind === 'seg' ? 'seg' : kind === 'ang' ? 'ang' : kind === 'tri' ? 'pt' : null);

  /* ── words ─────────────────────────────────────────────────────────── */
  const now = (() => {
    if (phase === 'end' || (finished && mode !== 'example')) return 'סיימתם! ההוכחה המלאה למטה.';
    if (mode === 'example') return phase === 'why' ? 'למה מותר לכתוב את השורה הזו? בוחרים.' : finished ? 'זו כל ההוכחה. לוחצים "לסיום".' : 'קוראים כל שורה ולוחצים "הבא".';
    if (phase === 'plan') return 'קודם בוחרים משפט, ורק אחר כך כותבים שורות.';
    if (phase === 'next') return fb && fb.tone === 'warn' ? 'מנסים שוב.' : 'ממשיכים לשורה הבאה.';
    if (phase === 'reason') return free ? 'בוחרים נימוק מהרשימה.' : `בוחרים נימוק לשורה ${(target ? done.length : 0) + 1}.`;
    if (fixed) return 'בוחרים את הטענה הבאה.';
    if (kind === 'seg') return 'נוגעים בציור בשתי צלעות שוות.';
    if (kind === 'ang') return 'נוגעים בציור בשתי זוויות שוות.';
    if (kind === 'tri') return 'נוגעים בקודקודים לפי הסדר: משולש אחד, ואז השני.';
    if (kind === 'list') return 'בוחרים את הטענה מהרשימה.';
    return 'כותבים את הטענה הבאה: מה משווים?';
  })();

  const toolCard = plan || (lesson && lesson.theorem) || null;
  const stageTitle = (s) => s.title;
  const rowNo = (i) => done.indexOf(i) + 1;

  /* ── the end: the notebook page (the master question first asks to write it in the notebook) ── */
  if (phase === 'end' && mode === 'master' && !compare) {
    return (
      <div className="pv3-board is-end">
        <section className="pv3-endcard">
          <span className="pv3-endcard-ic is-pen"><IcPen /></span>
          <h2>כתבו את ההוכחה במחברת</h2>
          <p>בלי להסתכל. אחר כך לוחצים, ומשווים עם ההוכחה המלאה.</p>
        </section>
        <div className="pv3-thumb"><button type="button" className="pv3-main" onClick={() => setCompare(true)}><span>כתבתי — להשוות</span><IcNext /></button></div>
      </div>
    );
  }
  if (phase === 'end') {
    return (
      <div className="pv3-board is-end">
        <section className="pv3-note" aria-labelledby="pv3-note-t">
          <h2 id="pv3-note-t" className="pv3-note-t">{title || 'ההוכחה המלאה'}</h2>
          <p className="pv3-note-g"><b>נתון: </b><MathText s={p.given} /></p>
          {stages.map((s, si) => (
            <div key={si} className="pv3-note-stage">
              <p className="pv3-note-g"><b>{s.title ? `${s.title}. ` : ''}צ״ל: </b><Claim c={s.goal} /></p>
              <table className="pv3-note-tb">
                <thead><tr><th scope="col">טענה</th><th scope="col">נימוק</th></tr></thead>
                <tbody>
                  {done.filter((i) => stageOfRow(i) === si).map((i) => {
                    const r = rows[i], rid = chosen[i] || r.reason, c = R[rid];
                    return <tr key={i}><td><Claim c={r.claim} /></td><td><b>{c.short}</b>{c.group !== 'written' && <span className="pv3-note-full"><MathText s={c.full} /></span>}</td></tr>;
                  })}
                </tbody>
              </table>
            </div>
          ))}
          <p className="pv3-note-tip">ככה כותבים במחברת: טענה, ולידה הנימוק.</p>
        </section>
        <div className="pv3-thumb"><button type="button" className="pv3-main" onClick={() => onDone && onDone({ ...stats.current, shownLines })}><span>{doneLabel}</span><IcNext /></button></div>
      </div>
    );
  }

  /* ── the screen ────────────────────────────────────────────────────── */
  const goalLine = stages.length > 1
    ? stages.map((s, i) => <p key={i} className="pv3-goal is-part"><span className="pv3-tag is-goal">{stageTitle(s) || `שלב ${i + 1}`}</span><span className="pv3-goal-c">הוכיחו: <Claim c={s.goal} /></span></p>)
    : <p className="pv3-goal"><span className="pv3-tag is-goal">צריך להוכיח</span><Claim c={p.goal} className="pv3-goal-c" /></p>;
  const DIR = { use: 'משתמשים בצורה ← מה נובע ממנה?', prove: 'מוכיחים את הצורה ← בודקים מה מספיק' };

  return (
    <div className="pv3-board" ref={topRef}>
      <section className="pv3-given" aria-label="נתון וצריך להוכיח">
        <p className="pv3-given-t"><span className="pv3-tag is-given">נתון</span><MathText s={p.given} /></p>
        {goalLine}
        {p.dir && <p className={`pv3-dir is-${p.dir}`}>{DIR[p.dir]}</p>}
      </section>
      <div ref={sentinel} className="pv3-sentinel" aria-hidden="true" />
      <div className={`pv3-pin${pinned ? ' is-on' : ''}`} aria-hidden={!pinned}>
        <div className="pv3-pin-in"><span className="pv3-tag is-goal">צ״ל</span><Claim c={goalNow} /></div>
      </div>

      <button type="button" className="pv3-tool" onClick={() => onOpenCard && onOpenCard(toolCard || (chapter.theorems || []).find((c) => c.group === 'theorem')?.id)}>
        <span className="pv3-tool-ic"><TriSign /></span>
        {phase === 'plan'
          ? <span className="pv3-tool-t"><b className="is-ask">איזה משפט?</b> בוחרים אותו עכשיו</span>
          : toolCard && R[toolCard]
            ? <span className="pv3-tool-t"><b>{R[toolCard].short}</b> <MathText s={R[toolCard].plain} /></span>
            : <span className="pv3-tool-t"><b>המשפטים של הפרק</b> {CONG_TH.filter((x) => chapter.reasons.includes(x)).map((x) => R[x].short).join(' · ')}</span>}
        <IcDown className="pv3-ic pv3-tool-go" />
      </button>

      <div className="pv3-stage">
        <Figure fig={fig} marks={marks} focus={focus} tap={tapMode} selected={sel} onTap={onTap} label={`הציור: ${p.given}`} nameOf={(id) => partIndex[id] && partIndex[id].name} />
      </div>

      <p className="pv3-now" aria-live="polite"><b>מה עושים עכשיו: </b>{now}</p>
      {(mode === 'last2' || mode === 'reasons') && <p className="pv3-plan"><span>התוכנית:</span> <MathText s={planOf(p)} /></p>}

      <div className="pv3-table" ref={tableRef} role="table" aria-label="ההוכחה: טענה ונימוק">
        {stages.map((s, si) => {
          const lines = mode === 'example' || mode === 'reasons' || mode === 'last2' || mode === 'chips'
            ? s.rows.map((r) => r.i)
            : [...done.filter((i) => stageOfRow(i) === si), ...(pending != null && stageOfRow(pending) === si ? [pending] : [])];
          const allDone = s.rows.every((r) => done.includes(r.i));
          const folded = fold && allDone && openStage !== si && si < curStage + (finished ? 1 : 0);
          const empty = free ? s.rows.length - lines.length : 0;
          return (
            <div key={si} className="pv3-tstage">
              {s.title && (
                folded
                  ? <button type="button" className="pv3-fold" onClick={() => setOpenStage(si)}><IcCheck /><b>{s.title}</b><Claim c={s.goal} /></button>
                  : <p className="pv3-stage-t">{s.title}</p>
              )}
              {!folded && lines.map((i) => {
                const r = rows[i], isDone = done.includes(i), isPend = pending === i;
                const showClaim = isDone || isPend || mode === 'reasons' || (mode === 'example' && false);
                const visible = mode === 'example' ? isDone : true;
                const active = target && target.i === i && !isDone;
                const rid = chosen[i] || r.reason;
                return (
                  <div key={i} role="row" className={`pv3-row${isDone ? ' is-done' : ''}${active ? ' is-active' : ''}${stripRow === i ? ' is-strip' : ''}${shownLines.includes(i) ? ' is-shown' : ''}`}>
                    <span className="pv3-n" aria-hidden="true">{isDone ? (free ? rowNo(i) : r.i + 1) : (free ? done.length + 1 : r.i + 1)}</span>
                    {visible ? (
                      <>
                        <span role="cell" className="pv3-claim">{showClaim ? <Claim c={r.claim} /> : <span className="pv3-blank" aria-label="טענה חסרה" />}</span>
                        <span role="cell" className="pv3-reason">
                          {isDone
                            ? <button type="button" className="pv3-rchip" onClick={() => setStripRow(i)} aria-label={`הנימוק: ${R[rid].short}. להציג את הניסוח`}>{R[rid].short}</button>
                            : <span className="pv3-q" aria-label="נימוק חסר">?</span>}
                        </span>
                      </>
                    ) : (
                      <><span className="pv3-ph" /><span className="pv3-ph is-short" /></>
                    )}
                  </div>
                );
              })}
              {!folded && Array.from({ length: Math.max(0, empty) }).map((_, k) => (
                <div key={`e${k}`} className={`pv3-row is-empty${k === 0 && pending == null && !allDone ? ' is-active' : ''}`} aria-hidden="true">
                  <span className="pv3-n">{done.filter((i) => stageOfRow(i) <= si).length + (pending != null ? 1 : 0) + k + 1}</span><span className="pv3-ph" /><span className="pv3-ph is-short" />
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {stripRow != null && done.includes(stripRow) && R[chosen[stripRow] || rows[stripRow].reason] && (
        <div className="pv3-strip" aria-live="polite">
          <p className="pv3-strip-h"><b>{R[chosen[stripRow] || rows[stripRow].reason].short}</b>{R[chosen[stripRow] || rows[stripRow].reason].group === 'written' ? ' — כתוב בשאלה.' : ''}</p>
          {R[chosen[stripRow] || rows[stripRow].reason].group !== 'written' && <p className="pv3-strip-w"><Wording card={R[chosen[stripRow] || rows[stripRow].reason]} /></p>}
          {mode === 'example' && <p className="pv3-strip-why"><b>למה? </b><MathText s={whyOf(p, rows[stripRow], R)} /></p>}
        </div>
      )}
      {/* ── the thumb zone (the feedback line sits on top of it: always in view, next to the answer) ── */}
      <div className="pv3-thumb">
        {fb && (
          <div className={`pv3-fb is-${fb.tone}`} role={fb.tone === 'warn' ? 'alert' : 'status'}>
            <p><MathText s={fb.text} /></p>
            {fb.why && <p className="pv3-fb-why"><b>למה? </b><MathText s={fb.why} /></p>}
          </div>
        )}
        {mode === 'example' && phase === 'why' && (
          <div className="pv3-ask">
            <p className="pv3-ask-q">למה מותר לכתוב <Claim c={rows[whyRow].claim} />?</p>
            <div className="pv3-opts">{whyChoices.map((id) => <button key={id} type="button" className="pv3-opt" onClick={() => answerWhy(id)}><b>{R[id].short}</b>{R[id].plain && <span><MathText s={R[id].plain} /></span>}</button>)}</div>
          </div>
        )}
        {phase === 'plan' && (
          <div className="pv3-ask">
            <p className="pv3-ask-q">איזה משפט מתאים להוכחה הזו?</p>
            <div className="pv3-opts">{planChoices.map((id) => <button key={id} type="button" className="pv3-opt" onClick={() => pickPlan(id)}><b>{R[id].short}</b><span><MathText s={R[id].plain} /></span></button>)}</div>
          </div>
        )}
        {mode === 'reasons' && phase === 'reason' && target && (
          <div className="pv3-chips" role="group" aria-label="נימוקים">{reasonChipsOf(p, target, chapter.reasons, 3).map((id) => <button key={id} type="button" className="pv3-chip" onClick={() => tryReason(id)}>{R[id].short}</button>)}</div>
        )}
        {(mode === 'last2' || mode === 'chips') && phase === 'claim' && target && (
          <div className="pv3-chips" role="group" aria-label="טענות">{claimChipsOf(p, target, mode === 'chips' ? 4 : 3).map((c) => <button key={text(c)} type="button" className="pv3-chip is-math" onClick={() => tryClaim(c)}><Claim c={c} /></button>)}</div>
        )}
        {(mode === 'last2' || mode === 'chips') && phase === 'reason' && pending != null && (
          <div className="pv3-chips" role="group" aria-label="נימוקים">{reasonChipsOf(p, rows[pending], chapter.reasons, 3).map((id) => <button key={id} type="button" className="pv3-chip" onClick={() => tryReason(id)}>{R[id].short}</button>)}</div>
        )}
        {free && phase === 'claim' && (
          <div className="pv3-build">
            {chooser ? (
              <div className="pv3-chips" role="group" aria-label="איזו צלע?">
                <span className="pv3-build-l">איזו?</span>
                {chooser.map((id) => <button key={id} type="button" className="pv3-chip is-math" onClick={() => pick(id)}><MathText s={partIndex[id] ? partIndex[id].name : id} /></button>)}
              </div>
            ) : kind === 'list' ? (
              <div className="pv3-chips" role="group" aria-label="טענות">
                {target && claimChipsOf(p, target, 4).map((c) => <button key={text(c)} type="button" className="pv3-chip is-math" onClick={() => tryClaim(c)}><Claim c={c} /></button>)}
              </div>
            ) : (
              <div className="pv3-chips is-kinds" role="group" aria-label="מה משווים?">
                {[['seg', 'צלעות'], ['ang', 'זוויות'], ['tri', 'משולשים'], ['list', 'מרשימה']].map(([k, he]) => (
                  <button key={k} type="button" className={`pv3-chip${kind === k ? ' is-on' : ''}`} aria-pressed={kind === k} onClick={() => { setKind(k); setSel([]); setChooser(null); setFb(null); }}>{he}</button>
                ))}
              </div>
            )}
            {(kind === 'seg' || kind === 'ang' || kind === 'tri') && (
              <div className="pv3-preview">
                <span className="pv3-preview-c">{preview ? <Claim c={preview} /> : kind === 'tri' ? <MathText s={triDraft} /> : sel.length === 1 ? <MathText s={`${kind === 'ang' ? '∢' : ''}${partIndex[sel[0]] ? partIndex[sel[0]].name : ''} = …`} /> : <span className="pv3-muted">{kind === 'seg' ? 'נוגעים בצלע' : 'נוגעים בזווית'}</span>}</span>
                {self && !preview && <button type="button" className="pv3-chip is-math is-self" onClick={() => tryClaim(self)}><Claim c={self} /><small>בשני המשולשים</small></button>}
                {(sel.length > 0 || kind === 'list') && <button type="button" className="pv3-link" onClick={() => { setSel([]); setChooser(null); }}>לנקות</button>}
              </div>
            )}
          </div>
        )}
        {mode !== 'example' && phase !== 'plan' && (
          <div className="pv3-foot">
            <button type="button" className="pv3-hint" onClick={askHint} disabled={finished || phase === 'next'} >
              <IcBulb /><span>{hint === 0 ? 'רמז' : hint === 1 ? 'עוד רמז' : 'הראו לי'}</span><span className="pv3-sr"> (רמז {Math.min(3, hint + 1)} מתוך 3)</span>
            </button>
            {phase === 'next' && <button type="button" className="pv3-main" onClick={goOn}><span>{finished ? 'לסיום' : 'לשורה הבאה'}</span><IcNext /></button>}
            {phase !== 'next' && fb && fb.tone === 'warn' && <button type="button" className="pv3-main is-soft" onClick={() => { setFb(null); setSel([]); setChooser(null); }}><span>מנסים שוב</span></button>}
            {free && phase === 'claim' && preview && !(fb && fb.tone === 'warn') && <button type="button" className="pv3-main" onClick={() => tryClaim(preview)}><span>להוסיף שורה</span><IcNext /></button>}
            {free && phase === 'reason' && !(fb && fb.tone === 'warn') && <button type="button" className="pv3-main" onClick={() => setSheet(true)}><span>בוחרים נימוק</span><IcNext /></button>}
          </div>
        )}
        {mode !== 'example' && phase === 'plan' && <div className="pv3-foot"><button type="button" className="pv3-hint" onClick={askHint}><IcBulb /><span>{hint === 0 ? 'רמז' : hint === 1 ? 'עוד רמז' : 'הראו לי'}</span></button></div>}
        {mode === 'example' && phase !== 'why' && (
          <div className="pv3-foot"><button type="button" className="pv3-main" onClick={() => (finished ? setPhase('end') : nextExample())}><span>{finished ? 'לסיום' : 'הבא'}</span><IcNext /></button></div>
        )}
      </div>

      {sheet && <ReasonSheet R={R} ids={chapter.reasons} claim={pending != null ? rows[pending].claim : null} onPick={tryReason} onClose={() => setSheet(false)} />}
    </div>
  );
}

/** לבד: the reason, picked from the chapter's whole list (grouped), in a sheet over the board. */
function ReasonSheet({ R, ids, claim, onPick, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (el) el.focus();
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const groups = GROUPS.map((g) => ({ ...g, items: ids.filter((id) => R[id] && R[id].group === g.id) })).filter((g) => g.items.length);
  return (
    <div className="pv3-sheet-bg" onClick={onClose}>
      <div className="pv3-sheet is-reasons" role="dialog" aria-modal="true" aria-label="בוחרים נימוק" onClick={(e) => e.stopPropagation()}>
        <div className="pv3-sheet-h">
          <div><h2 className="pv3-sheet-t">בוחרים נימוק</h2>{claim && <p className="pv3-sheet-s">לשורה: <Claim c={claim} /></p>}</div>
          <button ref={ref} type="button" className="pv3-x" onClick={onClose} aria-label="סגירה"><IcClose /></button>
        </div>
        <div className="pv3-sheet-b">
          {groups.map((g) => (
            <div key={g.id} className="pv3-rgroup">
              <p className="pv3-rgroup-t">{g.he}</p>
              <div className="pv3-rgrid">{g.items.map((id) => <button key={id} type="button" className="pv3-rpick" onClick={() => onPick(id)}>{R[id].short}</button>)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
