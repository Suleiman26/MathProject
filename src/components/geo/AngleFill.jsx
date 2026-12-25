'use client';
/* AngleFill: the student types the missing angles ON THE DRAWING (Sulaiman, fixes board #224, #241). THE one tool for it: use it for every
   exercise whose drawing has several "?" angles. It is a StepRun "own" step (src/topics/statistics/more-run.jsx):
     { kind: 'own', Comp: AngleFill, props: { label, fig, h, figLabel, parts, sys, extra? } }
   - every open angle shows a tappable "?"; a tap on it, or on the angle itself, opens a small box right there. Any order
   - "בדיקה" checks everything that is typed: what is right becomes a normal number of the drawing at once and is never marked again; a wrong one
     keeps its box and gets ONE message (one stats row; the same wrong number again is only a yellow note). 3 wrong in one angle → "הצגת הזווית" for it
   - optional, for the chosen angle: "מוסיפים חישוב" (../eqbox/OwnCalc.jsx) and "מוסיפים משוואה" (../eqbox/SolveInSteps.jsx). The result is written
     into the box on the drawing. An equation is judged by its meaning (../eqbox/own-eq.js), nothing in the helpers is counted
   - each angle that was found gets a line under the drawing: the student's own equation / calculation, or the plain way
   parts, sys: see ./angle-fill.js. fig: geo-core figure whose asked angles carry their final `value` (laid out once, nothing moves).
   h = the height of the drawing · veil = more veil of GeoFig (what is not asked and not shown yet) · extra(L) = more SVG on it (e.g. the square of a right angle, in a later step).
   Styles: src/styles/angle-fill.css (af-) */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import '@/styles/angle-fill.css';
import GeoFig from './GeoFig';
import { svgPoint } from './Handle';
import { STAGE_W, layout } from './geo-core';
import { SEEN, TEXT, boxSpot, checkAll, lineOf, specOf, spotOf, tapped } from './angle-fill';
import { checkCalc, checkOwn } from '../eqbox/own-eq';
import OwnCalc from '../eqbox/OwnCalc';
import SolveInSteps from '../eqbox/SolveInSteps';
import { Glued, bringUp, keepAboveKeypad, kpOpen, fine, now as clock, AGAIN_MS } from '../../topics/statistics/more-ui';

const BOX = { w: 54, h: 34 };
const pct = (v, all) => `${(100 * v) / all}%`;
const say = (name) => name.replace('∢', 'זווית ');

