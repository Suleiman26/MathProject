'use client';
/* qtype tri-3-4-b "נכון או לא נכון" (chapter 3, "הגדרות ותכונות"): the claim → true or false → why; then a drawn example. Logic: ./iso-claims.js */
import React from 'react';
import '@/styles/qt-tri-a2.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { Pick } from './a2-kit.jsx';
import { TEXT, makeDeck } from './iso-claims';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <blockquote className="tt-claim">
      <span className="tt-tag">{TEXT.tag}</span>
      <p><Glued text={it.text} /></p>
    </blockquote>
  ),
  steps: [
    { kind: 'choice', label: TEXT.label1, ...it.one },
    { kind: 'own', Comp: Pick, props: { step: { wide: true, ...it.two }, before: !!(st[0] && st[0].ok), after: (
      <figure className="tt-fig">
        <GeoFig fig={it.fig} h="snug" label={it.figLabel} className="tt-after" />
        <figcaption className="tt-figcap"><Glued text={it.cap} /></figcaption>
      </figure>
    ) } },
  ],
});
export default function IsoClaims() { return <StepRun makeDeck={makeDeck} view={view} cls="tt tt-tf" />; }
