'use client';
/* Screen parts of batch A6 (qtypes tri-1-1-g, 2-1-g, 3-6-a, 3-1-c, 3-2-c, 3-8-f). Logic: ./a6-kit.js. Styles: src/styles/qt-tri-a6.css (th-).
     ChainRun    the frame of the three angle chains          StoryRun   the frame of the three stories (class gst: qt-geo-story.css)
     ChainHead   the text over ONE drawing that is laid out once with all its values; the veil shows what is found
     ChainText, fillStep   the text alone + one step whose angles are typed on the drawing (it = { fig, h, figLabel, parts, sys })
     angleStep   a number step whose rows are angle names: ∢PCD = [ ] °  (two boxes stand side by side)
     Arrive      a step that comes later is brought fully into view (a message of the step before stays)                                   */
import React, { useState } from 'react';
import '@/styles/qt-geo-story.css';
import '@/styles/qt-tri-a6.css';
import StepRun, { ChoiceStep, RUN_TEXT } from '../../statistics/more-run';
import { Glued, NumStep } from '../../statistics/more-ui';
import { M } from '../../new/rich';
import AngleFill from '@/components/geo/AngleFill';
import GeoFig from '@/components/geo/GeoFig';
import { useArrive } from './a1-kit';

export { Glued };
export const ASK = 'חשבו את הזוויות החסרות';
export const ChainRun = ({ cls = '', ...p }) => <StepRun {...p} cls={`th th-chain ${cls}`} />;
export const StoryRun = ({ cls = '', ...p }) => <StepRun {...p} cls={`gst th th-story ${cls}`} />;
export const Story = ({ text }) => <p className="srn-story th-text"><Glued text={text} /></p>;

/** ids[i] = the parts step i asks; done(st[i]) shows them. extra = more veil */
export function veilOf(ids, st, extra = {}) {
  const v = { ...extra };
  ids.forEach((l, i) => l.forEach((id) => { v[id] = st[i] ? (st[i] === 'done' ? 'found' : 'shown') : i === 0 || st[i - 1] ? 'ask' : 'hide'; }));
  return v;
}
export const ChainText = ({ text }) => <p className="srn-story th-text"><Glued text={text} /><br /><b><Glued text={ASK} /></b></p>;
/** more = { veil, extra } (AngleFill) */
export const fillStep = (label, it, more = {}) => ({ kind: 'own', Comp: AngleFill, props: { label, fig: it.fig, h: it.h, figLabel: it.figLabel, parts: it.parts, sys: it.sys, ...more } });
export const ChainHead = ({ text, fig, h, veil, label, children }) => (
  <>
    <ChainText text={text} />
    <GeoFig fig={fig} h={h} veil={veil} label={label}>{children}</GeoFig>
  </>
);
/* a row's name is drawn AND read aloud (aria-label): an array draws its maths and says its own words */
function nameRow(n) {
  const el = [<M key="n" className="th-nm" s={`${n} =`} />];
  el.toString = () => n.replace('∢', 'זווית ');
  return { name: el, unit: '°' };
}
export const Solved = ({ lines }) => lines.map((t) => <p key={t}><Glued text={t} /></p>);
export const angleStep = (s) => ({ kind: 'num', label: s.label, rows: s.names.map(nameRow), check: s.check, solved: <Solved lines={s.solved} /> });

/** a choice step that is not the first: brought into view; last = its card turns "done" only when everything was right at the first tap */
export function Choice({ step, last = false, before = true, onEnd }) {
  const [res, setRes] = useState(null);
  const el = useArrive();
  return <div ref={el}><ChoiceStep step={step} res={res} last={last} allGood={before} onEnd={(x) => { setRes(x); onEnd(x); }} /></div>;
}
export const choice = (step, more = {}) => ({ kind: 'own', Comp: Choice, props: { step, ...more } });
/** right at the first try: a number step 'done', a choice { ok } */
export const good = (x) => x === 'done' || !!(x && x.ok);
/** a number step under its own text and drawing (stage(how) → the drawing) */
export function StageNum({ text, stage, label, rows, check, solved, second = false, onEnd }) {
  const [how, setHow] = useState(null);
  const el = useArrive(second);
  return (
    <div ref={el} className={second ? 'th-part is-next' : 'th-part'}>
      <Story text={text} />
      {stage(how)}
      <NumStep label={label} rows={rows} check={check} solved={solved} texts={RUN_TEXT} onEnd={(x) => { setHow(x); onEnd(x); }} />
    </div>
  );
}
