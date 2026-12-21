'use client';
/* Shared screen parts of the inequalities "תרגול נוסף" types (qtypes ineq-*, plan-inequalities-1.md §2).
   IQRun     the statistics StepRun frame (../statistics/more-run.jsx, imported, not copied) with the math styles of the
             "חדש" module (NW_CSS): chapters 1 and 2 do not load them by themselves (as PPRun does in the parabola topic).
   SegLine   a segment between two numbers in the look of Sulaiman's small ray drawing (IqMiniLine, ./Topic.jsx): 300 wide,
             circles r 9, every whole number from lo − 1 to hi + 1. His NumberLineStatic is 640 wide for −15…15, so on a phone
             a full and an empty circle look the same. (IqMiniLine itself is imported only by WhatsWrong.jsx: no import circle.)
   PickMany  a StepRun 'own' step: number chips to mark, one "בדיקה". { label, ask, items: [number] or [{ key: number, text }]
             (then check gets the keys), none = its own yellow note, check(marked) →
             { ok: true } | { msg, bad? }, solved, onEnd }. One .step-card with a FIXED .step-label (names every stats row).
             Nothing marked → a yellow note (not a try, not counted). Wrong → ONE new small "fb err" (one stats row per
             check), the chip it talks about outlined (bad). Right → the chips go, `solved` is drawn, the card turns "done",
             onEnd('done'). 3 wrong checks → "הצגת התשובה" (onEnd('shown')). Double taps: a window capture listener
             (mp-runtime listens on the document in the capture phase): "בדיקה" again within 400ms with the same marks = the
             same try; "הצגת התשובה" ignores taps for 400ms after it appears. Held Enter = one check.
   Styles: src/styles/qt-iq-kit.css (iqk-*) + the number step's qt-st-num.css. Logic: ./iq-kit.js */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-iq-kit.css';
import StepRun, { RUN_TEXT } from '../statistics/more-run';
import { Glued, bringUp, now, AGAIN_MS } from '../statistics/more-ui';
import { NW_CSS } from '../new/engine-css.js';
import { num, segAxis, axisNum } from './iq-kit';

export { Glued };

export function IQRun(props) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <StepRun {...props} cls={`iqk ${props.cls || ''}`} />
    </>
  );
}

const INK = '#334155', C = '#7c3aed';   // his own colours (IqMiniLine)
export function SegLine({ lo, hi, cl, ch }) {
  const a = segAxis(lo, hi);
  const dot = (v, full) => <circle cx={a.at(v)} cy={30} r={9} fill={full ? C : '#fff'} stroke={C} strokeWidth={3} />;
  const say = (full) => (full ? 'עיגול מלא' : 'עיגול ריק');
  return (
    <svg className="iqk-line" viewBox="0 0 300 78" role="img" aria-label={`קטע על ציר המספרים: ${say(cl)} בקצה השמאלי, ${say(ch)} בקצה הימני`}>
      <line x1={4} y1={48} x2={296} y2={48} stroke={INK} strokeWidth={2} />
      {a.ticks.map((t) => (
        <g key={t.v}>
          <line x1={t.x} y1={44} x2={t.x} y2={52} stroke="#64748b" strokeWidth={1.5} />
          <text x={t.x} y={70} textAnchor="middle" fontSize="14" fontWeight="600" fill={INK}>{axisNum(t.v)}</text>
        </g>
      ))}
      <line x1={a.at(lo)} y1={30} x2={a.at(hi)} y2={30} stroke={C} strokeWidth={6} />
      {dot(lo, cl)}{dot(hi, ch)}
    </svg>
  );
}

export const NONE_MARKED = 'סמנו לפחות מספר אחד';

export function PickMany({ label, ask, items, check, solved, none = NONE_MARKED, onEnd }) {
  const [on, setOn] = useState([]);
  const [msg, setMsg] = useState(null);          // { kind: 'err' | 'warn', text, bad, seq }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open');  // 'open' | 'done' | 'shown'
  const seq = useRef(0);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const live = useRef('');
  const wrap = useRef(null);
  const askRef = useRef(null);
  const msgRef = useRef(null);
  live.current = [...on].sort((p, q) => p - q).join('|');

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.stn-check, .stn-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      let block;
      if (t.classList.contains('stn-check')) { const g = again.current; block = !!g && n - g.at < AGAIN_MS && g.v === live.current; }
      else block = n - showAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, askRef.current), 160);
    return () => clearTimeout(t);
  }, [msg]);

  function say(m) { seq.current += 1; setMsg({ ...m, seq: seq.current }); }
  function end(st) { setMsg(null); setStatus(st); onEnd(st); }
  function toggle(v) {
    if (status !== 'open') return;
    setOn((o) => (o.includes(v) ? o.filter((x) => x !== v) : [...o, v]));
    setMsg((m) => (m && m.kind === 'err' ? { ...m, bad: null } : null));   // the message stays (it still helps), the outline goes
  }
  function verify() {
    if (status !== 'open') return;
    const g = again.current;
    if (g && now() - g.at < AGAIN_MS && g.v === live.current) return;
    if (!on.length) { say({ kind: 'warn', text: none }); return; }
    const r = check([...on].sort((p, q) => p - q));
    if (r.ok) { end('done'); return; }
    again.current = { at: now(), v: live.current };
    if (tries + 1 === 3) showAt.current = now();
    setTries((n) => n + 1);
    say({ kind: 'err', text: r.msg, bad: r.bad === undefined ? null : r.bad });
  }
  function show() {
    if (status !== 'open' || now() - showAt.current < AGAIN_MS) return;
    end('shown');
  }

  const open = status === 'open';
  return (
    <div className={`step-card stn-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}`} ref={wrap}>
      <div className="step-label stn-label">{label}</div>
      {open && (
        <div className="stn-ask" ref={askRef}>
          <p className="srn-ask"><Glued text={ask} /></p>
          <div className="iqk-chips" dir="ltr" role="group" aria-label={label}>
            {items.map((q) => (typeof q === 'number' ? { key: q, text: `[[${num(q)}]]` } : q)).map(({ key: v, text }) => (
              <button key={v} type="button" aria-pressed={on.includes(v)} onClick={() => toggle(v)}
                className={`iqk-chip${on.includes(v) ? ' is-on' : ''}${msg && msg.bad === v ? ' is-bad' : ''}`}><Glued text={text} /></button>
            ))}
          </div>
          <div className={`stn-go${tries >= 3 ? ' has-show' : ''}`}>
            <button type="button" className="btn bp stn-check" onClick={verify}>{RUN_TEXT.check}</button>
            {tries >= 3 && <button type="button" className="btn stn-show" onClick={show}>{RUN_TEXT.show}</button>}
          </div>
          {msg && (
            <div key={msg.seq} ref={msgRef} className={msg.kind === 'err' ? 'fb err stn-fb' : 'feedback-warn stn-warn'}>
              <p className="stn-fb-ln"><Glued text={msg.text} /></p>
            </div>
          )}
        </div>
      )}
      {!open && <div className="stn-solved">{status === 'done' && <span className="stn-tick" aria-hidden="true">✓</span>}{solved}</div>}
    </div>
  );
}

/** a PickMany step for StepRun */
export const pickStep = (props) => ({ kind: 'own', Comp: PickMany, props });
/** the intro line above a number step whose rows read "x = ▢" left to right */
export const LtrAsk = ({ text }) => <p className="srn-ask iqk-ltr"><Glued text={text} /></p>;
export const Ask = ({ text }) => <p className="srn-ask"><Glued text={text} /></p>;
export const Solved = ({ text }) => <p className="srn-solved-ln"><Glued text={text} /></p>;
