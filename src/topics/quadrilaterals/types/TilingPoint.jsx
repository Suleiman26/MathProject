'use client';
/* qtype qd-4-1-e "ריצוף של מקביליות" (chapter "מקבילית", angles): the other angle (typed), then the angles around a point. Logic: ./tiling-point.js */
import React from 'react';
import { geoTap } from '@/components/geo/GeoTap';
import { Done } from './qd-ui';
import { heb, Tip } from './measures-ui';
import { Back, Stage, TapRun, Text } from './t1-ui';
import { TEXT, makeDeck } from './tiling-point';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <><Text text={it.text} />{!st[0] && <Stage fig={it.fig} h={it.h} pad={it.pad} states={it.ring} label={it.figLabel} />}<Back on={!!st[0]} /></>,
  steps: [
    { kind: 'num', label: TEXT.label1, intro: <Tip text={it.intro} />, rows: [heb(TEXT.row, 'מעלות')], check: it.check1, solved: <Done text={it.done1} /> },
    geoTap({ ...it.tap, bring: true }),
  ],
});
export default function TilingPoint() { return <TapRun cls="qdp-late" makeDeck={makeDeck} view={view} />; }
