'use client';
/* "המשכורת של המנהל" (qtypes st-2-4-b): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים",
   group "חציון" (src/components/MoreTab.jsx via ./more.jsx; link ?ch=2. מדדים סטטיסטיים&sub=תרגול נוסף&type=st-2-4-b).
   A payroll of n people (unsorted, one very high salary). Step 1 (NumStep, ./more-ui.jsx): the mean and the median,
   one check. Solved / shown: the salaries sorted with the middle marked + the two calculations. Step 2: which
   measure describes an ordinary worker better (two choice-btn, random order); right → "correct" + why line; wrong →
   "wrong" + a NEW "fb err" + the right one outlined (sbp-reveal). Step 1 solved (not shown) and step 2 right → the
   step turns "done" and the banner comes in the same render (one "win"); otherwise an end card.
   Double taps: "תרגיל חדש" / "תרגיל אחר" ignore taps for 400ms after they appear (window capture listener).
   Logic: ./boss-pay.js. Styles: src/styles/qt-st-2-4-b.css (classes sbp-*) + qt-st-num.css (the number step). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-2-4-b.css';
import { M } from '../new/rich';
import { makeDeck, check, story, meanLine, medianLine, middle, optLabel, whyRight, whyWrong, TEXT, countLine, calc } from './boss-pay';
import MeanCalc from './MeanCalc';
import { th } from './num-check';
import { Glued, NumStep, bringUp, toPanel, fine, now, AGAIN_MS } from './more-ui';

const ROWS = [{ name: 'ממוצע', unit: '₪' }, { name: 'חציון', unit: '₪' }];

export default function BossPay() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [it, setIt] = useState(() => deck.current());
  const [s1, setS1] = useState('open');   // 'open' | 'done' | 'shown'
  const [s2, setS2] = useState(null);     // null | { said, ok }
  const [count, setCount] = useState(0);
  const wrap = useRef(null);
  const top = useRef(null);
  const step2 = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);

  const over = s1 !== 'open' && !!s2;
  const perfect = over && s1 === 'done' && s2.ok;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.sbp-next, .sbp-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      const block = t.classList.contains('sbp-next') ? n - endAt.current < AGAIN_MS : n - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (s1 === 'open') return undefined;
    const t = setTimeout(() => bringUp(step2.current, top.current), 260);
    return () => clearTimeout(t);
  }, [s1]);
  useEffect(() => {
    if (!over) return undefined;
    endAt.current = now();
    const t = setTimeout(() => {
      bringUp(end.current, step2.current);
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
    return () => clearTimeout(t);
  }, [over]);

  function choose(o) {
    if (s2 || s1 === 'open') return;
    const ok = o === 'median';
    setS2({ said: o, ok });
    if (ok && s1 === 'done') setCount((c) => c + 1);
  }
  function onKey(e) { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }
  function fresh() {
    if (over && now() - endAt.current < AGAIN_MS) return;
    setIt(deck.current());
    setS1('open'); setS2(null);
    freshAt.current = now();
    setTimeout(() => { toPanel(top.current); if (fine()) { const b = top.current && top.current.querySelector('.stn-in'); if (b) b.focus({ preventScroll: true }); } }, 80);
  }
  const optCls = (o) => {
    if (!s2) return '';
    if (s2.said === o) return s2.ok ? ' correct' : ' wrong';
    if (!s2.ok && o === 'median') return ' sbp-reveal';
    return ' sbp-off';
  };
  const mid = middle(it.n);

  return (
    <div className="sbp" ref={wrap} onKeyDown={onKey}>
      <div className="card sbp-card" ref={top} tabIndex={-1} key={it.key}>
        <div className="sbp-top">
          <span className="card-t sbp-tag">{TEXT.title}</span>
          {count > 0 && <span className="sbp-count">{countLine(count)}</span>}
        </div>
        <p className="sbp-story"><Glued text={story(it)} /></p>
        <ul className="sbp-pay" aria-label="המשכורות">
          {it.people.map((p, i) => (
            <li key={i} className={`sbp-person${p.boss ? ' is-boss' : ''}`}>
              <span className="sbp-who">{p.name}</span>
              <span className="sbp-amt"><M s={th(p.pay)} /></span>
            </li>
          ))}
        </ul>

        <NumStep label={TEXT.label1} rows={ROWS} check={(v) => check(it, v)} onEnd={setS1} texts={TEXT} tool={(box) => <MeanCalc spec={calc(it)} {...box} />}
          solved={(
            <>
              <p className="sbp-sorted-t">{TEXT.sorted}</p>
              <ol className="sbp-sorted" dir="ltr">
                {it.sorted.map((v, i) => <li key={i} className={mid.includes(i) ? 'is-mid' : ''}><M s={th(v)} /></li>)}
              </ol>
              <p className="sbp-line"><Glued text={meanLine(it)} /></p>
              <p className="sbp-line"><Glued text={medianLine(it)} /></p>
            </>
          )} />

        {s1 !== 'open' && (
          <div className={`step-card sbp-step2${perfect ? ' done' : ''}`} ref={step2}>
            <div className="step-label sbp-label">{TEXT.label2}</div>
            <p className="sbp-ask">{TEXT.ask2}</p>
            <div className="sbp-opts" role="group" aria-label={TEXT.label2}>
              {it.opts.map((o) => (
                <button key={o} type="button" className={`choice-btn sbp-opt${optCls(o)}`} disabled={!!s2} onClick={() => choose(o)}>
                  <Glued text={optLabel(it, o)} />
                </button>
              ))}
            </div>
            {s2 && !s2.ok && <div key="w" className="fb err sbp-fb"><Glued text={whyWrong(it)} /></div>}
            {s2 && s2.ok && <p className="sbp-why"><Glued text={whyRight(it)} /></p>}
          </div>
        )}
      </div>

      {over && perfect && (
        <div className="banner sbp-banner" ref={end}>
          <p className="sbp-lesson">{TEXT.win} {TEXT.lesson}</p>
          <button type="button" className="btn bp sbp-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {over && !perfect && (
        <div className="card sbp-end" ref={end}>
          <p className="sbp-lesson">{TEXT.lesson}</p>
          <div className="center"><button type="button" className="btn bp sbp-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {!over && (
        <div className="center sbp-skip">
          <button type="button" className="btn sbp-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
