'use client';
/* Proofs v3, grade 8 ("הוכחות — כיתה ח׳ (גרסה חדשה)"), hidden at /topics/proofs-8 (registry: hidden → noindex).
   Plan: docs/superpowers/plans/2026-12-04-proofs-v3.md · rules: design/proofs-plan/thinking.md · code: ./Course.jsx */
import React from 'react';
import Course from './Course.jsx';
import ReviewStrip from './ReviewStrip.jsx';

export default function App() {
  return (
    <>
      <ReviewStrip which="new8" />
      <Course grade={8} />
    </>
  );
}
