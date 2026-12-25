'use client';
/* The geometry kit's new step kinds (qtypes geometry plan v2 §3, K0a). Each one is a StepRun "own" step
   (src/topics/statistics/more-run.jsx: { kind:'own', Comp, props }): it renders its own .step-card with a FIXED
   .step-label (it names every stats row) and calls onEnd('done' | 'shown') once.
     MultiStep  tick several, one "בדיקה" (tri-4-1-c, qd-6-2-c, tri-3-8-e, tri-3-10-f)
                props: label, ask, opts [{ key, text, fig? }], right [keys], why?
                msg(picked keys) → text (batch B1): the message of a wrong set; nothing (or no msg) = the general line
                "בדיקה" with nothing ticked and the same wrong ticks again (in any order) = a yellow note, never a try or a stats row
     SetStep    type ALL the values, in any order, one chip each (tri-2-1-c)   props: label, ask, right [numbers], unit
     FillStep   fill a figure: several values, each checked by itself, in any order (tri-3-9-a)
                props: label, fig, h ('snug'), figLabel, parts [{ id (the figure's part), name ('∢BAM'), answer, unit, msg(v, found) → text }]
                Order: figure, answer row, message (a place of fixed height), the list: on a phone the figure, the box and the
                message stay in sight above the keypad. hint = the quiet line before a message.
                The figure is laid out once with the final values (GeoFig veil), so nothing moves; the part asked now has the
                accent "?", the others a quiet one; a tap on a "?" or on the list goes to that part. found = the ids already
                on the screen (a message may use only those). One stats row per check; the same wrong value again on the same
                part is not a new try (yellow note); 3 wrong on one part → "הצגת התשובה" for that part only.
     EqStep     pick the equation, then solve it in the shared EqBox (the EQ ideas)
                props: label, ask, pick? { opts [equations], right }, equation, answer, letter, solvedText
                pick.msg(equation) → the message of a wrong equation. The same wrong one again is not a new try (yellow note)
                Not only geometry (2026-12-21): box {} = more EqBox props (goal, chips, cross, domain, whole, hint,
                onStep…); accept(result) = what counts as solved (refused = a message, counted, the tool starts over);
                solvedText = text or (result) => text, default the line the student reached; a list = one line each; shownText = the line for
                "הצגת התשובה", which appears after SHOW_AFTER steps in the tool (no shownText = no such button)
     FigStep    a figure task in a step card (TF / SL / DR / GR / PC from K0b on)
                props: label, ask, init, stage(state) → the figure, render(state) → the controls, check(value) →
                { ok, msg, empty? }, answer; state = { value, set, locked, shown, bad, ok }.
                For the shared slider step (src/components/slide), optional: state.tested = the last value checked and
                found wrong (null until then), state.check = the same as "בדיקה" (Enter on a slider); solved = the line
                under a finished step; sameNote(value) = a value already marked wrong is not a new try: it gets this
                yellow note (nothing when its message is still on the screen, only the ✕ comes back);
                keyOf(value) → string = when two values are the same try (default: the same JSON);
                clearNote = a yellow note goes as soon as the value changes; clearNote 'all' = the red message too (it spoke of
                what is no longer on the screen)
                Batch B1, all optional (without them a step draws and counts exactly as before):
                onValue(value, shown) = the finished value, called just before onEnd (shown: true after "הצגת התשובה")
                once = "בדיקה" with a value already marked wrong never reaches the page's stats (dropped at the window like a
                double tap): only the ✕ comes back, with sameNote(value) or, without it, SEEN + the same message as a yellow note
                slot(state) → text = the message has a place of its own ABOVE "בדיקה" (72px, kept while the step is open; this quiet
                text until there is a message): nothing moves when a message comes
                check(value) may also give `value` (2026-12-25, #240): the value as it looks after this check (e.g. what is already right is marked
                and stays); with `empty`, `part: true` = "right so far, not all": a yellow line, no mistake and no stats row, but it counts
                towards "הצגת התשובה", so nobody is stuck
                The figure is drawn ABOVE the step card, never inside it: a 288 stage cannot fit inside a card AND a
                step card on a 320px phone (it would cover the step card's border); at card level it bleeds into the
                card's padding and stays 1:1.
   Shared rules: one full-width 48px "בדיקה"; a wrong check = ONE new short `fb err` line (small: the stats trap) and the
   wrong parts turn bad (never colour alone: ✕); after 3 wrong checks "הצגת התשובה" (nothing counted); right = the card
   turns .done (one ok row). Double taps: a window capture-phase listener (mp-runtime listens on the document in the
   capture phase, so stopPropagation in onClick is too late) drops "בדיקה" again within 400ms with the same answer, and
   "הצגת התשובה" for 400ms after it appears; held Enter (e.repeat) = one check. Styles: src/styles/qt-geo-kit.css.
   Shell, Go and Fb are exported for the shared sorting step (src/components/sort/SortStep.jsx). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import EqBox from '@/components/eqbox/EqBox';
import GeoFig from './GeoFig';
import { svgPoint } from './Handle';
import { Glued, fine, now, AGAIN_MS, bringUp } from '../../topics/statistics/more-ui';
import { checkMulti, checkSet, readValue, eqSolved, multiText, fillItemClass, SEEN } from './steps-core';

export const STEP_TEXT = { check: 'בדיקה', show: 'הצגת התשובה', add: 'הוספה' };

/* the check / show machinery every kind shares. repeat (optional): { is() → true when "בדיקה" would mark again what is
   already marked wrong, run() = what to do instead } in a ref: the press is dropped before mp-runtime sees it, so nothing is counted */
