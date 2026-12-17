'use client';
/* "ה-x שמקלקל" (qtypes pr-3-5-d): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ה. חזקה אפס"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-5-d).
   The expression (x − 3)^0, a slider for x (−8…8) and a live line: "(2 − 3)^0 = (−1)^0 = 1", or at the zero of
   the base "(3 − 3)^0 = 0^0" with a red "לא מוגדר" pill. Step 1 "מצאו את המקום…": "בדיקה" at the slider's x →
   done (the slider then stays there), or a NEW fb err per try. Step 2 "למה דווקא שם?": three reasons, one tap:
   right → done + banner in the same render; wrong → fb err + the right one outlined (pxz-reveal, never the
   runtime's "correct") + an end card. Double taps: kit window capture guard (same x twice within 400ms = one
   try; next/other 400ms); held Enter = one check. Logic: ./zero-break.js. Styles: qt-pr-3-5-d.css (pxz-) + kit. */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-5-d.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, Slider, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import { XMIN, XMAX, TEXT, expr, live, makeDeck, check1, check2, ask1, lesson } from './zero-break';

let ideaShown = false;

export default function ZeroBreak() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [x, setX] = useState(() => it.start);
  const [s1, setS1] = useState({ st: 'open', msg: null });
  const [pick, setPick] = useState(null); // the reason tapped
  const [msg2, setMsg2] = useState(null);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const last = useRef(null);
  const endAt = useRef(-1e9);
  const pos = useRef(x);
  const wrap = useRef(null);
  const top = useRef(null);
  const exp = useRef(null);
  const card2 = useRef(null);
  const msgRef = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  pos.current = x;

  useEffect(() => { ideaShown = true; }, []);
  const rules = useRef([
    ['.pxz-check', () => { const g = last.current; return !!g && now() - g.at < AGAIN_MS && g.x === pos.current; }],
    ['.pxz-opt', () => now() - endAt.current < AGAIN_MS],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  const k1 = (s1.msg && s1.msg.seq) || 0;
  const k2 = (msg2 && msg2.seq) || 0;
  useEffect(() => {
    if (!k1 && !k2) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, exp.current), 160);
    return () => clearTimeout(t);
  }, [k1, k2]);
  useEffect(() => {
    if (s1.st !== 'done') return undefined;
    const t = setTimeout(() => bringUp(card2.current, exp.current), 200);
    return () => clearTimeout(t);
  }, [s1.st]);
  useEffect(() => {
    if (pick === null) return undefined;
    const t = setTimeout(() => { showEnd(card2.current, end.current, exp.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [pick]);

  function verify() {
    if (s1.st !== 'open') return;
    const g = last.current;
    if (g && now() - g.at < AGAIN_MS && g.x === x) return;
    last.current = { at: now(), x };
    const r = check1(it, x);
    seq.current += 1;
    if (r.ok) { endAt.current = now(); setS1({ st: 'done', msg: null, ok: r.msg }); return; }
    setS1({ st: 'open', msg: { text: r.msg, seq: seq.current } });
  }
  function answer(key) {
    if (s1.st !== 'done' || pick !== null || now() - endAt.current < AGAIN_MS) return;
    const r = check2(it, key);
    seq.current += 1;
    endAt.current = now();
    setPick(key);
    if (r.ok) { setMsg2(null); setCount((c) => c + 1); } else setMsg2({ text: r.msg, seq: seq.current });
  }
  function fresh() {
    endAt.current = now();
    const c = deck.current();
    setIt(c); setX(c.start);
    setRound((v) => v + 1);
    setS1({ st: 'open', msg: null }); setPick(null); setMsg2(null);
    last.current = null;
    setTimeout(() => toPanel(top.current), 80);
  }

  const L = live(it.form, it.z, x);
  const answered = pick !== null;
  const right = pick === 'base';

  return (
    <div className="pk pxz" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag"><span className="pk-glue">ה-{'⁠'}<M s="x" /></span> {TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro"><Glued text={TEXT.intro} /></p>
        <div key={round}>
          <div className={`pxz-stage${L.undef ? ' is-undef' : ''}`} ref={exp}>
            <p className="pxz-expr" dir="ltr"><M s={nb(expr(it.form, it.z))} /></p>
            <p className="pk-read pxz-read" dir="ltr" aria-live="polite">
              <M s={nb(L.s)} />
              {L.undef ? <span className="pxz-undef" dir="rtl">{TEXT.undef}</span> : null}
            </p>
            <div className="pk-sls pxz-sls">
              <Slider name="x" label={TEXT.slider} value={x} min={XMIN} max={XMAX} disabled={s1.st !== 'open'} onChange={(v) => { if (s1.st === 'open') setX(v); }} />
            </div>
          </div>

          <div className={`step-card pk-step-card pxz-s1${s1.st === 'done' ? ' done' : ''}`}>
            <div className="step-label">{TEXT.label1}</div>
            <p className="pxz-ask"><Glued text={ask1(it)} /></p>
            {s1.st === 'open' ? (
              <>
                <div className="pk-go"><button type="button" className="btn bp pk-check pxz-check" onClick={verify}>{TEXT.check}</button></div>
                {s1.msg && <div key={s1.msg.seq} ref={msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={s1.msg.text} /></div>}
              </>
            ) : <p className="pk-sub pxz-solved"><Glued text={s1.ok} /></p>}
          </div>

          {s1.st === 'done' && (
            <div ref={card2} className={`step-card pk-step-card pxz-s2${right ? ' done' : ''}`}>
              <div className="step-label">{TEXT.label2}</div>
              <p className="pxz-ask">{TEXT.ask2}</p>
              <div className="pxz-opts" role="group" aria-label={TEXT.label2}>
                {it.opts.map((o) => {
                  const cls = !answered ? '' : o.key === pick ? (right ? ' is-right' : ' is-wrong') : o.key === 'base' ? ' pxz-reveal' : ' is-off';
                  return (
                    <button key={o.key} type="button" className={`btn pxz-opt${cls}`} disabled={answered} aria-pressed={pick === o.key} onClick={() => answer(o.key)}>
                      <Glued text={o.text} />
                    </button>
                  );
                })}
              </div>
              {msg2 && <div key={msg2.seq} ref={msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={msg2.text} /></div>}
            </div>
          )}
        </div>
      </div>

      {answered && right && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win} ${lesson(it)}`} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {answered && !right && (
        <div className="card pk-end" ref={end}>
          <p className="pk-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!answered && (
        <div className="center pk-skip">
          <button type="button" className="btn pk-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
