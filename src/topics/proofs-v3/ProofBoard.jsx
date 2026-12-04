'use client';
/* Proofs v3: the one proof screen (design/proofs-plan/thinking.md §D), top to bottom:
   נתון + צ״ל card (shrinks to one pinned צ״ל line on scroll, just under the lesson's top block) · the tool pill · the
   drawing · "מה עושים עכשיו" · the proof table · the help strip (hint 2: the card's wording + its small drawing, right
   under the table) · the theorem strip (full wording of the active line's reason only) · the thumb zone (the feedback
   line, chips, a small "רמז", one main button).
   Modes: example (read, one "למה מותר?") · reasons (משלימים Q1: pick the reasons) · last2 (Q2: the last two lines) ·
   alone / exam / master (plan first, then tap the drawing for each claim and pick the reason from the full list,
   lines in any honest order — a theorem's line only after the lines it needs) · chips (לבד with chip banks, after two
   shown lines).
   Hints: 1 where to look → 2 which tool (its wording in the strip under the table; "לכרטיס המלא" opens the sheet) →
   3 show the line. Mistakes: amber, one sentence; on ONE line: 2nd → hint 2 by itself, 3rd → the line is shown and
   the proof moves on. A goal / vertex-order / already-written slip has its own sentence and never escalates. */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Figure, { marksOfClaims } from './Figure.jsx';
import { MathText, Claim, IcBulb, IcNext, IcDown, IcCheck, IcClose, IcPen, TriSign } from './ui.jsx';
import { text, same, eq, seg, ang, cong, sim, bis, median, alt, mid, shape, half, val, ratio, gt, par, perp } from './model/claims.js';
import { measure } from './model/geo-check.js';
import { justifies } from './model/logic.js';
import { classifyClaim, classifyReason, converseMix, AFTER, escalates, fillSent } from './model/mistakes.js';
import { GROUPS, CONGRUENCE } from './model/reasons.js';
import { stagesOf, rowsOf, eligible, knownFor, stageClosed, freeClaim, marksFor, lookOf, whyOf, askOf, planOf, claimChipsOf, reasonChipsOf, THEOREM_OF, planChoicesOf, planAccepts, keyTheorems, valueChipsOf, shuffled, reasonFull, stripWords } from './model/problem.js';
import { segKey, angKey } from '../proofs/core.js';
import { valuesOfCalc } from './model/calc.js';

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The full wording of a reason, the two halves in two colours. */
export function Wording({ card, small }) {
  if (!card) return null;
  // `oneColour`: a definition / a subject-first sentence where the אם / אז split falls in the wrong place (B1, G2–G4)
  if (card.if && !card.oneColour) return <span className={`pv3-word${small ? ' is-small' : ''}`}><span className="pv3-if"><MathText s={card.if} /></span> <span className="pv3-then"><MathText s={card.then} /></span></span>;
  return <span className={`pv3-word${small ? ' is-small' : ''}`}><MathText s={card.full} /></span>;
}

/** Hint 2 in place (thinking.md §B: the wording sits where it is used): the card's name, its full wording, a small
    drawing with only its pattern, and a link to the whole card in the sheet. Also used by the calculation screen. */
export function HelpStrip({ card, onOpenCard, onClose, lit = null }) {
  if (!card) return null;
  return (
    <div className="pv3-help" role="note" aria-label={`הכלי: ${card.short}`}>
      <div className="pv3-help-h">
        <p><b className="pv3-help-k">הכלי: </b><b>{card.short}</b></p>
        {onClose && <button type="button" className="pv3-help-x" onClick={onClose} aria-label="לסגור את הכלי"><IcClose /></button>}
      </div>
      {card.group === 'written'
        ? <p className="pv3-help-w">{lit ? <>בנתון כתוב: <b><MathText s={lit} /></b></> : 'זה כתוב בשאלה — בנתון.'}</p>
        : <p className="pv3-help-w"><Wording card={card} small /></p>}
      {card.fig && <div className="pv3-help-fig"><Figure fig={card.fig} marks={marksOfClaims(card.fig, card.marks || [])} values={valuesOfCalc({ marks: card.marks || [] }, card.fig)} label={`ציור: ${card.short}`} compact /></div>}
      {card.group !== 'written' && onOpenCard && <button type="button" className="pv3-link" onClick={() => onOpenCard(card.id)}>לכרטיס המלא</button>}
    </div>
  );
}

/** The given text, with the words of one fact lit (hint 2 on a "נתון" line). */
function GivenText({ s, lit }) {
  if (!lit || !s.includes(lit)) return <MathText s={s} />;
  const at = s.indexOf(lit);
  return <><MathText s={s.slice(0, at)} /><mark className="pv3-lit"><MathText s={lit} /></mark><MathText s={s.slice(at + lit.length)} /></>;
}