function useCheck(snapshot, repeat) {
  const wrap = useRef(null);
  const again = useRef(null);
  const showAt = useRef(-1e9);
  const live = useRef('');
  live.current = snapshot;
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.gk-check, .gk-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      const g = again.current;
      const block = t.classList.contains('gk-check') ? !!g && n - g.at < AGAIN_MS && g.v === live.current : n - showAt.current < AGAIN_MS;
      const rep = !block && repeat && repeat.current;
      if (rep && t.classList.contains('gk-check') && rep.is()) { e.stopPropagation(); e.preventDefault(); rep.run(); return; }
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const same = () => { const g = again.current; return !!g && now() - g.at < AGAIN_MS && g.v === live.current; };
  const wrongAt = (tries, v = live.current) => { again.current = { at: now(), v }; if (tries + 1 === 3) showAt.current = now(); };
  const showBlocked = () => now() - showAt.current < AGAIN_MS;
  return { wrap, same, wrongAt, showBlocked };
}

export function Shell({ label, ask, status, wrap, children, cls = '' }) {
  return (
    <div className={`step-card gk-step${status === 'done' ? ' done' : ''}${status === 'shown' ? ' gk-was-shown' : ''} ${cls}`} ref={wrap}>
      <div className="step-label gk-step-label">{label}</div>
      {ask && <p className="gk-ask">{typeof ask === 'string' ? <Glued text={ask} /> : ask}</p>}
      {children}
    </div>
  );
}

export function Go({ tries, open, onCheck, onShow, kpOk = true }) {
  if (!open) return null;
  return (
    <div className={`gk-go${tries >= 3 ? ' has-show' : ''}`}>
      <button type="button" className="btn bp gk-check" data-kp-ok={kpOk ? '' : undefined} onClick={onCheck}>{STEP_TEXT.check}</button>
      {tries >= 3 && <button type="button" className="btn gk-show" onClick={onShow}>{STEP_TEXT.show}</button>}
    </div>
  );
}

export function Fb({ msg }) {
  const ref = useRef(null);
  useEffect(() => { if (msg) { const t = setTimeout(() => bringUp(ref.current), 160); return () => clearTimeout(t); } return undefined; }, [msg]);
  if (!msg) return null;
  return <div key={msg.seq} ref={ref} className="fb err gk-fb"><Glued text={msg.text} /></div>;
}

/* a yellow line: not a new try, nothing counted */
export { SEEN };
export function Note({ msg }) { return <div key={msg.seq} className="feedback-warn gk-warn"><Glued text={msg.text} /></div>; }

