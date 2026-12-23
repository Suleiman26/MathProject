'use client';
/* qtype tri-1-1-g "משולש בין מקבילים" (chapter 1). Logic: ./between-parallels.js */
import React from 'react';
import { ChainHead, ChainRun, angleStep, veilOf } from './a6-kit';
import { TEXT, makeDeck } from './between-parallels';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <ChainHead text={TEXT.text} fig={it.fig} h={it.h} veil={veilOf(it.ids, st)} label={it.figLabel} />,
  steps: it.steps.map(angleStep),
});
export default function BetweenParallels() { return <ChainRun makeDeck={makeDeck} view={view} />; }
