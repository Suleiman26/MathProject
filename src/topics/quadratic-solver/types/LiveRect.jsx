'use client';
/* "המלבן שמשתנה" (qtypes qs-6-1-d): tab "תרגול נוסף" of chapter "6. שאלות מילוליות" (list ../more.jsx; link …&type=qs-6-1-d).
   Frame: ./qs-ui.jsx QsRun. Step 1: the shared slider step (src/components/slide, onceStep); step 2: a choice.
   RectPic: the rectangle to one fixed scale, its lower left corner never moves; the two lengths stand outside it. The rectangle of the
   last wrong check stays as a dashed grey outline, its product under the picture. Logic: ./live-rect.js.
   Styles: src/styles/qt-qs-6-1-d.css (q61d-). */
import React from 'react';
import '@/styles/qt-qs-6-1-d.css';
import { onceStep } from '@/components/slide/OnceSlide';
import { M } from '../../new/rich';
import { QsRun, Glued } from './qs-ui';
import { makeDeck, TEXT, story, spec, ask1, ask2, opts2, wrong2, why2, lesson } from './live-rect';

const W = 288, L = 34, TOP = 8, WIDE = 240, HIGH = 142;
export function RectPic({ p }) {
  const u = Math.min(WIDE / p.box[0], HIGH / p.box[1]), H = p.box[1] * u, base = TOP + H, x0 = L + (WIDE - p.box[0] * u) / 2;
  const w = p.l * u, h = p.w * u;
  return (
    <figure className="q61d-fig">
      <svg className="q61d-pic" viewBox={`0 0 ${W} ${(base + 28).toFixed(1)}`} direction="ltr" role="img" aria-label={`מלבן: רוחב ${p.w}, אורך ${p.l}`}>
        <rect className={`q61d-r${p.ok ? ' is-ok' : ''}`} x={x0} y={base - h} width={w} height={h} />
        {p.was && <rect className="q61d-was" x={x0} y={base - p.was.w * u} width={p.was.l * u} height={p.was.w * u} />}
        <text className="q61d-n is-w" x={x0 - 9} y={base - h / 2 + 5.5} textAnchor="end">{p.w}</text>
        <text className="q61d-n" x={x0 + w / 2} y={base + 20} textAnchor="middle">{p.l}</text>
      </svg>
      <figcaption className="q61d-key" dir="ltr">{p.was ? <><i aria-hidden="true" /><M s={`${p.was.w} * ${p.was.l} = ${p.was.S}`} /></> : ' '}</figcaption>
    </figure>
  );
}

export default function LiveRect() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="q61d"
      view={(it, st) => {
        const { pic, ...set } = spec(it);
        return {
          title: TEXT.title,
          head: <p className="srn-story"><Glued text={story(it)} /></p>,
          steps: [
            onceStep({ ...set, label: TEXT.label1, ask: ask1, stage: (view) => <RectPic p={pic(view)} />, free: !!st[1] }),
            { kind: 'choice', label: TEXT.label2, ask: ask2, opts: opts2(it), right: 'OK', why: why2(it), wrong: (said) => wrong2(it, said) },
          ],
          lesson: lesson(it),
        };
      }}
    />
  );
}
