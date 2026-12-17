'use client';
/* "ככל ש-x גדל" (qtypes pr-3-6-e): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ו. חזקה שלילית"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-6-e).
   A column 0…1 shows x^{-k} live as the slider moves x over 1…10; the readout is the fraction only.
   Step 1 "מה יקרה לערך?" (slider held at 1 or at 10): four answers, one tap → done, or fb err + the right one
   outlined (pxg-reveal); either way the slider then unlocks. Step 2 "הביאו את הערך למטרה": a dashed target line
   with its decimal; "בדיקה" at x → done + banner in the same render, or a NEW fb err; 3 wrong → "הצגת התשובה"
   (end card, not counted). Double taps: kit window capture guard; held Enter = one check.
   Logic: ./grow-shrink.js. Styles: src/styles/qt-pr-3-6-e.css (pxg-) + the kit (pk-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-pr-3-6-e.css';
import { M } from '../new/rich';
import { AGAIN_MS, Glued, Slider, bringUp, countLine, fine, focusQuiet, nb, now, showEnd, toPanel, useClickGuard } from './pow-kit';
import { XMIN, XMAX, TEXT, OPTS, dec, val, makeDeck, check1, check2, ask1, ask2, right1, lesson } from './grow-shrink';

let ideaShown = false;
const readout = (x, k) => (x === 1 ? `1^{-${k}} = 1` : `${x}^{-${k}} = {1|${BigInt(x) ** BigInt(k)}}`);

export default function GrowShrink() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck(Math.random, { idea: !ideaShown });
  const [it, setIt] = useState(() => deck.current());
  const [round, setRound] = useState(0);
  const [x, setX] = useState(() => it.start);
  const [pick, setPick] = useState(null);
  const [msg1, setMsg1] = useState(null);
  const [s2, setS2] = useState({ st: 'open', tries: 0, msg: null });
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const last = useRef(null);
  const showAt = useRef(-1e9);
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
    ['.pxg-check', () => { const g = last.current; return !!g && now() - g.at < AGAIN_MS && g.x === pos.current; }],
    ['.pxg-opt', () => now() - endAt.current < AGAIN_MS],
    ['.pk-show', () => now() - showAt.current < AGAIN_MS],
    ['.pk-next, .pk-other', () => now() - endAt.current < AGAIN_MS],
  ]);
  useClickGuard(wrap, rules);

  const k1 = (msg1 && msg1.seq) || 0;
  const k2 = (s2.msg && s2.msg.seq) || 0;
  useEffect(() => {
    if (!k1 && !k2) return undefined;
    const t = setTimeout(() => bringUp(msgRef.current, exp.current), 160);
    return () => clearTimeout(t);
  }, [k1, k2]);
  useEffect(() => {
    if (pick === null) return undefined;
    const t = setTimeout(() => bringUp(card2.current, exp.current), 200);
    return () => clearTimeout(t);
  }, [pick]);
  useEffect(() => {
    if (s2.st === 'open') return undefined;
    const t = setTimeout(() => { showEnd(card2.current, end.current, exp.current); if (fine()) focusQuiet(next.current); }, 260);
    return () => clearTimeout(t);
  }, [s2.st]);

  function answer(key) {
    if (pick !== null || now() - endAt.current < AGAIN_MS) return;
    const r = check1(it, key);
    seq.current += 1;
    endAt.current = now();
    setPick(key);
    setMsg1(r.ok ? null : { text: r.msg, seq: seq.current });
  }
  function verify() {
    if (pick === null || s2.st !== 'open') return;
    const g = last.current;
    if (g && now() - g.at < AGAIN_MS && g.x === x) return;
    last.current = { at: now(), x };
    const r = check2(it, x);
    seq.current += 1;
    if (r.ok) { endAt.current = now(); setS2((s) => ({ ...s, st: 'done', msg: null })); setCount((c) => c + 1); return; }
    if (s2.tries + 1 === 3) showAt.current = now();
    setS2((s) => ({ ...s, tries: s.tries + 1, msg: { text: r.msg, seq: seq.current } }));
  }
  function show() {
    if (s2.st !== 'open' || now() - showAt.current < AGAIN_MS) return;
    endAt.current = now();
    setX(it.x);
    setS2((s) => ({ ...s, st: 'shown', msg: null }));
  }
  function fresh() {
    endAt.current = now();
    const c = deck.current();
    setIt(c); setX(c.start);
    setRound((v) => v + 1);
    setPick(null); setMsg1(null); setS2({ st: 'open', tries: 0, msg: null });
    last.current = null; showAt.current = -1e9;
    setTimeout(() => toPanel(top.current), 80);
  }

  const k = it.k;
  const T = dec(it.x, k);
  const h = val(x, k);
  const tH = val(it.x, k);
  const unlocked = pick !== null && s2.st === 'open';
  const ok1 = pick !== null && pick === right1(it);

  return (
    <div className="pk pxg" ref={wrap} onKeyDown={(e) => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }}>
      <div className="card pk-card" ref={top}>
        <div className="pk-top">
          <span className="card-t pk-tag">ככל <span className="pk-glue">ש-{'⁠'}<M s="x" /></span> {TEXT.title}</span>
          {count > 0 && <span className="pk-count">{countLine(count)}</span>}
        </div>
        <p className="pk-intro"><Glued text={TEXT.intro} /></p>
        <div key={round}>
          <div className="pxg-stage" ref={exp}>
            <div className="pxg-colbox" aria-hidden="true">
              <span className="pxg-tick" style={{ bottom: '100%' }}><i>1</i></span>
              <span className="pxg-tick" style={{ bottom: '50%' }}><i>0.5</i></span>
              <span className="pxg-tick" style={{ bottom: '0%' }}><i>0</i></span>
              <div className="pxg-col">
                <span className="pxg-bar" style={{ height: `${h * 100}%` }} />
                {pick !== null && <span className="pxg-target" style={{ bottom: `${tH * 100}%` }}><b dir="ltr"><M s={T} /></b></span>}
              </div>
            </div>
            <div className="pxg-side">
              <p className="pk-read pxg-read" dir="ltr" aria-live="polite"><M s={nb(readout(x, k))} /></p>
              <div className="pk-sls pxg-sls">
                <Slider name="x" label={TEXT.slider} value={x} min={XMIN} max={XMAX} disabled={!unlocked} onChange={(v) => { if (unlocked) setX(v); }} />
              </div>
              {pick === null && <p className="pxg-lock">{TEXT.lock}</p>}
            </div>
          </div>

          <div className={`step-card pk-step-card pxg-s1${ok1 ? ' done' : ''}`}>
            <div className="step-label">{TEXT.label1}</div>
            <p className="pxg-ask"><Glued text={ask1(it)} /></p>
            <div className="pxg-opts" role="group" aria-label={TEXT.label1}>
              {it.opts.map((key) => {
                const r = right1(it);
                const cls = pick === null ? '' : key === pick ? (ok1 ? ' is-right' : ' is-wrong') : key === r ? ' pxg-reveal' : ' is-off';
                return (
                  <button key={key} type="button" className={`btn pxg-opt${cls}`} disabled={pick !== null} aria-pressed={pick === key} onClick={() => answer(key)}>
                    <Glued text={OPTS[key]} />
                  </button>
                );
              })}
            </div>
            {msg1 && <div key={msg1.seq} ref={s2.msg ? undefined : msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={msg1.text} /></div>}
          </div>

          {pick !== null && (
            <div ref={card2} className={`step-card pk-step-card pxg-s2${s2.st === 'done' ? ' done' : ''}${s2.st === 'shown' ? ' pk-was-shown' : ''}`}>
              <div className="step-label">{TEXT.label2}</div>
              <p className="pxg-ask"><Glued text={ask2(it)} /></p>
              {s2.st === 'open' && (
                <div className={`pk-go${s2.tries >= 3 ? ' has-show' : ''}`}>
                  <button type="button" className="btn bp pk-check pxg-check" onClick={verify}>{TEXT.check}</button>
                  {s2.tries >= 3 && <button type="button" className="btn pk-show" onClick={show}>{TEXT.show}</button>}
                </div>
              )}
              {s2.st === 'open' && s2.msg && <div key={s2.msg.seq} ref={msgRef} className="fb err pk-fb" aria-live="polite"><Glued text={s2.msg.text} /></div>}
              {s2.st !== 'open' && <p className="pk-sub pxg-solved"><Glued text={`${s2.st === 'done' ? 'נכון: ' : 'התשובה: '}[[x = ${it.x}]]`} /></p>}
            </div>
          )}
        </div>
      </div>

      {s2.st === 'done' && (
        <div className="banner pk-banner" ref={end}>
          <p className="pk-lesson"><Glued text={`${TEXT.win} ${lesson(it)}`} /></p>
          <button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {s2.st === 'shown' && (
        <div className="card pk-end" ref={end}>
          <p className="pk-lesson"><Glued text={lesson(it)} /></p>
          <div className="center"><button type="button" className="btn bp pk-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {s2.st === 'open' && (
        <div className="center pk-skip">
          <button type="button" className="btn pk-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
