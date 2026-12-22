'use client';
/* qtype tri-3-5-e "לחצו על הצלע השווה" (chapter 3, "הגדרות ותכונות"): equal angles → equal sides, first from marks, then from numbers.
   Logic: ./equal-side.js. Styles: src/styles/qt-tri-b3.css (tb3-) */
import React from 'react';
import '@/styles/qt-tri-b3.css';
import StepRun from '../../statistics/more-run';
import { geoTap } from '@/components/geo/GeoTap';
import { TEXT, makeDeck } from './equal-side';

const view = (it) => ({ title: TEXT.title, lesson: TEXT.lesson, steps: it.steps.map((s, i) => geoTap({ ...s, bring: i > 0 })) });
export default function EqualSide() { return <StepRun makeDeck={makeDeck} view={view} cls="tb3" />; }
