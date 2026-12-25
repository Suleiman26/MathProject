'use client';
/* qtype tri-2-1-c "כל האפשרויות" (chapter 3, "הגדרות ותכונות"): type every value another angle can have. Logic: ./all-values.js
   The kit's SetStep has general messages only, so the values are typed here inside the kit's FigStep (its check, its repeats, its message
   place above "בדיקה"), with SetStep's own look (gk-set, gk-chip). */
import React, { useRef, useState } from 'react';
import '@/styles/qt-tri-a2.css';
import StepRun from '../../statistics/more-run';
import { Glued, fine } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { FigStep, STEP_TEXT } from '@/components/geo/steps';
import { readValue } from '@/components/geo/steps-core';
import { Parts } from './a2-kit.jsx';
import { TEXT, greenOf, makeDeck, keyOf, listOf } from './all-values';

function Values({ s, it }) {
  const inp = useRef(null), { chips, box } = s.value;
  const bad = s.bad ? it.check(s.value).bad || [] : [], green = greenOf(s.value), put = (v) => s.set({ ...s.value, ...v });
  const add = () => {
    if (s.locked) return;
    if (!String(box).trim()) { if (chips.length) s.check(); return; }
    if (!readValue(box) || chips.length >= 6) return;
    put({ chips: listOf(s.value), box: '' });
    if (fine() && inp.current) inp.current.focus({ preventScroll: true });
  };
  const list = s.locked ? listOf(s.value) : chips;
  return (
    <div className="gk-set tt-set" dir="ltr">
      {list.map((c, i) => (
        <span key={`${c}-${i}`} className={`gk-chip${bad.includes(i) ? ' is-bad' : ''}${s.ok || green[i] ? ' is-ok' : ''}`}>
          <span className="gk-chip-v">{c}°</span>
          {!s.locked && green[i] && <span className="tt-tick" role="img" aria-label="נכון">✓</span>}
          {!s.locked && !green[i] && <button type="button" className="gk-chip-x" aria-label={`הסרת ${c}`} onClick={() => put({ chips: chips.filter((_, k) => k !== i) })}>×</button>}
        </span>
      ))}
      {!s.locked && (
        <span className="gk-set-in" data-kp-scope="">
          <input
            ref={inp} type="text" dir="ltr" inputMode="decimal" autoComplete="off" className={`gk-in${bad.includes(chips.length) ? ' bad' : ''}`} value={box} maxLength={7}
            aria-label="ערך" data-kp-mode="num" onChange={(e) => put({ box: e.target.value })}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) add(); } }}
          />
          <span className="gk-unit">°</span>
          <button type="button" className="btn gk-add" data-kp-ok="" onClick={add}>{STEP_TEXT.add}</button>
        </span>
      )}
      {/* the page's stats skip a check while every box is empty, and here the box is empty once its value is a chip: this unseen copy says what is checked */}
      {!s.locked && <input className="tt-copy" type="text" value={chips.join(' ')} readOnly tabIndex={-1} aria-hidden="true" />}
    </div>
  );
}
function AllStep({ it, onEnd }) {
  const [over, setOver] = useState(false);
  return (
    <>
      <FigStep
        label={TEXT.label} ask={it.ask} init={{ chips: [], box: '' }} render={(s) => <Values s={s} it={it} />} check={it.check} answer={it.answer} solved={it.solved}
        keyOf={keyOf} once clearNote="all" slot={TEXT.hint} onEnd={(x) => { setOver(true); onEnd(x); }}
      />
      {over && (
        <div className={`tt-two${it.cases.length < 2 ? ' is-one' : ''}`}>
          {it.cases.map((c) => (
            <figure className="tt-fig" key={c.id}>
              <GeoFig fig={c.fig} h="snug" label={`משולש שווה שוקיים. ${c.cap.replace(/\[\[|\]\]/g, '')}`} />
              <figcaption className="tt-figcap"><Glued text={c.cap} /></figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tt-story"><Glued text={it.text} /></p>
      <Parts corners={it.corner} label={it.cornerLabel} big />
    </>
  ),
  steps: [{ kind: 'own', Comp: AllStep, props: { it } }],
});
export default function AllValues() { return <StepRun makeDeck={makeDeck} view={view} cls="tt" />; }
