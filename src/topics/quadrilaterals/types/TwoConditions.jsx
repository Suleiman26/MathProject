'use client';
/* qtype qd-2-1-e "מלבן לפי שני תנאים" (chapter "מלבן"): a rectangle from two opposite corners on dot paper, twice. Logic: ./two-conditions.js */
import React from 'react';
import { G1Head, G1Run, graphStep, laterPlane } from './g1-ui';
import { TEXT, makeDeck, step1, step2 } from './two-conditions';

const view = (it) => ({ title: TEXT.title, lesson: it.lesson, head: <G1Head text={TEXT.head} />, steps: [graphStep(step1(it)), laterPlane(step2(it))] });
export default function TwoConditions() { return <G1Run makeDeck={makeDeck} view={view} />; }
