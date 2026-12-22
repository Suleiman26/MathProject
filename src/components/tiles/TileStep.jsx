'use client';
/* Shared step "fill the template from a tray of tiles, find several ways" (qtypes TL1: pr-3-1-d, pr-4-3-f, st-2-4-f,
   pr-3-7-f), a StepRun step { kind: 'own', Comp: TileStep, props: { it, rules, text, lead?, aside?, foot? } }.
   Template + tray = the live tool src/topics/powers-roots/TileTemplate.jsx (tap tile → tap slot, drag, keyboard).
   Above it a row of `need` way-cards and "מצאתם 1 מתוך 3". Nothing moves before "בדיקה" (off until every place is
   full). A check = one stats row (the .step-label names it):
     a new way → a NEW fb ok, the template empties; the last one needed → the step-card turns "done" (StepRun's banner
       comes in the same render: one win) and the other ways of this tray are listed;
     wrong → a NEW fb err with the real result of the student's own filling; the tiles turn red until one moves.
       "בדיקה" stays off until then (mp-runtime counts a repeated press over a visible fb err as one more wrong
       answer); the same wrong filling built again = the same try (its message as a yellow note).
   A way found before, or the right value without the asked condition → a yellow note, NOT counted.
   3 wrong → "הצגת הדרכים" (onEnd('shown'), nothing sent).
   aside(ts, it) → an optional picture under the wrong message, outside the counted element (mp-runtime skips an added
   node with more than 40 elements, so a banner with many roots would lose its win too: long maths goes to foot).
   foot → lines [text with [[maths]]] under the ways once the step is over. Double taps: 400ms window capture guard on "בדיקה" and "הצגת הדרכים".
   Logic + the shape of it / rules: ./tile-step-core.js. Styles: src/styles/qt-tile-step.css (tls-*). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-tile-step.css';
import { RUN_TEXT } from '@/topics/statistics/more-run';
import { AGAIN_MS, Glued, bringUp, now } from '@/topics/statistics/more-ui';
import { M } from '@/topics/new/rich';
import TileTemplate from '@/topics/powers-roots/TileTemplate';
import { emptyAt } from '@/topics/powers-roots/tile-template-core.js';
import { full, judge, pick, slotIds, waysOf } from './tile-step-core.js';

/** text: { label, ask, wayN(n), show, more, tray } */
export default function TileStep({ it, rules, text, lead = null, aside = null, foot = null, onEnd }) {
  const [at, setAt] = useState(() => emptyAt(it.tiles));
  const [found, setFound] = useState([]);       // [{ key, ids }] in the order found, as the student placed them
  const [bad, setBad] = useState(false);
  const [msg, setMsg] = useState(null);         // { kind: 'ok' | 'err' | 'warn', text, seq, ts }
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState('open'); // open | done | shown
  const seq = useRef(0);
  const badSeen = useRef(new Set());            // every wrong filling of this exercise
  const checkAt = useRef(-1e9);
  const showAt = useRef(-1e9);
  const wrap = useRef(null);
  const msgRef = useRef(null);
  const ids = slotIds(at, it.slots);
  const ready = full(ids);
  const open = status === 'open';

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.tls-check, .tls-show');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      if (now() - (t.classList.contains('tls-check') ? checkAt : showAt).current < AGAIN_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  useEffect(() => {
    if (!msg) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, wrap.current), 160);
    return () => clearTimeout(t);
  }, [msg]);

  const say = (kind, tx, ts) => { seq.current += 1; setMsg({ kind, text: tx, seq: seq.current, ts }); };
  function change(nx) {
    setAt(nx);
    setBad(false);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function verify() {
    if (!open || !ready || now() - checkAt.current < AGAIN_MS) return;
    checkAt.current = now();
    const r = judge(it, rules, ids, found.map((w) => w.key));
    if (r.kind === 'dup' || r.kind === 'near') { say('warn', r.msg); return; }
    if (r.kind === 'new') {
      const nf = [...found, { key: r.key, ids }];
      setFound(nf);
      if (nf.length === it.need) { setMsg(null); setStatus('done'); onEnd('done'); return; } // the last way stays, green
      setAt(emptyAt(it.tiles));
      say('ok', r.msg);
      return;
    }
    setBad(true);
    if (badSeen.current.has(r.key)) { say('warn', r.msg); return; } // the same wrong filling: not a new try, not counted
    badSeen.current.add(r.key);
    if (tries + 1 === 3) showAt.current = now();
    setTries((x) => x + 1);
    say('err', r.msg, pick(it, ids));
  }
  function show() {
    if (!open || tries < 3 || now() - showAt.current < AGAIN_MS) return;
    setMsg(null); setBad(false); setStatus('shown');
    onEnd('shown');
  }

  /* the needed places first; at the end the places left are filled grey and the other ways are listed under them */
  const left = open ? [] : waysOf(it, rules).filter((w) => !found.some((f) => f.key === w.key));
  const line = [...found, ...left];
  const rest = line.slice(it.need);
  const draw = (w) => <M s={rules.way(pick(it, w.ids), it)} />;

  return (
    <div className={`step-card tls${status === 'done' ? ' done' : ''}${status === 'shown' ? ' stn-was-shown' : ''}`} ref={wrap}>
      <div className="step-label">{text.label}</div>
      <p className="srn-ask"><Glued text={text.ask} /></p>
      <div className="tls-head">
        <ol className={`tls-ways is-${it.need}`}>
          {Array.from({ length: it.need }, (_, k) => {
            const w = line[k];
            const mine = k < found.length;
            return (
              <li key={k} className={`tls-way${w ? (mine ? ' is-found' : ' is-shown') : ''}${mine && open && k === found.length - 1 ? ' is-new' : ''}`}>
                {w ? draw(w) : <span className="tls-wayn">{text.wayN(k + 1)}</span>}
              </li>
            );
          })}
        </ol>
        {open && <p className="tls-count">{`מצאתם ${found.length} מתוך ${it.need}`}</p>}
        {rest.length > 0 && (
          <div className="tls-rest">
            <span className="tls-restcap">{text.more}</span>
            <ul>{rest.map((w) => <li key={w.key}>{draw(w)}</li>)}</ul>
          </div>
        )}
        {!open && foot && <div className="tls-foot">{foot.map((t) => <p key={t}><Glued text={t} /></p>)}</div>}
      </div>
      {status !== 'shown' && (
        <TileTemplate
          tokens={it.tokens} tiles={it.tiles} at={at} onChange={change} lead={lead}
          open={open} state={status === 'done' ? 'ok' : bad ? 'bad' : ''} label={text.label} trayLabel={text.tray}
        />
      )}
      {open && (
        <div className="tls-go">
          <button type="button" className="btn bp tls-check" onClick={verify} disabled={!ready || bad}>{RUN_TEXT.check}</button>
          {tries >= 3 && <button type="button" className="btn tls-show" onClick={show}>{text.show}</button>}
        </div>
      )}
      {/* always there while open, so the runtime sees each new message by itself (never one big added node) */}
      {open && (
        <div ref={msgRef}>
          {msg && <div key={`m${msg.seq}`} className={msg.kind === 'warn' ? 'feedback-warn tls-fb' : `fb ${msg.kind} tls-fb`} aria-live="polite"><Glued text={msg.text} /></div>}
          {msg && msg.kind === 'err' && aside && <div key={`a${msg.seq}`} className="tls-aside">{aside(msg.ts, it)}</div>}
        </div>
      )}
    </div>
  );
}
