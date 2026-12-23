'use client';
/* qtype tri-3-6-a "שרשרת שווי שוקיים" (chapter 3, "הגדרות ותכונות"). Logic: ./iso-chain.js */
import React from 'react';
import { ChainHead, ChainRun, angleStep, veilOf } from './a6-kit';
import { TEXT, makeDeck } from './iso-chain';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <ChainHead text={it.text} fig={it.fig} h={it.h} veil={veilOf(it.ids, st)} label={it.figLabel} />,
  steps: it.steps.map(angleStep),
});
export default function IsoChain() { return <ChainRun makeDeck={makeDeck} view={view} />; }