/* ── MultiStep ───────────────────────────────────────────────────────────── */
export function MultiStep({ label, ask, opts, right, why, msg: say, onEnd }) {
  const [picked, setPicked] = useState([]);
  const [bad, setBad] = useState([]);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const [status, setStatus] = useState('open');
  const seq = useRef(0);
  const seen = useRef([]);                         // the wrong sets already checked
  const again = useRef(null);
  const setKey = picked.slice().sort().join('|');
  const { wrap, same, wrongAt, showBlocked } = useCheck(setKey, again);
  const open = status === 'open';
  const toggle = (k) => { if (!open) return; setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k])); setBad((b) => b.filter((x) => x !== k)); setMsg((m) => (say || (m && m.warn) ? null : m)); };
  again.current = { is: () => open && seen.current.includes(setKey), run: () => repeated() };
  function repeated() { setBad(checkMulti(picked, right).wrong); setMsg({ seq: ++seq.current, text: `${SEEN}. ${multiText(picked, right, say)}`, warn: true }); }
  function verify() {
    if (!open || same()) return;
    if (!picked.length) { setMsg({ seq: ++seq.current, text: 'סמנו לפחות תשובה אחת', warn: true }); return; }
    if (seen.current.includes(setKey)) { repeated(); return; }
    const r = checkMulti(picked, right);
    if (r.ok) { setMsg(null); setBad([]); setStatus('done'); onEnd('done'); return; }
    wrongAt(tries); setTries((n) => n + 1); setBad(r.wrong); seen.current.push(setKey);
    setMsg({ seq: ++seq.current, text: multiText(picked, right, say) });
  }
  function show() { if (!open || showBlocked()) return; setMsg(null); setStatus('shown'); onEnd('shown'); }
  return (
    <Shell label={label} ask={ask} status={status} wrap={wrap}>
      <div className={`gk-opts${opts.some((o) => o.fig) ? ' has-fig' : ''}`} role="group" aria-label={label}>
        {opts.map((o) => {
          const on = picked.includes(o.key), isR = right.includes(o.key);
          const st = status === 'done' ? (on ? ' is-ok' : '') : status === 'shown' ? (isR ? ' is-reveal' : ' is-off') : bad.includes(o.key) ? ' is-bad' : '';
          return (
            <button key={o.key} type="button" className={`gk-opt${on ? ' is-on' : ''}${st}`} aria-pressed={on} disabled={!open} onClick={() => toggle(o.key)}>
              <span className="gk-box" aria-hidden="true" />
              {o.fig && <span className="gk-opt-fig">{o.fig}</span>}
              <span className="gk-opt-t"><Glued text={o.text} /></span>
            </button>
          );
        })}
      </div>
      <Go tries={tries} open={open} onCheck={verify} onShow={show} kpOk={false} />
      {open && (msg && msg.warn ? <Note msg={msg} /> : <Fb msg={msg} />)}
      {status === 'done' && why && <p className="gk-why"><Glued text={why} /></p>}
    </Shell>
  );
}

