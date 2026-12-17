'use client';
/* "כולם קיבלו 5 נקודות" (qtypes st-2-5-b): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים",
   group "טווח" (src/components/MoreTab.jsx via ./more.jsx; link ?ch=2. מדדים סטטיסטיים&sub=תרגול נוסף&type=st-2-5-b).
   Three tiles with the old mean, median and range + the change (the same number to every value). ONE NumStep
   (./more-ui.jsx): three boxes, one check. Solved: the step-card turns "done" and the banner comes in the same
   render (one "win" row for the one check). Shown (after 3 wrong checks): an end card, nothing counted.
   Double taps: "תרגיל חדש" / "תרגיל אחר" ignore taps for 400ms after they appear (window capture listener).
   Logic: ./plus-all.js. Styles: src/styles/qt-st-2-5-b.css (classes spa-*) + qt-st-num.css (the number step). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-st-2-5-b.css';
import { M } from '../new/rich';
import { makeDeck, check, tag, story, ask, solvedLines, lesson, unitOf, TEXT, countLine } from './plus-all';
import { th } from './num-check';
import { Glued, NumStep, bringUp, toPanel, fine, now, AGAIN_MS } from './more-ui';

const NAMES = ['ממוצע', 'חציון', 'טווח'];

export default function PlusAll() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [it, setIt] = useState(() => deck.current());
  const [status, setStatus] = useState('open'); // 'open' | 'done' | 'shown'
  const [win, setWin] = useState(false);
  const [count, setCount] = useState(0);
  const wrap = useRef(null);
  const top = useRef(null);
  const end = useRef(null);
  const next = useRef(null);
  const endAt = useRef(-1e9);
  const freshAt = useRef(-1e9);

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.spa-next, .spa-other');
      if (!t || !wrap.current || !wrap.current.contains(t)) return;
      const n = now();
      const block = t.classList.contains('spa-next') ? n - endAt.current < AGAIN_MS : n - freshAt.current < AGAIN_MS;
      if (block) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  useEffect(() => {
    if (status === 'open') return undefined;
    const t = setTimeout(() => {
      bringUp(end.current, top.current && top.current.querySelector('.stn-step'));
      if (fine() && next.current) { try { next.current.focus({ preventScroll: true }); } catch (e) {} }
    }, 260);
    return () => clearTimeout(t);
  }, [status, win]);

  function ended(st) {
    endAt.current = now();
    setStatus(st);
    // solved: the step-card turns "done" and the banner comes in the same render (one "win" row for the one check)
    if (st === 'done') { setWin(true); setCount((n) => n + 1); }
  }
  function fresh() {
    if (status !== 'open' && now() - endAt.current < AGAIN_MS) return;
    setIt(deck.current());
    setStatus('open'); setWin(false);
    freshAt.current = now();
    setTimeout(() => { toPanel(top.current); if (fine()) { const b = top.current && top.current.querySelector('.stn-in'); if (b) b.focus({ preventScroll: true }); } }, 80);
  }
  function onKey(e) { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }

  const unit = unitOf(it);
  const rowUnit = it.ctx === 'prices' ? '₪' : it.ctx === 'ages' ? 'שנים' : '';
  return (
    <div className="spa" ref={wrap} onKeyDown={onKey}>
      <div className="card spa-card" ref={top} tabIndex={-1} key={it.key}>
        <div className="spa-top">
          <span className="card-t spa-tag">{tag(it)}</span>
          {count > 0 && <span className="spa-count">{countLine(count)}</span>}
        </div>
        <p className="spa-story"><Glued text={story(it)} /></p>
        <dl className="spa-tiles" aria-label="המדדים לפני השינוי">
          {NAMES.map((nm, i) => (
            <div className="spa-tile" key={nm}>
              <dt>{nm}</dt>
              <dd><M s={th(it.old[i])} /><span className="spa-u">{unit === '₪' ? ' ₪' : ''}</span></dd>
            </div>
          ))}
        </dl>
        <p className="spa-ask">{ask}</p>
        <NumStep label={TEXT.label} rows={NAMES.map((nm) => ({ name: nm, unit: rowUnit }))} check={(v) => check(it, v)} onEnd={ended} texts={TEXT}
          solved={<ul className="spa-solved">{solvedLines(it).map((ln, i) => <li key={i}><Glued text={ln} /></li>)}</ul>} />
      </div>

      {status === 'done' && win && (
        <div className="banner spa-banner" ref={end}>
          <p className="spa-lesson">{TEXT.win} {lesson(it)}</p>
          <button type="button" className="btn bp spa-next" ref={next} onClick={fresh}>{TEXT.next}</button>
        </div>
      )}
      {status === 'shown' && (
        <div className="card spa-end" ref={end}>
          <p className="spa-lesson">{lesson(it)}</p>
          <div className="center"><button type="button" className="btn bp spa-next" ref={next} onClick={fresh}>{TEXT.next}</button></div>
        </div>
      )}
      {status === 'open' && (
        <div className="center spa-skip">
          <button type="button" className="btn spa-other" onClick={fresh}>{TEXT.other}</button>
        </div>
      )}
    </div>
  );
}
