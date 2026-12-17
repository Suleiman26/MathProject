'use client';
/* "המכפיל נכנס פנימה" (qtypes es-3-2-f): a chip of tab "תרגול נוסף" in chapter "3. חוק הפילוג"
   (mounted by ./ChapterHost.jsx; link ?ch=3. חוק הפילוג&sub=תרגול נוסף&type=multiplier).
   A negative multiplier before brackets, e.g. −3(x − 4). The stage shows the expression with an arc from the
   multiplier to the term being multiplied, and the result line below it filling in place. One step-card per
   term ("שלב 1: האיבר הראשון" / "שלב 2: האיבר השני", so mp-runtime names the stats row): four tiles, the
   student taps the product. A wrong tile: its own message (one slot for the whole exercise: a new pick replaces
   it, a right pick removes it), the tile locks. A second wrong tile on the same term: the step is shown in ink
   (dst-shown, not done) and the next term opens. The banner needs every term right on the FIRST pick; else the
   exercise ends with the solution and a quiet line (FIN).
   Double taps: mp-runtime listens to clicks on the document in the capture phase (sound + stats), so a press
   that lands within 400ms of a pick on a tile or on a "next exercise" button is swallowed on the window.
   It looks and talks like the chapter's own practice (src/topics/new/Engine.jsx: nw-card, nw-tag, fb err,
   step-card done, nw-banner). Logic: ./negMul.js. Styles: src/styles/qt-es-3-2-f.css (classes dst-*). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { negDeck, pick, TAG, LABELS, WIN, FIN } from './negMul';
import '@/styles/qt-es-3-2-f.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const AGAIN_MS = 400;   // a press this soon after a pick = the same tap twice (it lands on what moved under it)

// a long solution line on a narrow phone may break only before an "=" (as RectTab.jsx)
const NB = ' ';
const tidy = (s) => String(s).replace(/\[\[(.*?)\]\]/g, (m, x) => `[[${x.split(' = ').map((p) => p.replace(/ /g, NB)).join(` =${NB}`)}]]`);

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={tidy(s)} /></span></li>)}</ol>
    </div>
  );
}

const NONE = [null, null];
const NOMISS = [[], []];

export default function NegMulTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = negDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [res, setRes] = useState(NONE);          // per term: null | 'done' | 'shown'
  const [miss, setMiss] = useState(NOMISS);      // per term: ids of the wrong tiles picked
  const [msg, setMsg] = useState(null);          // { text, n, step }: the message of the last pick
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const [arc, setArc] = useState(null);
  const seq = useRef(0);
  const lastPick = useRef(0);
  const cardRef = useRef(null);
  const stageRef = useRef(null);
  const kRef = useRef(null);
  const tRefs = useRef([]);
  const stepRefs = useRef([]);
  const trays = useRef([]);
  const live = useRef({});
  const step = res[0] ? (res[1] ? 2 : 1) : 0;    // the open term (2 = over)
  const over = step === 2;
  const clean = !miss[0].length && !miss[1].length;
  const won = over && clean;
  live.current = { step };

  // the same tap twice: after every pick something lands under the finger (the tray moves, the next tray, or
  // "תרגיל חדש"); swallow it before mp-runtime (document, capture) plays a sound or counts it
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.dst-tile, .dst-next');
      if (t && performance.now() - lastPick.current < AGAIN_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // the arc: from the top of the multiplier to the top of the current term, measured from the spans
  useLayoutEffect(() => {
    if (over) { setArc(null); return undefined; }
    const measure = () => {
      try {
        const st = stageRef.current, k = kRef.current, t = tRefs.current[live.current.step];
        if (!st || !k || !t) return;
        const s = st.getBoundingClientRect(), a = k.getBoundingClientRect(), b = t.getBoundingClientRect();
        const x1 = a.left + a.width / 2 - s.left, y1 = a.top - s.top - 2;
        const x2 = b.left + b.width / 2 - s.left, y2 = b.top - s.top - 3;
        const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - 34;
        const dx = x2 - cx, dy = y2 - cy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        const h = (sx) => `${(x2 - 7 * ux + sx * 4.5 * -uy).toFixed(1)} ${(y2 - 7 * uy + sx * 4.5 * ux).toFixed(1)}`;
        setArc({ d: `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`, head: `M${h(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${h(-1)}` });
      } catch (e) {}
    };
    measure();
    let ro = null, alive = true;
    try { ro = new ResizeObserver(measure); ro.observe(stageRef.current); } catch (e) {}
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (alive) measure(); }); } catch (e) {}
    return () => { alive = false; if (ro) ro.disconnect(); };
  }, [ex.n, step, over]);

  // on a computer the focus waits on the first live tile of the open tray (a new exercise, the next term)
  useEffect(() => {
    if (over || !fine() || (!round && step === 0)) return undefined;
    const t = setTimeout(() => focusTile(), 60);
    return () => clearTimeout(t);
  }, [round, step]); // eslint-disable-line react-hooks/exhaustive-deps
  function focusTile() {
    try { const tr = trays.current[live.current.step]; const b = tr && tr.querySelector('.dst-tile:not(:disabled)'); if (b) b.focus({ preventScroll: true }); } catch (e) {}
  }

  function tap(i, tile) {
    if (over || i !== step || res[i] || miss[i].includes(tile.id)) return;
    const now = performance.now();
    if (now - lastPick.current < AGAIN_MS) return;
    lastPick.current = now;
    const r = pick(ex, i, tile);
    if (r.kind === 'ok') {
      setMsg(null);
      setRes((o) => o.map((v, j) => (j === i ? 'done' : v)));
      if (i === 1) { if (clean) setCount((n) => n + 1); clearBar(); }
      else lift();
      return;
    }
    const second = miss[i].length >= 1;
    setMiss((o) => o.map((v, j) => (j === i ? [...v, tile.id] : v)));
    setMsg({ text: r.msg, n: ++seq.current, step: i });
    if (second) {
      setRes((o) => o.map((v, j) => (j === i ? 'shown' : v)));
      if (i === 1) { clearBar(); return; }
    } else if (fine()) setTimeout(focusTile, 0);
    lift();
  }

  // the stage, the open tray and the message on screen together: the lowest of them ends 8px above the screen
  // bottom, but the stage's top never goes under the top bar. Instant on touch.
  function lift() {
    setTimeout(() => {
      try {
        const st = stageRef.current; if (!st) return;
        const s = live.current.step;
        const ends = [cardRef.current && cardRef.current.querySelector('.dst-msg'), trays.current[s]].filter((e) => e && e.isConnected);
        if (!ends.length) return;
        const bottom = Math.max(...ends.map((e) => e.getBoundingClientRect().bottom));
        const need = bottom - (window.innerHeight - 8);
        if (need <= 0) return;
        const tb = document.querySelector('.mp-topbar'); const tr = tb && tb.getBoundingClientRect();
        const limit = (tr && tr.height && tr.bottom > 0 ? tr.bottom : 0) + 8;
        const by = Math.min(need, st.getBoundingClientRect().top - limit);
        if (by >= 1) window.scrollBy({ top: by, behavior: fine() && !still() ? 'smooth' : 'instant' });
      } catch (e) {}
    }, 60);
  }
  // the exercise is over: the top bar may slide back in; the stage must not end up under it
  function clearBar() {
    setTimeout(() => {
      try {
        const st = stageRef.current; if (!st) return;
        const tb = document.querySelector('.mp-topbar');
        const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
        const t = st.getBoundingClientRect().top;
        if (t < limit) window.scrollBy(0, t - limit);
      } catch (e) {}
    }, 80);
  }
  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    lastPick.current = performance.now();
    setEx(deck.current()); setRes(NONE); setMiss(NOMISS); setMsg(null); setArc(null);
    setRound((n) => n + 1);
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const termCls = (i) => `dst-t${!over && i === step ? ' is-now' : ''}${res[i] === 'done' ? ' is-done' : ''}${res[i] === 'shown' ? ' is-shown' : ''}`;
  const slot = (i) => (res[i]
    ? <span key={i} className={`dst-fill${res[i] === 'done' ? ' is-done' : ''}`}><M s={ex.slots[i]} /></span>
    : <span key={i} className={`dst-slot${i === step ? ' is-now' : ''}`} aria-hidden="true" />);

  const card = (i) => {
    const open = !res[i];
    const cls = `step-card dst-step${res[i] === 'done' ? ' done' : ''}${res[i] === 'shown' ? ' dst-shown' : ''}`;
    return (
      <div className={cls} key={`${ex.n}-${i}`} ref={(el) => { stepRefs.current[i] = el; }}>
        <span className="step-label dst-lbl">{LABELS[i]}</span>
        {open ? (
          <>
            <p className="dst-q"><Rich text={ex.prompt[i]} /></p>
            <div className="dst-tray" role="group" aria-label="המכפלות" key={`${ex.n}-${i}`} ref={(el) => { trays.current[i] = el; }}>
              {ex.tiles[i].map((tile) => {
                const bad = miss[i].includes(tile.id);
                return (
                  <button
                    type="button" key={`${ex.n}-${i}-${tile.id}`} disabled={bad}
                    className={`dst-tile${bad ? ' is-miss' : ''}`}
                    onClick={() => tap(i, tile)}
                    onKeyDown={(e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }}
                  ><M s={tile.v} /></button>
                );
              })}
            </div>
          </>
        ) : (
          <p className="dst-line"><Rich text={tidy(ex.lines[i])} /></p>
        )}
        {msg && msg.step === i && <div key={msg.n} className="fb err dst-msg"><Rich text={msg.text} /></div>}
      </div>
    );
  };

  return (
    <>
      <div className="card nw-card dst-card" ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ex.ask} /></p>

        <div className="dst-stage" dir="ltr" role="group" aria-label={ex.aria} key={ex.n} ref={stageRef}>
          {arc && (
            <svg className="dst-arc" aria-hidden="true">
              <path key={`${ex.n}-${step}`} className="dst-arc-l" d={arc.d} pathLength="1" />
              <path key={`h${ex.n}-${step}`} className="dst-arc-h" d={arc.head} />
            </svg>
          )}
          <div className="dst-expr" aria-hidden="true">
            <span className="dst-k" ref={kRef}><M s={String(ex.k)} /></span>
            <span className="dst-p">(</span>
            <span className={termCls(0)} ref={(el) => { tRefs.current[0] = el; }}><M s={ex.show[0]} /></span>
            <span className={termCls(1)} ref={(el) => { tRefs.current[1] = el; }}><M s={ex.show[1]} /></span>
            <span className="dst-p">)</span>
          </div>
          <div className={`dst-res${won ? ' is-won' : ''}`} aria-hidden="true">
            <span className="dst-eq"><M s="=" /></span>
            {slot(0)}{slot(1)}
          </div>
        </div>

        {card(0)}
        {res[0] && card(1)}

        {over && !won && (
          <>
            <Steps steps={ex.steps} />
            <p className="dst-fin">{FIN}</p>
          </>
        )}
      </div>

      {won && (
        <div className="banner nw-banner">
          {WIN}
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp dst-next" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {over && !won && <div className="center nw-go"><button type="button" className="btn bp nw-new dst-next" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other dst-next" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