export default function ProofBoard({ problem, mode, R, chapter, lesson = null, whyRow = -1, whyChoices = [], fold = false, onOpenCard, onDone, doneLabel = 'הבא', title = null }) {
  const p = problem, fig = p.fig;
  fold = fold || !!(chapter && chapter.grade >= 9);      // grade 9: a finished stage folds into one line (thinking.md §E)
  const stages = useMemo(() => stagesOf(p), [p]);
  const rows = useMemo(() => rowsOf(p), [p]);
  const fixed = mode === 'reasons' || mode === 'last2' || mode === 'chips';
  const free = mode === 'alone' || mode === 'exam' || mode === 'master';
  const theorem = THEOREM_OF(p);
  const planChoices = useMemo(() => (mode === 'alone' ? planChoicesOf(p, chapter, lesson, R) : []), [p, chapter, lesson, mode, R]);
  const askPlan = mode === 'alone' && planChoices.length >= 2;
  const whyFirst = mode === 'example' && whyRow === 0;

  const initialDone = mode === 'example' ? (whyFirst ? [] : [0]) : mode === 'last2' ? rows.slice(0, Math.max(0, rows.length - 2)).map((r) => r.i) : [];
  const [done, setDone] = useState(initialDone);                 // written lines, in the order written
  const [chosen, setChosen] = useState({});                      // line → the reason the student picked (when another valid one)
  const [shownLines, setShownLines] = useState([]);              // lines written by "הראו לי את השורה"
  const [phase, setPhase] = useState(askPlan ? 'plan' : whyFirst ? 'why' : mode === 'example' ? 'read' : mode === 'reasons' ? 'reason' : 'claim');
  const [pending, setPending] = useState(null);                  // a line whose claim is written, waiting for its reason
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(0);
  const [help, setHelp] = useState(null);                        // hint 2's card id, shown in the strip under the table
  const [fb, setFb] = useState(null);                            // { tone:'ok'|'warn'|'info', text, why? }
  const [stripRow, setStripRow] = useState(mode === 'example' && !whyFirst ? 0 : null);
  const [plan, setPlan] = useState(null);
  const [kind, setKind] = useState(null);                        // לבד: 'seg' | 'ang' | 'tri' | 'list'
  const [sel, setSel] = useState([]);
  const [chooser, setChooser] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [openStage, setOpenStage] = useState(null);
  const [pinned, setPinned] = useState(false);
  const [topH, setTopH] = useState(0);
  const [thumbH, setThumbH] = useState(0);
  const [compare, setCompare] = useState(false);
  // לבד / exam: true lines of another honest route that the proof does not write (AB = AC by צלעות מתאימות, then the
  // isosceles triangle by its definition — check 3 g9b #3), and the given lines the goal shortcut wrote by itself (g9c M5)
  const [extras, setExtras] = useState([]);
  const [autoLines, setAutoLines] = useState([]);
  const stats = useRef({ shown: false, hints: 0, mistakes: 0 });
  const sentinel = useRef(null), topRef = useRef(null), thumbRef = useRef(null), helpRef = useRef(null);

  // the lesson's sticky top block (bar + step dots): the pinned צ״ל sits just under it, and the given card counts as
  // "scrolled away" once it passes under it (not under the screen's top edge)
  useIsoLayout(() => {
    const top = typeof document !== 'undefined' && document.querySelector('.pv3-top');
    const measure = () => setTopH(top ? Math.round(top.getBoundingClientRect().height) : 0);
    measure();
    if (!top || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure); ro.observe(top);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => {
      const edge = e.rootBounds ? e.rootBounds.top : topH;
      setPinned(!e.isIntersecting && e.boundingClientRect.top < edge);
    }, { threshold: 0, rootMargin: `-${topH}px 0px 0px 0px` });
    io.observe(el);
    return () => io.disconnect();
  }, [topH]);
  // the thumb zone's height: the line being worked on is scrolled to sit above it, never under it
  useIsoLayout(() => {
    const el = thumbRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setThumbH(Math.round(el.getBoundingClientRect().height)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [phase === 'end']); // eslint-disable-line react-hooks/exhaustive-deps

  // the proof is done when every line is written — or, in לבד / the exam, when its goal (the last line) is written by
  // a valid shorter way ("KL = KM" straight from two equal angles)
  const all = useMemo(() => [...rows, ...extras], [rows, extras]);
  const baseDone = done.filter((i) => i < rows.length);
  const extraClaims = done.filter((i) => i >= rows.length && all[i]).map((i) => all[i].claim);
  const finished = free ? stages.every((_, si) => stageClosed(p, si, baseDone)) : baseDone.length === rows.length;
  // keep the line being worked on in view, above the thumb zone (the example: the strip with its wording)
  const tableRef = useRef(null);
  useEffect(() => {
    const t = tableRef.current; if (!t) return;
    // while a line is built by tapping the drawing, the page never moves under the finger (check 3 g9c B1: the preview
    // row grew the thumb zone, the page scrolled back to the table and the drawing's top went under the sticky bar)
    if (free && phase === 'claim' && kind && kind !== 'list') return;
    const strip = mode === 'example' && phase !== 'why' ? t.parentElement && t.parentElement.querySelector('.pv3-strip') : null;
    // hint 2's strip, when open, is what must be seen (one scroll only: a second smooth scroll would cancel the first)
    const el = (help && helpRef.current) || strip || t.querySelector('.pv3-row.is-active') || t.querySelector('.pv3-row.is-strip');
    // the first line asked in משלימים may open under the chips: lift it too (only when it really is hidden)
    const hidden = () => { const th = thumbRef.current; return !!(el && th && el.getBoundingClientRect().bottom > th.getBoundingClientRect().top - 8); };
    if (el && el.scrollIntoView && (help || done.length > (mode === 'example' ? 1 : 0) || phase === 'why' || ((mode === 'reasons' || mode === 'last2') && hidden()))) { try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch { /* old browsers */ } }
  }, [done.length, phase, pending, fb, thumbH, help]); // eslint-disable-line react-hooks/exhaustive-deps
  // "איזה משפט?": the question's chips must not cover the bottom of the drawing (a long given pushes it down)
  useEffect(() => {
    if (phase !== 'plan' || !thumbH || !topRef.current || !thumbRef.current) return;
    const st = topRef.current.querySelector('.pv3-stage');
    if (!st) return;
    const r = st.getBoundingClientRect(), gap = r.bottom - thumbRef.current.getBoundingClientRect().top + 8;
    const room = r.top - (topH || 60) - 8;
    if (gap > 0 && room > 0) { try { window.scrollBy({ top: Math.min(gap, room), behavior: 'smooth' }); } catch { window.scrollBy(0, Math.min(gap, room)); } }
  }, [phase, thumbH]); // eslint-disable-line react-hooks/exhaustive-deps

  // a tap kind chosen ("צלעות", "צורה"…): the whole drawing comes into view between the pinned צ״ל and the thumb zone,
  // and stays there until the line is added (check 3 g9b #21, g9c B1)
  useEffect(() => {
    if (!free || phase !== 'claim' || !kind || kind === 'list' || !topRef.current || !thumbRef.current) return;
    const st = topRef.current.querySelector('.pv3-stage');
    if (!st) return;
    const id = requestAnimationFrame(() => {
      const r = st.getBoundingClientRect(), pin = topRef.current.querySelector('.pv3-pin-in');
      const top = (topH || 60) + (pin ? pin.getBoundingClientRect().height + 10 : 48);
      const bottom = thumbRef.current.getBoundingClientRect().top - 6;
      let dy = 0;
      if (r.top < top) dy = r.top - top;
      else if (r.bottom > bottom) dy = Math.min(r.bottom - bottom, r.top - top);
      // instant on purpose: an animated scroll makes iPhone Safari send taps to where things were
      if (Math.abs(dy) > 2) window.scrollBy(0, dy);
    });
    return () => cancelAnimationFrame(id);
  }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps

  const known = (list = done) => [...(p.facts || []), ...list.map((i) => all[i].claim)];
  const stageOfRow = (i) => all[i].si;
  const curStage = finished ? stages.length - 1 : Math.max(0, stages.findIndex((_, si) => !(free ? stageClosed(p, si, baseDone) : stages[si].rows.every((r) => done.includes(r.i)))));
  const goalNow = stages[curStage].goal;
  // the line asked now: the fixed order's next line, else the pending one, else the first one that may be written
  const target = useMemo(() => {
    if (finished) return null;
    if (pending != null) return all[pending];
    if (mode === 'example') return rows.find((r) => !done.includes(r.i)) || null;
    if (fixed) return rows.find((r) => !done.includes(r.i)) || null;
    const el = eligible(p, baseDone, extraClaims);
    return el[0] || rows.find((r) => !done.includes(r.i) && r.si === curStage) || rows.find((r) => !done.includes(r.i)) || null;
  }, [done, pending, finished, mode, fixed, p, rows, all]); // eslint-disable-line react-hooks/exhaustive-deps
  const marks = useMemo(() => marksFor(p, done, extras), [p, done, extras]);

  const resetLine = () => { setTries(0); setHint(0); setHelp(null); };
  /** A mistake on the line `row`: one sentence; on that line, the 2nd opens hint 2 in place, the 3rd shows the line. */
  const mistake = (t, row, kindOf = 'false') => {
    stats.current.mistakes += 1;
    if (!escalates(kindOf)) { setFb({ tone: 'warn', text: t }); return; }
    const n = tries + 1;
    setTries(n);
    if (n >= AFTER.show && row) { showLine(row, t); return; }
    setFb({ tone: 'warn', text: t });
    // the help that opens by itself is help too: it counts as a hint (the master question's "no hints" rule)
    if (n >= AFTER.tool && row && row.reason && R[row.reason]) { if (hint < 2) stats.current.hints += 1; setHint((h) => Math.max(h, 2)); setHelp(row.reason); }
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
  const isCong = CONGRUENCE.includes(theorem);
  function askHint() {
    if (phase === 'plan') {
      stats.current.hints += 1;
      const h = hint + 1; setHint(h);
      const ci = rows.findIndex((r) => r.reason === theorem);
      if (h === 1) setFb({ tone: 'info', text: isCong ? 'מה שווה בשני המשולשים: צלעות או זוויות? והאם השווה נמצא **בין** השניים האחרים?' : 'מה כתוב בנתון, ומה צריך להוכיח? איזה משפט מחבר ביניהם?' });
      else if (h === 2) {
        const before = rows.slice(0, Math.max(0, ci)).map((r) => text(r.claim));
        setFb({ tone: 'info', text: isCong ? `אילו שלושה דברים שווים? ${before.join(' · ')}` : before.length ? `מה כבר יודעים לפני המשפט: ${before.join(' · ')}` : `צריך להוכיח: ${text(rows[ci].claim)}. איזה משפט נותן בדיוק את זה?` });
      } else { setPlan(theorem); setPhase('claim'); stats.current.shown = true; setFb({ tone: 'info', text: `המשפט: **${R[theorem].short}** — ${R[theorem].plain}` }); setHint(0); setTries(0); }
      return;
    }
    if (!target) return;
    stats.current.hints += 1;
    const h = Math.min(3, hint + 1);
    setHint(h);
    if (h === 1) setFb({ tone: 'info', text: askOf(p, target) });
    else if (h === 2) {
      const c = R[target.reason];
      setFb({ tone: 'info', text: target.reason === 'given' ? 'הכלי לשורה הזו: **נתון**. מה שצריך כתוב בשאלה — מסומן למעלה.' : `הכלי לשורה הזו: **${c.short}**. הניסוח שלו מתחת לטבלה.` });
      setHelp(target.reason);
      if (target.reason === 'given' && topRef.current) { const g = topRef.current.querySelector('.pv3-given'); if (g && g.scrollIntoView) { try { g.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch { /* old */ } } }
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
    setFb({ tone: 'warn', text: classifyReason(id, row.claim, { fig, known: known(done), facts: p.facts || [], R, right: row.reason }).text });
  }

  /* ── plan ("איזה משפט?") ───────────────────────────────────────────── */
  function pickPlan(id) {
    // "נכון! המשפט: …" — a name after "ב" would need its article dropped ("בהאלכסונים", check 3 g9c P1)
    if (id === theorem) { setPlan(id); setPhase('claim'); resetLine(); setFb({ tone: 'ok', text: `נכון! המשפט: **${R[id].short}**.` }); return; }
    const ci = rows.findIndex((r) => r.reason === theorem);
    // another theorem that really proves the key line (∢PQS = ∢PRT by "זוויות צמודות" too): right as well
    if (ci >= 0 && justifies(id, rows[ci].claim, knownFor(p, rows.slice(0, ci).map((r) => r.i)), fig, p.facts || [])) {
      setPlan(id); setPhase('claim'); resetLine(); setFb({ tone: 'ok', text: `נכון! גם **${R[id].short}** מוכיח כאן את השורה החשובה.` }); return;
    }
    // a theorem the proof really uses on the way (or the author's other route): right too — never "לא מתאים כאן"
    if (planAccepts(p).has(id)) {
      const use = rows.find((r) => r.reason === id);
      setPlan(id); setPhase('claim'); resetLine();
      setFb({ tone: 'ok', text: use && id !== theorem && R[theorem]
        ? `נכון! **${R[id].short}** משמש בהוכחה: הוא נותן את ${text(use.claim)}. את המסקנה נותן **${R[theorem].short}**.`
        : `נכון! גם **${R[id].short}** מוביל להוכחה כאן.` });
      return;
    }
    const c = CONGRUENCE.includes(id) && isCong
      ? classifyReason(id, rows[ci].claim, { fig, known: known(rows.slice(0, ci).map((r) => r.i)), facts: p.facts, R })
      : { text: converseMix(id, theorem, R) || fillSent('plan', { r: R[id].short }) };
    stats.current.mistakes += 1;
    const n = tries + 1; setTries(n);
    if (n >= AFTER.show) { setPlan(theorem); setPhase('claim'); stats.current.shown = true; resetLine(); setFb({ tone: 'info', text: `${c.text} המשפט כאן: **${R[theorem].short}**.` }); return; }
    setFb({ tone: 'warn', text: c.text });
  }

  /* ── a claim ───────────────────────────────────────────────────────── */
  function tryClaim(claim) {
    setChooser(null);
    const remaining = rows.filter((r) => !done.includes(r.i));
    const hasMarks = marks.some((m) => m.type !== 'tri');      // tints are not "marks" to look at
    if (fixed) {
      const row = target;
      if (same(claim, row.claim, fig)) { acceptClaim(row); return; }
      const c = classifyClaim(claim, { fig, goal: goalNow, done: done.map((i) => all[i].claim), rows: remaining.filter((r) => r.i !== row.i).map((r) => r.claim), target: row.claim, focusReason: row.reason, wrong: row.wrong || {}, marks: hasMarks, facts: p.facts || [] });
      mistake(c.text, row, c.kind);
      return;
    }
    const got = freeClaim(p, (chapter.reasons || []).filter((id) => R[id]), done, extras, claim);
    if (got) {
      if (got.auto && got.auto.length) { setDone((d) => [...d, ...got.auto]); setAutoLines((a) => [...a, ...got.auto]); }
      if (got.row.extra) setExtras((x) => [...x, got.row]);
      acceptClaim(got.row); return;
    }
    const remainingSame = remaining.find((r) => same(r.claim, claim, fig));
    const focus = target;
    const c = classifyClaim(claim, { fig, goal: goalNow, done: done.map((i) => all[i].claim), rows: remaining.map((r) => r.claim), target: focus && focus.claim, focusReason: focus && focus.reason, wrong: (focus && focus.wrong) || {}, marks: hasMarks, facts: p.facts || [] });
    // a true line that has to wait for the lines it needs: say so
    const waits = c.kind === 'unknown' && !!remainingSame;
    mistake(waits ? 'נכון, אבל עוד מוקדם: קודם כותבים את השורות שמהן זה נובע.' : c.text, focus, c.kind);
  }
  function acceptClaim(row) {
    setPending(row.i); setPhase('reason'); setKind(null); setSel([]); resetLine();
    setFb({ tone: 'ok', text: `נכון: ${text(row.claim)}. עכשיו הנימוק.` });
    if (free) setSheet(true);
  }

  /* ── a reason ──────────────────────────────────────────────────────── */
  function tryReason(id) {
    setSheet(false);
    const row = mode === 'reasons' ? target : all[pending];
    if (!row) return;
    const before = free ? knownFor(p, baseDone, extraClaims) : known(done);
    const ok = id === row.reason || justifies(id, row.claim, before, fig, p.facts || []);
    if (ok) {
      writeLine(row, id);
      setPhase('next');
      setFb({ tone: 'ok', text: `נכון! ${whyOf(p, row, R, id)}` });
      return;
    }
    mistake(classifyReason(id, row.claim, { fig, known: known(done), facts: p.facts || [], R, right: row.reason }).text, row, 'reason');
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
  }, [fig]); // eslint-disable-line react-hooks/exhaustive-deps
  function onTap(id, near) {
    if (near && near.length > 1) { setChooser(near); return; }
    pick(id);
  }
  function pick(id) {
    setChooser(null); setFb(null);
    setSel((cur) => {
      if (kind === 'tri') { if (cur.length >= 6) return [id]; return [...cur, id]; }
      // a ratio taps sides in order (top, bottom, top, bottom…) — the same side may come twice (AD/AC = AC/AB)
      if (kind === 'ratio') { if (cur.length >= 6) return [id]; return [...cur, id]; }
      if (kind === 'shape') { if (cur.includes(id)) return cur.filter((x) => x !== id); if (cur.length >= 4) return [id]; return [...cur, id]; }
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      if (cur.length >= 2) return [id];
      return [...cur, id];
    });
  }
  const tris = fig.tris.map((t) => t.join(''));
  // a side / an angle that belongs to two of the drawing's triangles: offered as "AD = AD" (also when the drawing has
  // more triangles than the two that share it — the kite's four)
  const self = useMemo(() => {
    if (sel.length !== 1 || !partIndex[sel[0]] || kind === 'ratio') return null;
    const x = partIndex[sel[0]];
    if (x.kind === 'seg' && tris.filter((t) => [...x.name].every((q) => t.includes(q))).length >= 2) return eq(seg(x.name), seg(x.name));
    if (x.kind === 'ang' && tris.length >= 2) {
      const v = x.part.v, k = angKey(fig, x.part);
      const names = fig.tris.filter((t) => t.includes(v)).map((t) => `${t.filter((q) => q !== v)[0]}${v}${t.filter((q) => q !== v)[1]}`)
        .filter((nm) => { try { return angKey(fig, { v, r: [nm[0], nm[2]] }) === k; } catch { return false; } });
      if (names.length >= 2) return eq(ang(names[0]), ang(names[1]));
    }
    return null;
  }, [sel, partIndex, fig, tris, kind]); // eslint-disable-line react-hooks/exhaustive-deps
  // lines that are not an equality (fix-list 6/10): "AD חוצה את ∢BAC", "AD תיכון לצלע BC", "AD גובה לצלע BC",
  // "M אמצע KL" from ONE tapped side; a shape from its corners ("צורה"). Offered only when the proof has a line of that
  // kind, and then every kind of its family (bisector / median / altitude together: never just the right one).
  const lineKinds = useMemo(() => new Set(rows.map((r) => r.claim.k)), [rows]);
  const cevians = ['bis', 'median', 'alt'].some((k) => lineKinds.has(k));
  const fromSide = useMemo(() => {
    if (kind !== 'seg' || sel.length !== 1 || !partIndex[sel[0]]) return [];
    const s = partIndex[sel[0]].name, out = [];
    const lines = fig.lines || [];
    for (const [V, F] of [[s[0], s[1]], [s[1], s[0]]]) {
      for (const l of lines) {
        const at = l.indexOf(F);
        if (at <= 0 || at >= l.length - 1 || l.includes(V)) continue;
        const B = l[0], C = l[l.length - 1];
        if (cevians) out.push(bis(V + F, B + V + C), median(V + F, V + B + C), alt(V + F, V + B + C));
      }
    }
    if (lineKinds.has('mid')) for (const l of lines) if ((l[0] === s[0] && l[l.length - 1] === s[1]) || (l[0] === s[1] && l[l.length - 1] === s[0])) for (const M of l.slice(1, -1)) out.push(mid(M, s));
    const seen = new Set();
    return out.filter((c) => { const t = text(c); if (seen.has(t)) return false; seen.add(t); return true; }).slice(0, 4);
  }, [kind, sel, partIndex, fig, lineKinds, cevians]);
  // half / value lines (fix-list 29): two sides → "AB = ½CD" both ways; one side or angle → its value, one of the
  // numbers the problem writes (never only the right one)
  const extraChips = useMemo(() => {
    const ps = sel.map((id) => partIndex[id]).filter(Boolean);
    const out = [];
    if (kind === 'seg' && ps.length === 2 && lineKinds.has('half')) out.push(half(seg(ps[0].name), seg(ps[1].name)), half(seg(ps[1].name), seg(ps[0].name)));
    // "greater than" (fix-list 34): two sides or two angles → both ways
    if ((kind === 'seg' || kind === 'ang') && ps.length === 2 && lineKinds.has('gt')) { const T = kind === 'seg' ? seg : ang; out.push(gt(T(ps[0].name), T(ps[1].name)), gt(T(ps[1].name), T(ps[0].name))); }
    if ((kind === 'seg' || kind === 'ang') && ps.length === 1 && lineKinds.has('val')) {
      const t = kind === 'seg' ? 'seg' : 'ang';
      if (rows.some((r) => r.claim.k === 'val' && r.claim.x.t === t)) out.push(...valueChipsOf(p, t === 'seg' ? seg(ps[0].name) : ang(ps[0].name), done));
    }
    return out;
  }, [kind, sel, partIndex, lineKinds, rows, p, done]);
  // "צורה": three corners → the triangle is isosceles (which apex?); four corners → the quadrilateral's kind
  const shapeKinds = useMemo(() => [...new Set(rows.filter((r) => r.claim.k === 'shape' && r.claim.p.length === 4).map((r) => r.claim.kind))], [rows]);
  const fromCorners = useMemo(() => {
    if (kind !== 'shape' || sel.length < 3) return [];
    const n = sel.map((id) => partIndex[id] && partIndex[id].name);
    if (n.some((x) => !x) || new Set(n).size < n.length) return [];
    if (n.length === 3) return rows.some((r) => r.claim.k === 'shape' && r.claim.p.length === 3) ? n.map((apex) => shape('isosceles', n.join(''), apex)) : [];
    const ks = [...shapeKinds, ...['kite', 'parallelogram', 'trapezoid'].filter((k) => !shapeKinds.includes(k))].slice(0, 3);
    return shapeKinds.length ? ks.map((k) => shape(k, n.join(''))) : [];
  }, [kind, sel, partIndex, rows, shapeKinds]);
  // two triangles: congruent (≅) or similar (∼) — what this proof writes; both kinds → the student chooses
  const triRels = useMemo(() => ['cong', 'sim'].filter((k) => lineKinds.has(k)), [lineKinds]);
  // two sides when the proof writes a ∥ or ⊥ line: "=", "∥", "⊥" as chips (check 3 g9c U6, g9d #3) — never a preview
  // that can only say "="
  const segRels = useMemo(() => ['par', 'perp'].filter((k) => lineKinds.has(k)), [lineKinds]);
  const segBoth = useMemo(() => {
    const ps = sel.map((id) => partIndex[id]).filter(Boolean);
    if (kind !== 'seg' || ps.length !== 2 || !segRels.length) return [];
    const [a, b] = [ps[0].name, ps[1].name];
    return [eq(seg(a), seg(b)), ...(segRels.includes('par') ? [par(a, b)] : []), ...(segRels.includes('perp') ? [perp(a, b)] : [])];
  }, [sel, kind, partIndex, segRels]);
  const preview = useMemo(() => {
    const ps = sel.map((id) => partIndex[id]).filter(Boolean);
    if (kind === 'seg' && ps.length === 2 && !segRels.length) return eq(seg(ps[0].name), seg(ps[1].name));
    if (kind === 'ang' && ps.length === 2) {
      // two right angles keep "= 90°" (fix-list 43)
      let right = false;
      try { right = [0, 1].every((i) => Math.abs(measure(fig, ang(ps[i].name)) - 90) < 1e-6); } catch { right = false; }
      return eq(ang(ps[0].name), ang(ps[1].name), right ? 90 : undefined);
    }
    if (kind === 'tri' && ps.length === 6 && triRels.length < 2) {
      const a = ps.slice(0, 3).map((x) => x.name).join(''), b = ps.slice(3).map((x) => x.name).join('');
      return triRels[0] === 'sim' ? sim(a, b) : cong(a, b);
    }
    if (kind === 'ratio' && (ps.length === 4 || ps.length === 6)) { const pr = []; for (let i = 0; i < ps.length; i += 2) pr.push([ps[i].name, ps[i + 1].name]); return ratio(pr); }
    return null;
  }, [sel, kind, partIndex, triRels, segRels, fig]);
  const triBoth = useMemo(() => {
    const ps = sel.map((id) => partIndex[id]).filter(Boolean);
    if (kind !== 'tri' || ps.length !== 6 || triRels.length < 2) return [];
    const a = ps.slice(0, 3).map((x) => x.name).join(''), b = ps.slice(3).map((x) => x.name).join('');
    return [cong(a, b), sim(a, b)];
  }, [sel, kind, partIndex, triRels]);
  const draft = (() => {
    const n = sel.map((id) => partIndex[id] && partIndex[id].name);
    if (kind === 'tri') { const a = n.slice(0, 3).join('').padEnd(3, '_'), b = n.slice(3).join('').padEnd(3, '_'); return `△${a} ${triRels.length === 1 && triRels[0] === 'sim' ? '∼' : triRels.length === 2 ? '?' : '≅'} △${b}`; }
    if (kind === 'ratio') { const x = [0, 1, 2, 3].map((i) => n[i] || '__'); return `${x[0]}/${x[1]} = ${x[2]}/${x[3]}`; }
    if (kind === 'shape') return n.length ? n.join('') : null;
    return null;
  })();

  /* ── what the drawing shows ────────────────────────────────────────── */
  const focus = useMemo(() => {
    if (finished) return [];
    if (hint >= 1 && target) return lookOf(p, target);
    if (mode === 'example' && phase === 'why' && rows[whyRow]) return lookOf(p, rows[whyRow]);
    if (mode === 'example' && stripRow != null) return lookOf(p, all[stripRow]);
    if (mode === 'reasons' && target) return lookOf(p, target);
    if (pending != null) return lookOf(p, all[pending]);
    return [];
  }, [hint, target, mode, stripRow, pending, finished, p, rows, phase, whyRow]);
  const tapMode = free && phase === 'claim' && (kind === 'seg' || kind === 'ratio' ? 'seg' : kind === 'ang' ? 'ang' : kind === 'tri' || kind === 'shape' ? 'pt' : null);
  // the given numbers on the drawing (∢A = 30°), and a written line's number once it is written
  const values = useMemo(() => valuesOfCalc({ marks: [...(p.facts || []), ...done.map((i) => all[i].claim).filter((c) => c.k === 'val')] }, fig), [p, fig, done, all]);

  /* ── words ─────────────────────────────────────────────────────────── */
  const now = (() => {
    if (phase === 'end' || (finished && mode !== 'example')) return 'סיימתם! ההוכחה המלאה למטה.';
    if (mode === 'example') return phase === 'why' ? 'למה מותר לכתוב את השורה הזו? בוחרים.' : finished ? 'זו כל ההוכחה. לוחצים "לסיום".' : 'קוראים כל שורה ולוחצים "הבא".';
    if (phase === 'plan') return 'קודם בוחרים משפט, ורק אחר כך כותבים שורות.';
    if (phase === 'next') return fb && fb.tone === 'warn' ? 'מנסים שוב.' : 'ממשיכים לשורה הבאה.';
    if (phase === 'reason') return free ? 'בוחרים נימוק מהרשימה.' : `בוחרים נימוק לשורה ${(target ? done.length : 0) + 1}.`;
    if (fixed) return 'בוחרים את הטענה הבאה.';
    // one part (its length / size) or two (equal, ∥, ⊥…) — check 3 g9d #1
    if (kind === 'seg') return 'נוגעים בציור בצלע אחת או בשתיים.';
    if (kind === 'ang') return 'נוגעים בציור בזווית אחת או בשתיים.';
    if (kind === 'tri') return 'נוגעים בקודקודים לפי הסדר: משולש אחד, ואז השני.';
    if (kind === 'ratio') return 'נוגעים בצלעות לפי הסדר: מונה, מכנה, ואז מונה ומכנה של השבר השני.';
    if (kind === 'shape') return 'נוגעים בקודקודים של הצורה, לפי הסדר.';
    if (kind === 'list') return 'בוחרים את הטענה מהרשימה.';
    return 'כותבים את הטענה הבאה: מה משווים?';
  })();

  // the tool pill: in לבד / the exam never ONE theorem the student has not chosen (only the plan they picked); in
  // משלימים the problem's own theorem first (a lesson may teach three)
  const toolCard = free ? plan : (p.theorem || (lesson && lesson.theorem) || null);
  const used = mode === 'exam' || mode === 'master' ? rows.map((r) => r.reason).filter((id) => R[id] && R[id].group === 'theorem') : [];
  const keys = [...new Set([...keyTheorems(chapter, R), ...used])].filter((id) => R[id]);
  const intro = (lesson && lesson.introduces) || [];
  const ownReasons = [...intro, ...(chapter.reasons || [])].filter((id, i, a) => a.indexOf(id) === i && id !== 'given' && R[id] && R[id].group !== 'theorem' && R[id].group !== 'follows');
  // a stage title is maths-aware ("שלב ב: △OKL" never prints "OKL△", check 3 g9c B4)
  const stageTitle = (s) => (s.title ? <MathText s={s.title} /> : null);
  // the folded line: the title, and the goal only when the title does not already say it ("שלב א: BE = DF  BE = DF")
  const foldGoal = (s) => { try { return !String(s.title || '').replace(/\s/g, '').includes(text(s.goal).replace(/\s/g, '')); } catch { return true; } };
  const rowNo = (i) => done.indexOf(i) + 1;
  const planOne = planOf(p);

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
              <p className="pv3-note-g"><b>{s.title ? <><MathText s={s.title} />. </> : ''}צ״ל: </b><Claim c={s.goal} /></p>
              <table className="pv3-note-tb">
                <thead><tr><th scope="col">טענה</th><th scope="col">נימוק</th></tr></thead>
                <tbody>
                  {(s.carry || []).map((x, k) => <tr key={`c${k}`} className="is-carry"><td><Claim c={x.claim} /></td><td><b><MathText s={x.from} /></b></td></tr>)}
                  {done.filter((i) => stageOfRow(i) === si).map((i) => {
                    const r = all[i], rid = chosen[i] || r.reason, c = R[rid];
                    // the work behind a one-line theorem (two sums for "זווית חיצונית"): what a teacher wants to see
                    const work = rid === r.reason ? r.work : r.by && r.by[rid] && r.by[rid].work;
                    return (
                      <React.Fragment key={i}>
                        <tr className={`${autoLines.includes(i) ? 'is-carry' : ''}${work ? ' has-work' : ''}`.trim() || undefined}><td><Claim c={r.claim} /></td><td><b>{c.short}</b>{c.group !== 'written' && <span className="pv3-note-full"><MathText s={reasonFull(rid, r.claim, R)} /></span>}</td></tr>
                        {work && <tr className="is-work"><td colSpan={2}><span className="pv3-note-work"><MathText s={work} /></span></td></tr>}
                      </React.Fragment>
                    );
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
  const DIR = { use: 'משתמשים בצורה ← מה נובע ממנה?', prove: 'מוכיחים את הצורה ← בודקים מה מספיק', 'prove-use': 'קודם מוכיחים את הצורה, ואז משתמשים בה' };
  // a direction per part (check 3 g9c U3: סעיף א uses the given shape, סעיף ב proves one)
  const stageDirs = stages.some((s) => s.dir);
  const givenLit = help === 'given' && target && target.reason === 'given' ? text(target.claim) : null;
  const helpCard = help && R[help] ? R[help] : null;
  const longPlan = planChoices.some((id) => (R[id].short || '').length > 12);

  return (
    <div className="pv3-board" ref={topRef} style={{ '--pv3-thumb': `${thumbH || 140}px`, '--pv3-top': `${topH || 60}px` }}>
      <section className={`pv3-given${help === 'given' ? ' is-lit' : ''}`} aria-label="נתון וצריך להוכיח">
        <p className="pv3-given-t"><span className="pv3-tag is-given">נתון</span><GivenText s={p.given} lit={givenLit} /></p>
        {goalLine}
        {stageDirs
          ? stages.filter((s) => s.dir).map((s, i) => <p key={i} className={`pv3-dir is-${s.dir === 'use' ? 'use' : 'prove'}`}>{s.title && <b><MathText s={s.title} />: </b>}{DIR[s.dir]}</p>)
          : p.dir && <p className={`pv3-dir is-${p.dir === 'use' ? 'use' : 'prove'}`}>{DIR[p.dir]}</p>}
      </section>
      <div ref={sentinel} className="pv3-sentinel" aria-hidden="true" />
      <div className={`pv3-pin${pinned ? ' is-on' : ''}`} aria-hidden={!pinned} style={{ top: Math.max(0, topH - 4) }}>
        <div className="pv3-pin-in"><span className="pv3-tag is-goal">צ״ל</span><Claim c={goalNow} /></div>
      </div>

      <button type="button" className="pv3-tool" onClick={() => onOpenCard && onOpenCard(toolCard || keys[0] || ownReasons[0] || null)}>
        <span className="pv3-tool-ic"><TriSign /></span>
        {phase === 'plan'
          ? <span className="pv3-tool-t"><b className="is-ask">איזה משפט?</b> בוחרים אותו עכשיו</span>
          : toolCard && R[toolCard]
            ? <span className="pv3-tool-t"><b>{R[toolCard].short}</b> <MathText s={R[toolCard].plain} /></span>
            : keys.length
              ? <span className="pv3-tool-t"><b>המשפטים של הפרק</b> {keys.map((x) => R[x].short).join(' · ')}</span>
              : <span className="pv3-tool-t"><b>הנימוקים של הפרק</b> {ownReasons.map((x) => R[x].short).join(' · ')}</span>}
        <IcDown className="pv3-ic pv3-tool-go" />
      </button>

      <div className="pv3-stage">
        <Figure fig={fig} marks={marks} focus={focus} values={values} tap={tapMode} selected={sel} onTap={onTap} label={`הציור: ${p.given}`} nameOf={(id) => partIndex[id] && partIndex[id].name} />
      </div>

      <p className="pv3-now" aria-live="polite"><b>מה עושים עכשיו: </b>{now}</p>
      {(mode === 'last2' || mode === 'reasons') && planOne && <p className="pv3-plan"><span>התוכנית:</span> <MathText s={planOne} /></p>}

      <div className="pv3-table" ref={tableRef} role="table" aria-label="ההוכחה: טענה ונימוק">
        {stages.map((s, si) => {
          const lines = mode === 'example' || mode === 'reasons' || mode === 'last2' || mode === 'chips'
            ? s.rows.map((r) => r.i)
            : [...done.filter((i) => stageOfRow(i) === si), ...(pending != null && stageOfRow(pending) === si ? [pending] : [])];
          const allDone = free ? stageClosed(p, si, baseDone) : s.rows.every((r) => done.includes(r.i));
          const folded = fold && allDone && openStage !== si && si < curStage + (finished ? 1 : 0);
          // לבד / the exam: ONE empty "next line" row — never as many rows as the proof is long ("not on this screen")
          const empty = free && si === curStage && pending == null && !allDone ? 1 : 0;
          return (
            <div key={si} className="pv3-tstage">
              {s.title && (
                folded
                  ? <button type="button" className="pv3-fold" onClick={() => setOpenStage(si)}><IcCheck /><b>{stageTitle(s)}</b>{foldGoal(s) && <><span className="pv3-fold-sep" aria-hidden="true">·</span><Claim c={s.goal} /></>}</button>
                  : <p className="pv3-stage-t">{stageTitle(s)}</p>
              )}
              {!folded && si <= curStage && (s.carry || []).map((x, k) => (
                <div key={`c${k}`} role="row" className="pv3-row is-carry">
                  <span className="pv3-n" aria-hidden="true">·</span>
                  <span role="cell" className="pv3-claim"><Claim c={x.claim} /></span>
                  <span role="cell" className="pv3-reason"><span className="pv3-rchip is-static"><MathText s={x.from} /></span></span>
                </div>
              ))}
              {!folded && lines.map((i) => {
                const r = all[i], isDone = done.includes(i), isPend = pending === i;
                const showClaim = isDone || isPend || mode === 'reasons';
                const visible = mode === 'example' ? isDone : true;
                const active = target && target.i === i && !isDone;
                const rid = chosen[i] || r.reason;
                return (
                  <div key={i} role="row" className={`pv3-row${isDone ? ' is-done' : ''}${active ? ' is-active' : ''}${stripRow === i ? ' is-strip' : ''}${shownLines.includes(i) ? ' is-shown' : ''}${autoLines.includes(i) ? ' is-carry' : ''}`}>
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
              {!folded && empty > 0 && (
                <div className="pv3-row is-empty is-active" aria-hidden="true">
                  <span className="pv3-n">{done.length + 1}</span><span className="pv3-ph" /><span className="pv3-ph is-short" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {helpCard && <div ref={helpRef} className="pv3-help-wrap"><HelpStrip card={helpCard} lit={help === 'given' && target ? text(target.claim) : null} onOpenCard={onOpenCard} onClose={() => setHelp(null)} /></div>}
      {stripRow != null && done.includes(stripRow) && R[chosen[stripRow] || all[stripRow].reason] && (
        <div className="pv3-strip" aria-live="polite">
          <p className="pv3-strip-h"><b>{R[chosen[stripRow] || all[stripRow].reason].short}</b>{R[chosen[stripRow] || all[stripRow].reason].group === 'written' ? ' — כתוב בשאלה.' : ''}</p>
          {R[chosen[stripRow] || all[stripRow].reason].group !== 'written' && (() => {
            const id = chosen[stripRow] || all[stripRow].reason, c = R[id], full = reasonFull(id, all[stripRow].claim, R);
            // a halves line names both parts; a wording that only repeats the name shows the plain words instead
            return <p className="pv3-strip-w">{full !== c.full ? <MathText s={full} /> : stripWords(c) !== c.full ? <MathText s={stripWords(c)} /> : <Wording card={c} />}</p>;
          })()}
          {mode === 'example' && <p className="pv3-strip-why"><b>למה? </b><MathText s={whyOf(p, all[stripRow], R)} /></p>}
        </div>
      )}
      {/* ── the thumb zone (the feedback line sits on top of it: always in view, next to the answer) ── */}
      <div className="pv3-thumb" ref={thumbRef}>
        {fb && (
          <div className={`pv3-fb is-${fb.tone}`} role={fb.tone === 'warn' ? 'alert' : 'status'}>
            <p><MathText s={fb.text} /></p>
            {fb.why && <p className="pv3-fb-why"><b>למה? </b><MathText s={fb.why} /></p>}
          </div>
        )}
        {mode === 'example' && phase === 'why' && (
          <div className="pv3-ask">
            <p className="pv3-ask-q">למה מותר לכתוב <Claim c={rows[whyRow].claim} />?</p>
            <div className="pv3-chips is-two" role="group" aria-label="נימוקים">{shuffled(whyChoices, `${p.id}:why`).map((id) => <button key={id} type="button" className="pv3-chip" onClick={() => answerWhy(id)}>{R[id].short}</button>)}</div>
          </div>
        )}
        {phase === 'plan' && (
          <div className="pv3-ask">
            <p className="pv3-ask-q">איזה משפט מתאים להוכחה הזו?</p>
            <div className={`pv3-chips is-plan${longPlan ? ' is-long' : ''}`} style={{ '--n': planChoices.length }} role="group" aria-label="משפטים">
              {planChoices.map((id) => <button key={id} type="button" className="pv3-chip" onClick={() => pickPlan(id)}>{R[id].short}</button>)}
            </div>
          </div>
        )}
        {mode === 'reasons' && phase === 'reason' && target && (
          <div className="pv3-chips" role="group" aria-label="נימוקים">{reasonChipsOf(p, target, chapter.reasons, 3).map((id) => <button key={id} type="button" className="pv3-chip" onClick={() => tryReason(id)}>{R[id].short}</button>)}</div>
        )}
        {(mode === 'last2' || mode === 'chips') && phase === 'claim' && target && (
          <div className="pv3-chips" role="group" aria-label="טענות">{claimChipsOf(p, target, mode === 'chips' ? 4 : 3).map((c) => <button key={text(c)} type="button" className="pv3-chip is-math" onClick={() => tryClaim(c)}><Claim c={c} /></button>)}</div>
        )}
        {(mode === 'last2' || mode === 'chips') && phase === 'reason' && pending != null && (
          <div className="pv3-chips" role="group" aria-label="נימוקים">{reasonChipsOf(p, all[pending], chapter.reasons, 3).map((id) => <button key={id} type="button" className="pv3-chip" onClick={() => tryReason(id)}>{R[id].short}</button>)}</div>
        )}
        {free && phase === 'claim' && (
          <div className="pv3-build">
            {chooser ? (
              <div className="pv3-chips" role="group" aria-label="איזו?">
                <span className="pv3-build-l">איזו?</span>
                {chooser.map((id) => <button key={id} type="button" className="pv3-chip is-math" onClick={() => pick(id)}><MathText s={partIndex[id] ? `${partIndex[id].kind === 'ang' ? '∢' : ''}${partIndex[id].name}` : id} /></button>)}
              </div>
            ) : kind === 'list' ? (
              <div className="pv3-chips" role="group" aria-label="טענות">
                {target && claimChipsOf(p, target, 4, { noLater: true, also: eligible(p, done).filter((r) => r.i !== target.i).map((r) => r.claim) }).map((c) => <button key={text(c)} type="button" className="pv3-chip is-math" onClick={() => tryClaim(c)}><Claim c={c} /></button>)}
                <button type="button" className="pv3-link" onClick={() => { setKind(null); setFb(null); }}>חזרה לציור</button>
              </div>
            ) : (
              <div className="pv3-chips is-kinds" role="group" aria-label="מה משווים?">
                {[['seg', 'צלעות'], ['ang', 'זוויות'], ['tri', 'משולשים'], ...(lineKinds.has('ratio') ? [['ratio', 'יחס']] : []), ...(lineKinds.has('shape') ? [['shape', 'צורה']] : []), ['list', 'מרשימה']].map(([k, he]) => (
                  <button key={k} type="button" className={`pv3-chip${kind === k ? ' is-on' : ''}`} aria-pressed={kind === k} onClick={() => { setKind(k); setSel([]); setChooser(null); setFb(null); }}>{he}</button>
                ))}
              </div>
            )}
            {(kind === 'seg' || kind === 'ang' || kind === 'tri' || kind === 'ratio' || kind === 'shape') && (
              <div className="pv3-preview">
                {/* the draft is maths: one left-to-right island ("△ABC ≅ △___" never flips) */}
                <span className="pv3-preview-c">{preview ? <Claim c={preview} /> : draft && (kind !== 'shape' || sel.length) ? <bdi dir="ltr" className="pv3-m pv3-draft">{draft}</bdi> : sel.length === 1 ? <MathText s={`${kind === 'ang' ? '∢' : ''}${partIndex[sel[0]] ? partIndex[sel[0]].name : ''} = …`} /> : <span className="pv3-muted">{kind === 'seg' ? 'נוגעים בצלע' : kind === 'ang' ? 'נוגעים בזווית' : kind === 'ratio' ? 'נוגעים בצלע' : 'נוגעים בקודקוד'}</span>}</span>
                {self && !preview && <button type="button" className="pv3-chip is-math is-self" onClick={() => tryClaim(self)}><Claim c={self} /><small>בשני המשולשים</small></button>}
                {!preview && [...fromSide, ...fromCorners, ...triBoth, ...segBoth].map((c) => <button key={text(c)} type="button" className="pv3-chip is-math is-self" onClick={() => tryClaim(c)}><Claim c={c} /></button>)}
                {extraChips.map((c) => <button key={text(c)} type="button" className="pv3-chip is-math is-self" onClick={() => tryClaim(c)}><Claim c={c} /></button>)}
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

      {sheet && <ReasonSheet R={R} ids={chapter.reasons} claim={pending != null ? all[pending].claim : null} onPick={tryReason} onClose={() => setSheet(false)} />}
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