/* ── SetStep ─────────────────────────────────────────────────────────────── */
export function SetStep({ label, ask, right, unit = '', onEnd }) {
  const [chips, setChips] = useState([]);
  const [box, setBox] = useState('');
  const [bad, setBad] = useState([]);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const [status, setStatus] = useState('open');
  const seq = useRef(0);
  const inp = useRef(null);
  const { wrap, same, wrongAt, showBlocked } = useCheck(chips.join('|'));
  const open = status === 'open';
  function add() {
    if (!open) return;
    const t = box.trim();
    if (!t) { if (chips.length) verify(); return; }
    if (!readValue(t)) { setMsg({ seq: ++seq.current, text: 'כתבו מספר', warn: true }); return; }
    if (chips.length >= 6) return;
    setChips((c) => [...c, t.replace(/°$/, '')]); setBox(''); setMsg(null);
    if (fine() && inp.current) inp.current.focus({ preventScroll: true });
  }
  const drop = (i) => { if (!open) return; setChips((c) => c.filter((_, k) => k !== i)); setBad([]); };
  function verify() {
    if (!open || same()) return;
    const all = box.trim() && readValue(box) ? [...chips, box.trim().replace(/°$/, '')] : chips;
    if (all !== chips) { setChips(all); setBox(''); }
    if (!all.length) { setMsg(null); return; }
    const r = checkSet(all, right);
    if (r.ok) { setMsg(null); setBad([]); setStatus('done'); onEnd('done'); return; }
    wrongAt(tries); setTries((n) => n + 1); setBad([...r.extra, ...r.dup]);
    const text = r.extra.length ? 'יש ערך שלא מתאים' : r.dup.length ? 'אותו ערך מופיע פעמיים' : r.missed === 1 ? 'חסר עוד ערך אחד' : `חסרים עוד ${r.missed} ערכים`;
    setMsg({ seq: ++seq.current, text });
  }
  function show() { if (!open || showBlocked()) return; setMsg(null); setStatus('shown'); onEnd('shown'); }
  return (
    <Shell label={label} ask={ask} status={status} wrap={wrap}>
      <div className="gk-set" dir="ltr">
        {(open ? chips : status === 'done' ? chips : right.map(String)).map((c, i) => (
          <span key={`${c}-${i}`} className={`gk-chip${bad.includes(i) && open ? ' is-bad' : ''}${status === 'done' ? ' is-ok' : ''}`}>
            <span className="gk-chip-v">{c}{unit}</span>
            {open && <button type="button" className="gk-chip-x" aria-label={`הסרת ${c}`} onClick={() => drop(i)}>×</button>}
          </span>
        ))}
        {open && (
          <span className="gk-set-in" data-kp-scope="">
            <input
              ref={inp} type="text" dir="ltr" inputMode="decimal" autoComplete="off" className="gk-in" value={box} maxLength={7}
              aria-label="ערך" data-kp-mode="num" onChange={(e) => setBox(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) add(); } }}
            />
            {unit && <span className="gk-unit">{unit}</span>}
            <button type="button" className="btn gk-add" data-kp-ok="" onClick={add}>{STEP_TEXT.add}</button>
          </span>
        )}
      </div>
      <Go tries={tries} open={open} onCheck={verify} onShow={show} kpOk={false} />
      {open && msg && (msg.warn ? <div key={msg.seq} className="feedback-warn gk-warn">{msg.text}</div> : <Fb msg={msg} />)}
    </Shell>
  );
}

