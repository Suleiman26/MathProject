'use client';
/* "פלוס ומינוס" (qtypes pp-10-1-d): chip of tab "תרגול נוסף" in chapter "10. חיוביות/שליליות" (list ../more.jsx PP_MORE; link
   ?ch=10. חיוביות/שליליות&sub=תרגול נוסף&type=pp-10-1-d). Frame: PPRun (./pp-ui.jsx); both steps: the shared number line
   (src/components/line), the second with a sign above every part; then his MiniGraph above the strip. Logic: ./sign-strip.js */
import React from 'react';
import '@/styles/qt-pp-5.css';
import { lineStep } from '@/components/line/LineStep';
import MarkLine from '@/components/line/MarkLine';
import { cfgOf } from '@/components/line/line-core';
import { PPRun, Glued } from './pp-ui';
import { MiniGraph } from '../lessons';
import { makeDeck, spec1, spec2, graph, TEXT } from './sign-strip';

export default function SignStrip() {
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><p className="srn-story ppk-q">{TEXT.line}</p><p className="pp5-f" dir="ltr"><Glued text={`[[${it.text}]]`} /></p></>,
        steps: [
          lineStep(spec1(it)),
          lineStep({ ...spec2(it), done: (v) => <><div className="ppk-graph"><MiniGraph {...graph(it)} /></div><MarkLine c={cfgOf(spec2(it))} value={v} locked /></> }),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
