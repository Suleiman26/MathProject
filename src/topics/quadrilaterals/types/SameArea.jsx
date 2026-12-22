'use client';
/* qtype qd-2-2-b "אותו שטח, היקף אחר" (chapter "מלבן"). Logic: ./same-area.js. The drawing uses the look of the geometry kit. */
import React from 'react';
import '@/styles/qt-geo-kit.css';
import { QdRun, Glued, Done } from './qd-ui';
import { heb } from './measures-ui';
import { CM } from './measures';
import { TEXT, makeDeck, nameOf } from './same-area';

const r1 = (v) => Math.round(v * 10) / 10;
function Rects({ pic, label }) {
  return (
    <div className="gk-stage" data-mp-keep="">
      <svg className="gk-fig" viewBox={`0 0 ${pic.W} ${pic.H}`} width={pic.W} height={pic.H} role="img" aria-label={label} direction="ltr">
        {pic.rects.map((q) => <rect key={q.p[0]} className="qdm-rect" x={r1(q.x)} y={r1(q.y)} width={r1(q.w)} height={r1(q.h)} />)}
        {pic.texts.map((t, i) => <text key={i} className="gk-t gk-t--value" x={r1(t.x)} y={r1(t.y)} textAnchor="middle" dominantBaseline="central">{t.t}</text>)}
      </svg>
    </div>
  );
}
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <><p className="srn-story qdk-story"><Glued text={it.text} /></p><Rects pic={it.pic} label={it.picLabel} /></>,
  steps: [
    { kind: 'num', label: TEXT.label1, rows: it.pairs.map((p) => heb(nameOf(p), CM, `היקף של ${p[0]} על ${p[1]}`)), check: it.check1, solved: <Done text={it.done1} /> },
    { kind: 'choice', label: TEXT.label2, ask: it.ask, opts: it.opts, right: it.right, why: it.why, wrong: it.wrong },
  ],
});
export default function SameArea() { return <QdRun cls="qdm-4" makeDeck={makeDeck} view={view} />; }