/* ── EqStep ──────────────────────────────────────────────────────────────── */
const SHOW_AFTER = 8;
export function EqStep({ label, ask, pick, equation, answer, letter = 'x', solvedText, shownText, refusedText = 'זו לא הצורה שביקשנו, פתרו שוב', box = {}, accept, onEnd }) {
  const [phase, setPhase] = useState(pick ? 'pick' : 'solve');
  const [said, setSaid] = useState(null);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const [status, setStatus] = useState('open');
  const [text, setText] = useState(null);
  const [round, setRound] = useState(0);
  const [moves, setMoves] = useState(0);
  const firstTry = useRef(true);
  const seq = useRef(0);
  const picked = useRef([]);                       // the wrong equations already checked
  const { wrap, same, wrongAt, showBlocked } = useCheck(`${phase}:${said}`);
  function verify() {
    if (phase !== 'pick' || !said || same()) return;
    if (said === pick.right) { setMsg(null); setPhase('solve'); return; }
    const own = pick.msg && pick.msg(said);
    if (picked.current.includes(said)) { setMsg({ seq: ++seq.current, text: own ? `${SEEN}. ${own}` : SEEN, warn: true }); return; }
    picked.current.push(said);
    firstTry.current = false;
    wrongAt(tries); setTries((n) => n + 1);
    setMsg({ seq: ++seq.current, text: own || 'המשוואה הזאת לא מתאימה לנתונים' });
  }
  function show() { if (phase !== 'pick' || showBlocked()) return; firstTry.current = false; setSaid(pick.right); setMsg(null); setPhase('solve'); }
  function solved(r) {
    if (status !== 'open') return;
    if (accept ? !accept(r) : !eqSolved(r, answer)) {
      if (!accept) return;
      firstTry.current = false;
      setMsg({ seq: ++seq.current, text: refusedText }); setRound((n) => n + 1);
      return;
    }
    setMsg(null);
    const st = firstTry.current ? 'done' : 'shown';
    setText(typeof solvedText === 'function' ? solvedText(r) : solvedText || (accept ? `[[${r.text}]]` : `[[${letter} = ${answer}]]`));
    setStatus(st); onEnd(st);
  }
  function giveUp() { if (status !== 'open') return; setMsg(null); setText(shownText); setStatus('shown'); onEnd('shown'); }
  const step = (...a) => { setMoves((n) => n + 1); if (box.onStep) box.onStep(...a); };
  return (
    <Shell label={label} ask={ask} status={status} wrap={wrap} cls="gk-eqstep">
      {pick && (
        <div className="gk-eqpick" role="group" aria-label="בחרו משוואה">
          {pick.opts.map((o) => (
            <button
              key={o} type="button" dir="ltr" aria-pressed={said === o} disabled={phase !== 'pick'}
              className={`gk-eq${said === o ? ' is-on' : ''}${phase !== 'pick' && o === pick.right ? ' is-ok' : ''}${phase === 'pick' && msg && said === o ? ' is-bad' : ''}`}
              onClick={() => { setSaid(o); setMsg(null); }}
            >{o}</button>
          ))}
        </div>
      )}
      {phase === 'pick' && <Go tries={tries} open onCheck={verify} onShow={show} kpOk={false} />}
      {phase === 'pick' && (msg && msg.warn ? <Note msg={msg} /> : <Fb msg={msg} />)}
      {phase === 'solve' && status === 'open' && (
        <div className="gk-eqbox"><EqBox key={`${equation}:${round}`} equation={equation} bare tone="topic" showDone={false} chips={[letter]} {...box} onStep={step} onSolved={solved} /></div>
      )}
      {phase === 'solve' && status === 'open' && <Fb msg={msg} />}
      {phase === 'solve' && status === 'open' && shownText && moves >= SHOW_AFTER && (
        <div className="gk-go has-show"><button type="button" className="btn gk-show" onClick={giveUp}>{STEP_TEXT.show}</button></div>
      )}
      {status !== 'open' && <p className="gk-solved" dir="rtl"><span className="gk-tick" aria-hidden="true">✓</span>{Array.isArray(text) ? <span className="gk-solved-t">{text.map((ln) => <span key={ln}><Glued text={ln} /></span>)}</span> : <Glued text={text} />}</p>}
    </Shell>
  );
}

