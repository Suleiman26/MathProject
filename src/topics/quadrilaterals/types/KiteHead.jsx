'use client';
/* qtype qd-6-1-a "זווית הראש והזווית שמולה" (chapter "דלתון", angles). Logic: ./kite-head.js */
import React from 'react';
import { QdRun, Head, Done, box } from './qd-ui';
import { TEXT, makeDeck } from './kite-head';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Head text={it.text} fig={it.fig} h={it.h} veil={it.veil(st[1] ? 2 : st[0] ? 1 : 0)} label={it.figLabel} />,
  steps: [
    { kind: 'choice', label: TEXT.label1, ask: it.ask1, opts: it.opts, right: it.mate, why: it.why1, wrong: it.wrong1 },
    { kind: 'num', label: TEXT.label2, rows: [box('∢R = ∢L', '°')], check: it.check, solved: <Done text={it.done} line={it.line} /> },
  ],
});
export default function KiteHead() { return <QdRun makeDeck={makeDeck} view={view} cls="qdk-3 qdk-long" />; }
