'use client';
/* "הקצה שנוסע" (qtypes ineq-2-2-e): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx).
   Frame: IQRun (./iq-ui.jsx); step 1: the shared slider step (src/components/slide, onceStep). RayPic is drawn with the parts of the
   shared number line (src/components/line/MarkLine.jsx: Axis, Parts, Ring), so a ray looks the same in the whole topic: the dashed
   orange circle = the place the edge must reach. Logic: ./moving-ray.js. Styles: qt-line.css + src/styles/qt-ineq-2-2-e.css (q22e-). */
import React from 'react';
import '@/styles/qt-line.css';
import '@/styles/qt-ineq-2-2-e.css';
import { Axis, Parts, Ring, scaleOf } from '@/components/line/MarkLine';
import { onceStep } from '@/components/slide/OnceSlide';
import { M } from '../new/rich';
import { IQRun } from './iq-ui';
import { makeDeck, TEXT, spec, ask1, ask2, opts2, right2, why2, wrong2, lesson } from './moving-ray';

const Y = 30, AX = 56, X0 = 24, X1 = 264;
function Ray({ ray, s, cls }) {
  return <g className={cls}><Parts value={ray} s={s} y={Y} x0={X0} x1={X1} /><Ring x={s.toX(ray.ends[0].v)} y={Y} full={ray.ends[0].full} /></g>;
}
export function RayPic({ p }) {
  const { c, e, was, ray, ok, a } = p, s = scaleOf(c, X0, X1), x = s.toX(e), shown = was ? was.a : a;
  return (
    <figure className="qln-box q22e">
      <svg className="qln-svg" viewBox="0 0 288 86" role="img" aria-label={`ציר מספרים, והמקום המבוקש לקצה: ${e}${ray ? `. הקצה של הקו הצבוע: ${ray.ends[0].v}` : was ? `. הקצה של הקו הצבוע שבדקתם: ${was.ray.ends[0].v}` : ''}`}>
        <Axis c={c} s={s} y={AX} x0={X0} x1={X1} hot={[e]} />
        <line className="q22e-drop" x1={x} y1={Y + 14} x2={x} y2={AX - 5} />
        {was && <Ray ray={was.ray} s={s} cls="q22e-was" />}
        {ray && <Ray ray={ray} s={s} cls={ok ? 'q22e-ok' : 'q22e-live'} />}
        {!ok && <circle className="q22e-goal" cx={x} cy={Y} r="13" />}
      </svg>
      <figcaption className={`q22e-key${was ? ' is-was' : ok ? ' is-ok' : ''}`} dir="ltr">{shown === null ? ' ' : <><i aria-hidden="true" /><M s={`a = ${shown}`} /></>}</figcaption>
    </figure>
  );
}

export default function MovingRay() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it, st) => {
        const { pic, ...set } = spec(it);
        return {
          title: TEXT.title,
          steps: [
            onceStep({ ...set, label: TEXT.label1, ask: ask1(it), stage: (view) => <RayPic p={pic(view)} />, free: !!st[1] }),
            { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: opts2(it), right: right2(it), why: why2(it), wrong: () => wrong2(it) },
          ],
          lesson: lesson(it),
        };
      }}
    />
  );
}