/* ── FillStep ────────────────────────────────────────────────────────────── */
export const FILL_HINT = 'אפשר ללחוץ על סימן שאלה אחר בציור ולהתחיל ממנו';
export function FillStep({ label, fig, h = 'snug', figLabel, parts, hint = FILL_HINT, onEnd }) {
  const [vals, setVals] = useState({});             // id → 'done' | 'shown'
  const [now1, setNow] = useState(parts[0].id);
  const [box, setBox] = useState('');
  const [bad, setBad] = useState(false);
  const [tries, setTries] = useState({});
  const [msg, setMsg] = useState(null);
  const seq = useRef(0);
  const seen = useRef({});                         // id → the wrong values already checked
  const inp = useRef(null);
  const { wrap, same, wrongAt, showBlocked } = useCheck(`${now1}:${box}`);
  const p = parts.find((x) => x.id === now1);
  const open = parts.some((x) => !vals[x.id]);
  const status = open ? 'open' : parts.every((x) => vals[x.id] === 'done') ? 'done' : 'shown';
  const n = tries[now1] || 0;
  const focus = () => { if (fine()) setTimeout(() => { if (inp.current) inp.current.focus({ preventScroll: true }); }, 0); };
  function go(id) { if (!open || vals[id] || id === now1) return; setNow(id); setBox(''); setBad(false); setMsg(null); focus(); }
  function put(how) {
    const v2 = { ...vals, [now1]: how }, i = parts.indexOf(p);
    const next = [...parts.slice(i + 1), ...parts.slice(0, i)].find((x) => !v2[x.id]);
    setVals(v2); setBox(''); setBad(false); setMsg(null);
    if (next) { setNow(next.id); focus(); } else onEnd(parts.every((x) => v2[x.id] === 'done') ? 'done' : 'shown');
  }
  function verify() {
    if (!open || same()) return;
    const v = readValue(box);
    if (!v) { setMsg(box.trim() ? { seq: ++seq.current, text: 'כתבו מספר', warn: true } : null); return; }
    if (eqSolved({ kind: 'value', exact: v }, p.answer)) { put('done'); return; }
    const num = v.n / v.d, old = (seen.current[now1] = seen.current[now1] || []);
    const text = p.msg(num, parts.filter((x) => vals[x.id]).map((x) => x.id)) || 'בדקו שוב את החישוב';
    setBad(true);
    if (old.includes(num)) { setMsg({ seq: ++seq.current, text: `${SEEN}. ${text}`, warn: true }); return; }
    old.push(num);
    wrongAt(n); setTries((t) => ({ ...t, [now1]: n + 1 }));
    setMsg({ seq: ++seq.current, text });
    if (fine() && inp.current) inp.current.select();
  }
  function show() { if (!open || showBlocked()) return; put('shown'); }
  const veil = {}, states = {};
  for (const x of parts) veil[x.id] = vals[x.id] === 'shown' ? 'shown' : vals[x.id] ? 'found' : x.id === now1 ? 'ask' : 'wait';
  if (open && bad) states[now1] = 'bad';
  // a tap on a "?" of the figure: the nearest one that is still open
  const tap = (e, L) => {
    const q = svgPoint(e.currentTarget, e.clientX, e.clientY);
    if (!q) return;
    const near = L.texts.filter((t) => veil[t.for] === 'wait').map((t) => [t.for, Math.hypot(t.x - q[0], t.y - q[1])]).sort((a, b) => a[1] - b[1])[0];
    if (near && near[1] <= 30) go(near[0]);
  };
  return (
    <>
      <div className="gk-figstep-stage">
        <GeoFig fig={fig} h={h} veil={veil} states={states} label={figLabel}>
          {(L) => open && <rect className="gk-fill-catch" x="0" y="0" width={L.W} height={L.H} onClick={(e) => tap(e, L)} />}
        </GeoFig>
      </div>
      <Shell label={label} status={status} wrap={wrap} cls="gk-fillstep">
        {open && (
          <>
            <div className="gk-fill-ask" data-kp-scope="">
              <span className="gk-fill-name"><Glued text={`[[${p.name} =]]`} /></span>
              <input
                key={now1} ref={inp} type="text" dir="ltr" inputMode="decimal" autoComplete="off" className={`gk-in${bad ? ' bad' : ''}`} value={box} maxLength={6}
                aria-label={p.name.replace('∢', 'זווית ')} data-kp-mode="num"
                onChange={(e) => { setBox(e.target.value); setBad(false); if (msg && msg.warn) setMsg(null); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } }}
              />
              {p.unit && <span className="gk-unit">{p.unit}</span>}
              <button type="button" className="btn bp gk-check" data-kp-ok="" onClick={verify}>{STEP_TEXT.check}</button>
            </div>
            {/* a fixed place for the message (a quiet hint until there is one): nothing under it moves */}
            <div className="gk-fill-slot">{msg ? (msg.warn ? <Note msg={msg} /> : <Fb msg={msg} />) : <p className="gk-fill-hint"><Glued text={hint} /></p>}</div>
          </>
        )}
        <div className="gk-fill-list" role="group" aria-label={label}>
          {parts.map((x) => (
            <button
              key={x.id} type="button" disabled={!!vals[x.id]} aria-pressed={open && x.id === now1} onClick={() => go(x.id)}
              className={fillItemClass(vals[x.id], x.id === now1)}
            ><Glued text={`[[${x.name} =]]`} />{vals[x.id] ? <b>{x.answer}{x.unit}</b> : <i>?</i>}</button>
          ))}
        </div>
        {open && n >= 3 && <button type="button" className="btn gk-show" onClick={show}>{STEP_TEXT.show}</button>}
      </Shell>
    </>
  );
}

