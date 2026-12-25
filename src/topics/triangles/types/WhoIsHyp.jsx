'use client';
/* qtype tri-3-1-c "מי היתר בסיפור?" (chapter 3, "ישר זווית"). Logic: ./who-is-hyp.js */
import React from 'react';
import GeoFig from '@/components/geo/GeoFig';
import { Story, StoryRun, choice, good } from './a6-kit';
import { sceneOf } from './Scenes';
import { TEXT, makeDeck } from './who-is-hyp';

const view = (it, st) => ({
  title: TEXT.title, lesson: `${it.end}. ${TEXT.lesson}`,
  head: (
    <>
      <Story text={it.text} />
      <GeoFig fig={it.fig} h={it.h} under={it.under} scene={sceneOf(it.story, it.names)} label={it.figLabel} veil={{ sq: st[0] ? 'shown' : 'hide', ...Object.fromEntries(Object.values(it.ids).map((id) => [id, st[1] ? 'shown' : 'hide'])) }} />
    </>
  ),
  steps: [{ kind: 'choice', ...it.first }, choice(it.second, { last: true, before: good(st[0]) })],
});
export default function WhoIsHyp() { return <StoryRun makeDeck={makeDeck} view={view} cls="th-three" />; }
