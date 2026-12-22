'use client';
/* qtype qd-5-2-b "בונים טרפז בשטח נתון" (chapter "טרפז", measures). Logic: ./build-trap.js. The drawing uses the look of the geometry kit. */
import React from 'react';
import '@/styles/qt-geo-kit.css';
import '@/styles/qt-qd-trap.css';
import { QdRun, Glued, Done } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { CM } from './measures';
import { TEXT, makeDeck, shape, picH, PIC } from './build-trap';

const r1 = (v) => Math.round(v * 10) / 10;
function Two({ it, st }) {
  const h = picH(it), list = [0, 1].map((i) => shape(it, i, it.pair(i, st[i])));
  return (
    <div className="gk-stage" data-mp-keep="">
      <svg className="gk-fig" viewBox={`0 0 ${PIC.W} ${h}`} width={PIC.W} height={h} role="img" aria-label={it.picLabel} direction="ltr">
        {list.map((q, i) => (
          <g key={i} className={`qdt-two${q.ghost ? ' is-ghost' : ''}${q.ghost && i && !st[0] ? ' is-later' : ''}`}>
            <polygon className="qdt-body" points={q.pts.map((p) => p.map(r1).join(',')).join(' ')} />
            <line className="gk-ln gk-ln--ext" x1={r1(q.x)} y1={r1(q.y0)} x2={r1(q.x)} y2={r1(q.y1)} />
            <path className="gk-mark gk-square" d={`M${r1(q.x - 8)} ${r1(q.y1)}v-8h8`} />
            {q.texts.map((t, k) => <text key={k} className={`gk-t gk-t--${t.kind}`} x={r1(t.x)} y={r1(t.y)} textAnchor="middle" dominantBaseline="central">{t.t}</text>)}
          </g>
        ))}
      </svg>
    </div>
  );
}
const rows = () => [heb('בסיס א', CM), heb('בסיס ב', CM)];
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <><p className="srn-story qdk-story"><Glued text={it.text} /></p><Two it={it} st={st} /></>,
  steps: [
    { kind: 'num', label: TEXT.label1, rows: rows(), check: it.check[0], solved: st[0] && <Done text={it.done(0, st[0])} /> },
    { kind: 'num', label: TEXT.label2, intro: <Tip text={it.intro} />, rows: rows(), check: it.check[1], solved: st[1] && <Done text={it.done(1, st[1])} /> },
  ],
});
export default function BuildTrap() { return <QdRun makeDeck={makeDeck} view={view} />; }