/* ── FigStep ─────────────────────────────────────────────────────────────── */
export function FigStep({ label, ask, init = null, stage, render, check, answer, solved, sameNote, keyOf = JSON.stringify, clearNote, onValue, once, slot, cls = '', onEnd }) {
  const [value, setValue] = useState(init);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(null);
  const [status, setStatus] = useState('open');
  const [bad, setBad] = useState(false);
  const [tested, setTested] = useState(null);
  const wrongs = useRef([]);                      // sameNote: [{ key, value }] already marked wrong, the last one last
  const seq = useRef(0);
  const again = useRef(null);
  const { wrap, same, wrongAt, showBlocked } = useCheck(JSON.stringify(value), again);
  const open = status === 'open';
  const set = (v) => { if (!open) return; setValue(v); setBad(false); if (clearNote && msg && (msg.warn || clearNote === 'all')) setMsg(null); };   // clearNote: a yellow note speaks only of the drawing it was given for
  const isOld = () => wrongs.current.find((w) => w.key === keyOf(value));
  again.current = { is: () => !!once && open && !!isOld(), run: () => verify() };
  const noteOf = (v) => (sameNote ? sameNote(v) : `${SEEN}. ${check(v).msg || ''}`);
  const end = (how, v) => { if (onValue) onValue(v, how === 'shown'); onEnd(how); };
  function verify() {
    if (!open || same()) return;
    const key = keyOf(value), old = (sameNote || once) && wrongs.current.find((w) => w.key === key);
    if (old) {                                      // as it was marked then (the same thing in another order: the ✕ and the words agree)
      const here = wrongs.current[wrongs.current.length - 1] === old && msg && !msg.warn;
      setBad(true); setTested(old.value);
      if (!here) setMsg({ seq: ++seq.current, text: noteOf(old.value), warn: true });
      return;
    }
    const r = check(value);
    if (r.value) setValue(r.value);
    if (r.empty) {
      if (r.part) { wrongAt(tries, r.value && JSON.stringify(r.value)); setTries((n) => n + 1); setBad(false); }
      setMsg(r.note ? { seq: ++seq.current, text: r.note, warn: true } : null); return;
    }
    if (r.ok) { setMsg(null); setBad(false); setTested(null); setStatus('done'); end('done', value); return; }
    wrongAt(tries, r.value && JSON.stringify(r.value)); setTries((n) => n + 1); setBad(true); setTested(value); wrongs.current.push({ key, value });
    setMsg({ seq: ++seq.current, text: r.msg || 'לא נכון, נסו שוב' });
  }
  function show() { if (!open || showBlocked()) return; setMsg(null); setValue(answer); setBad(false); setTested(null); setStatus('shown'); end('shown', answer); }
  const state = { value, set, locked: !open, shown: status === 'shown', bad, ok: status === 'done', tested, check: verify };
  return (
    <>
    {stage && <div className="gk-figstep-stage">{stage(state)}</div>}
    <Shell label={label} ask={ask} status={status} wrap={wrap} cls={`gk-figstep${cls ? ` ${cls}` : ''}`}>
      {render && render(state)}
      {slot && open && <div className="gk-figstep-slot">{msg ? (msg.warn ? <Note msg={msg} /> : <Fb msg={msg} />) : <p className="gk-fill-hint"><Glued text={typeof slot === 'function' ? slot(state) : slot} /></p>}</div>}
      <Go tries={tries} open={open} onCheck={verify} onShow={show} kpOk={false} />
      {!slot && open && msg && (msg.warn ? <div key={msg.seq} className="feedback-warn gk-warn"><Glued text={msg.text} /></div> : <Fb msg={msg} />)}
      {!open && solved && <p className="gk-solved" dir="rtl">{status === 'done' && <span className="gk-tick" aria-hidden="true">✓</span>}<span><Glued text={solved} /></span></p>}
    </Shell>
    </>
  );
}
