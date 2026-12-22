'use client';
/* qtype tri-3-3-g "המשפט באותיות אחרות" (chapter 3, right triangle): the theorem in the names of the sides, then after substituting.
   Logic: ./other-letters.js */
import React from 'react';
import '@/styles/qt-tri-a1.css';
import StepRun from '../../statistics/more-run';
import GeoFig from '@/components/geo/GeoFig';
import { LastChoice } from './a1-kit';
import { TEXT, makeDeck } from './other-letters';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <GeoFig fig={it.fig} h="snug" veil={st[0] ? {} : Object.fromEntries(it.ids.map((id) => [id, 'hide']))} label={it.figLabel} />,
  steps: [{ kind: 'choice', label: TEXT.label1, ...it.one }, { kind: 'own', Comp: LastChoice, props: { step: { label: TEXT.label2, ...it.two }, before: !!(st[0] && st[0].ok) } }],
});
export default function OtherLetters() { return <StepRun makeDeck={makeDeck} view={view} cls="tr tr-thm" />; }