export default function AngleFill({ label, fig, h, figLabel, parts, sys, veil: more = {}, extra, onEnd }) {
  const [vals, setVals] = useState({});            // id → what is typed
  const [over, setOver] = useState([]);            // [{ id, how: 'done' | 'shown', mine }], in the order they were found
  const [at, setAt] = useState(null);              // the chosen angle
  const [bad, setBad] = useState([]);
  const [tries, setTries] = useState({});
  const [msg, setMsg] = useState(null);            // { err, text, seq }
  const [been, setBeen] = useState([]);            // the angles that were chosen: their helpers stay as they were left
  const [aiding, setAiding] = useState(false);     // a helper is in use: the bar and its message make room for it
  const seen = useRef({}), mine = useRef({}), seq = useRef(0), last = useRef({ at: -1e9, v: '' }), showAt = useRef(-1e9);
  const wrap = useRef(null), stage = useRef(null), bar = useRef(null), note = useRef(null), inp = useRef(null);
  const L = useMemo(() => layout(fig, { W: STAGE_W, H: h }), [fig, h]);
  const found = over.map((x) => x.id), open = parts.filter((p) => !found.includes(p.id)), p = open.find((x) => x.id === at) || null;
  const tell = (err, text) => { seq.current += 1; setMsg({ err, text, seq: seq.current }); };

  // the box opened by a tap has to take the focus inside that tap (phones), so in the layout effect
  useLayoutEffect(() => { if (at && inp.current) { try { inp.current.focus({ preventScroll: true }); inp.current.select(); } catch (e) {} } }, [at]);
  // the whole drawing, "בדיקה" and the message stay in sight above the keypad
  const inSight = () => { if (kpOpen()) keepAboveKeypad([note.current, bar.current], stage.current); else bringUp(note.current || bar.current, stage.current); };
  useEffect(() => { if (!at && !msg) return undefined; const t = setTimeout(inSight, msg ? 160 : 110); return () => clearTimeout(t); }, [at, msg]);

  /** the keypad is gone and the top bar is back: the whole drawing under it */
  const home = () => setTimeout(() => { const el = (wrap.current && wrap.current.querySelector('.af-hint')) || stage.current, r = el && el.getBoundingClientRect(); if (r && r.top < 70) window.scrollBy({ top: r.top - 74, behavior: 'instant' }); }, 260);
  function choose(id) {
    if (!id) return;
    if (id === at) { if (inp.current) inp.current.focus({ preventScroll: true }); return; }
    setAt(id); setMsg(null); setAiding(false); setBeen((b) => (b.includes(id) ? b : [...b, id]));
  }
  function tapAt(e) {
    if (!open.length || e.target === inp.current) return;
    const own = e.target.closest && e.target.closest('.af-q');
    if (own && !e.detail) { choose(own.dataset.id); return; }                 // Enter / Space on a "?"
    const svg = stage.current.querySelector('svg.gk-fig'), q = svgPoint(svg, e.clientX, e.clientY);
    choose((q && tapped(L, q, open.map((x) => x.id))) || (own && own.dataset.id));
  }
  function close(ids, how) {
    const next = [...over, ...ids.map((id) => ({ id, how, mine: how === 'done' ? mine.current[id] : null }))];
    setOver(next);
    if (next.length === parts.length) { setAt(null); onEnd(next.every((x) => x.how === 'done') ? 'done' : 'shown'); }
    return next;
  }
  function verify() {
    const key = JSON.stringify(vals) + at, g = last.current, twice = clock() - g.at < AGAIN_MS && g.v === key;   // a double tap is one try
    last.current = { at: clock(), v: key };
    if (twice) return;
    setAiding(false);
    const r = checkAll(parts, sys, vals, found, seen.current, at);
    if (r.empty) { tell(false, TEXT.empty(p.name)); if (inp.current) inp.current.focus({ preventScroll: true }); return; }
    if (r.note) { setAt(r.at); tell(false, r.note); return; }
    if (r.right.length) close(r.right, 'done');
    setBad(r.wrong.map((x) => x.id));
    if (!r.wrong.length) { setAt(null); setMsg(null); home(); return; }
    const fresh = r.wrong.filter((x) => !x.again), w = fresh[0] || r.wrong[0];   // the open box and the message are of the same angle
    setTries((t) => { const n = { ...t }; fresh.forEach((x) => { n[x.id] = (n[x.id] || 0) + 1; if (n[x.id] === 3) showAt.current = clock(); }); return n; });
    setAt(w.id); setBeen((b) => (b.includes(w.id) ? b : [...b, w.id]));
    tell(!!fresh.length, fresh.length ? w.msg : `${SEEN}. ${w.msg}`);
    if (fine()) setTimeout(() => { if (inp.current) { inp.current.focus({ preventScroll: true }); inp.current.select(); } }, 0);
  }
  function show() { if (clock() - showAt.current < AGAIN_MS) return; const id = at; setAt(null); setMsg(null); setBad((b) => b.filter((x) => x !== id)); close([id], 'shown'); home(); }
  function edit(id, v) { setVals((o) => ({ ...o, [id]: v })); setBad((b) => b.filter((x) => x !== id)); if (msg && !msg.err) setMsg(null); }
  /** a helper found the number: it is written on the drawing, and the drawing comes back into view */
  function fill(id, v, how) {
    if (how) mine.current[id] = how;
    edit(id, v); setMsg(null);
    setAiding(false); home();
  }

  const veil = { ...more };
  for (const x of parts) veil[x.id] = found.includes(x.id) ? (over.find((o) => o.id === x.id).how === 'done' ? 'found' : 'shown') : x.id === at ? 'ask' : 'wait';
  const status = open.length ? 'open' : over.every((x) => x.how === 'done') ? 'done' : 'shown', spot = p && boxSpot(L, p.id, BOX.w, BOX.h);
  return (
    <div className={`step-card af${status === 'done' ? ' done' : ''}${status === 'open' ? ' is-live' : ''}${aiding ? ' is-aiding' : ''}`} ref={wrap}>
      <div className="step-label af-label">{label}</div>
      {status === 'open' && <p className="af-hint"><Glued text={p ? TEXT.write(p.name) : over.length ? TEXT.more : TEXT.start} /></p>}
      <div data-kp-scope="">
        <div className="af-stage" ref={stage} onClick={tapAt}>
          <GeoFig fig={fig} h={h} veil={veil} label={figLabel}>{extra || null}</GeoFig>
          {open.length > 0 && (
            <div className="af-over">
              {open.filter((x) => x !== p).map((x) => {
                const t = spotOf(L, x.id), v = String(vals[x.id] ?? '').trim();
                return (
                  <button key={x.id} type="button" className={`af-q${v ? ' has-v' : ''}${bad.includes(x.id) ? ' is-bad' : ''}`} data-id={x.id} style={{ left: pct(t.x, L.W), top: pct(t.y, L.H) }}
                    aria-label={v ? `${say(x.name)}: ${v}, עוד לא נבדק` : `${say(x.name)}: לחצו כדי לכתוב`}><span dir="ltr">{v ? `${v.replace('°', '')}°` : '?'}</span></button>
                );
              })}
              {p && (
                <span className="af-box" key={p.id} dir="ltr" style={{ left: pct(spot.x, L.W), top: pct(spot.y, L.H) }}>
                  <input ref={inp} type="text" dir="ltr" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={6} data-kp-mode="num"
                    className={`af-in${bad.includes(p.id) ? ' bad' : ''}`} value={vals[p.id] ?? ''} aria-label={say(p.name)} onFocus={() => setAiding(false)} onChange={(e) => edit(p.id, e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } else if (e.key === 'Escape') setAt(null); }} />
                  <i aria-hidden="true">°</i>
                </span>
              )}
            </div>
          )}
        </div>
        {p && (
          <div className="af-bar" ref={bar}>
            <span className="af-name"><Glued text={`[[${p.name}${String(vals[p.id] ?? '').trim() ? ` = ${String(vals[p.id]).replace('°', '')}°` : ' = ?'}]]`.replace('= ?', '=')} /></span>
            {(tries[p.id] || 0) >= 3 && <button type="button" className="btn af-show" onClick={show}>{TEXT.show}</button>}
            <button type="button" className="btn bp af-check" data-kp-ok="" onClick={verify}>{TEXT.check}</button>
          </div>
        )}
        {msg && <div key={msg.seq} ref={note} className={msg.err ? 'fb err af-fb' : 'feedback-warn af-fb'}><Glued text={msg.text} /></div>}
      </div>
      {been.map((id) => {
        const x = parts.find((q) => q.id === id);
        if (found.includes(id)) return null;
        const spec = () => specOf(x, parts, sys, found);
        return (
          <div className="af-aids" key={id} hidden={id !== at} onFocus={() => setAiding(true)}>
            <OwnCalc check={(s) => checkCalc(spec(), s)} ask={`כתבו חישוב שנותן את [[${x.name}]]`} keep={stage} openText={TEXT.calc} doneText={TEXT.done} onDone={(v, line) => fill(id, v, { calc: line })} />
            <SolveInSteps standard={x.eq} tone="topic" openText={TEXT.eq} doneText={TEXT.done} keepAbove onSolved={(v) => fill(id, v, mine.current[`eq${id}`])}
              write={{ ask: `כתבו משוואה שבה [[x]] היא [[${x.name}]]`, extras: '', check: (s) => { const r = checkOwn(spec(), s); if (r.ok) mine.current[`eq${id}`] = { eq: r.eq }; return r; } }} />
          </div>
        );
      })}
      {over.length > 0 && (
        <ul className="af-found">
          {over.map((o) => { const x = parts.find((q) => q.id === o.id); return <li key={o.id} className={o.how === 'done' ? 'step-done af-ln' : 'af-ln'}><span><Glued text={lineOf(x, o.mine)} /></span>{!o.mine && <small><Glued text={x.why} /></small>}</li>; })}
        </ul>
      )}
    </div>
  );
}
