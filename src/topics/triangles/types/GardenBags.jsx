'use client';
/* qtype tri-3-2-c "כמה שקיות דשן?" (chapter 3, "ישר זווית"). Logic: ./garden-bags.js */
import React from 'react';
import GeoFig from '@/components/geo/GeoFig';
import { Glued, Story, StoryRun } from './a6-kit';
import { sceneOf } from './Scenes';
import { TEXT, makeDeck } from './garden-bags';

const step = (s) => ({
  kind: 'num', label: s.label, rows: [{ name: s.row, unit: s.unit }], check: s.check,
  solved: <>{s.eq.map((e) => <p className="gst-eq" dir="ltr" key={e}><Glued text={`[[${e}]]`} /></p>)}{s.say && <p className="gst-say"><Glued text={s.say} /></p>}</>,
});
const view = (it) => ({
  title: it.title, lesson: `${it.end}. ${TEXT.lesson}`,
  head: <><Story text={it.text} /><GeoFig fig={it.fig} h={it.h} under={it.under} scene={sceneOf(it.story, it.names)} label={it.figLabel} /></>,
  steps: it.steps.map(step),
});
export default function GardenBags() { return <StoryRun makeDeck={makeDeck} view={view} cls="th-named" />; }
