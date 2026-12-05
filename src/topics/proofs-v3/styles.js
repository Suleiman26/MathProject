// Proofs v3's own CSS ("הוכחות — גרסה חדשה"), loaded only while /topics/proofs-8 or /topics/proofs-9 is open.
// Every class is pv3-… and scoped under #root, so nothing here can touch another topic. Look: the approved slides
// (design/proofs-plan/slides): calm cream page, white cards, one orange accent, the dark tool pill, the dotted stage.
const css = `
html:is([data-page="proofs-8"],[data-page="proofs-9"]) body{background:#faf7f2}
html.pv3-focus .mp-topbar{display:none}
html.pv3-sheet-open body{overflow:hidden}

#root .pv3{--ink:#1c1b19;--ink2:#4f4d48;--ink3:#8a857c;--acc:#ea580c;--acc7:#c2410c;--acc1:#ffedd5;--acc0:#fff7ed;--cream:#fdf6ec;--line:#ece4d8;--ok:#15803d;--ok0:#eef6ef;--okl:#cfe6d3;--warn0:#fffbeb;--warnl:#fcd34d;--warn:#78350f;--blue:#1d4ed8;--card:#fff;
  max-width:560px;margin:0 auto;padding:0 16px 8px;color:var(--ink);font-size:16px;line-height:1.45}
#root .pv3 *{box-sizing:border-box}
#root .pv3 :where(button){font:inherit;color:inherit}
#root .pv3 :focus-visible{outline:2px solid var(--acc);outline-offset:2px}
#root .pv3-nw{white-space:nowrap}
#root .pv3-m{display:inline;direction:ltr;unicode-bidi:isolate;white-space:nowrap;font-weight:600;font-variant-numeric:tabular-nums}
#root .pv3-ang{display:inline-block;width:.82em;height:.7em;margin-inline-end:.06em;vertical-align:-.02em}
#root .pv3-ang svg,#root .pv3-par svg{display:block;width:100%;height:100%}
#root .pv3-par{display:inline-block;width:.55em;height:.78em;margin:0 .12em;vertical-align:-.06em}
#root .pv3-ic{width:20px;height:20px;flex:none;display:block}
#root .pv3-trisign{width:24px;height:16px;display:block}
#root .pv3-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#root .pv3-muted{color:var(--ink3);font-weight:400}

/* ── course ── */
#root .pv3-head{display:flex;align-items:center;gap:12px;margin:12px 0 10px;padding:12px 14px;background:var(--card);border-radius:22px;box-shadow:0 1px 2px rgb(28 27 25/.05),0 8px 24px -14px rgb(28 27 25/.18)}
#root .pv3-head-ic{display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:var(--acc0);color:var(--acc7)}
#root .pv3-head-t{flex:1;min-width:0}
#root .pv3-head-t h1{margin:0;font-size:1.25rem;line-height:1.2;font-weight:800}
#root .pv3-head-t p{margin:2px 0 0;color:var(--ink3);font-size:.85rem}
#root .pv3-box{display:grid;place-items:center;width:42px;height:42px;flex:none;border-radius:50%;border:0;background:#1f1d1a;color:#fdba74;cursor:pointer}
#root .pv3-now-note{margin:6px 0;padding:6px 12px;border-radius:12px;background:#fff;border:1px dashed var(--line);color:var(--ink2);font-size:.8rem;text-align:center}
#root .pv3-building{margin:0 0 12px;padding:16px;border-radius:20px;background:var(--acc0);border:1px solid #fde3c8}
#root .pv3-building h2{margin:0 0 6px;font-size:1.1rem;color:var(--acc7)}
#root .pv3-building p{margin:0;color:var(--ink2);font-size:.92rem}
#root .pv3-chapters{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
#root .pv3-ch{background:var(--card);border-radius:20px;box-shadow:0 1px 2px rgb(28 27 25/.05),0 6px 18px -12px rgb(28 27 25/.16);border:1.5px solid transparent}
#root .pv3-ch.is-open{border-color:#fdba74}
#root .pv3-ch-h{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;padding:10px 14px;border:0;background:none;text-align:right;cursor:pointer;border-radius:20px}
#root .pv3-ch-n{display:grid;place-items:center;width:34px;height:34px;flex:none;border-radius:50%;background:#f4efe8;font-weight:700}
#root .pv3-ch.is-open .pv3-ch-n,#root .pv3-ch.is-now .pv3-ch-n{background:var(--acc);color:#fff}
#root .pv3-ch-t{flex:1;min-width:0;display:flex;flex-direction:column}
#root .pv3-ch-t b{font-size:1.02rem}
#root .pv3-ch-t > span:not(.pv3-badge){font-size:.8rem;color:var(--ink3)}
#root .pv3-nowtag{font-style:normal;font-weight:700;color:var(--acc7)}
#root .pv3-ch-go{color:var(--ink3);transition:transform .2s}
#root .pv3-ch.is-open .pv3-ch-go{transform:rotate(180deg)}
#root .pv3-ch.is-soon{opacity:.62;box-shadow:none;background:#fdfbf8;border:1px solid var(--line)}
#root .pv3-ch.is-soon .pv3-ch-h{cursor:default}
#root .pv3-soon{font-size:.78rem;font-weight:600;color:var(--ink3);background:#f4efe8;border-radius:999px;padding:3px 10px}
#root .pv3-ring{width:28px;height:28px;flex:none}
#root .pv3-ring-bg{fill:none;stroke:#efe8de;stroke-width:3}
#root .pv3-ring-fg{fill:none;stroke:var(--acc);stroke-width:3;stroke-linecap:round}
#root .pv3-badge{align-self:flex-start;margin-top:4px;flex:none;font-size:.75rem;font-weight:700;border-radius:999px;padding:4px 10px;white-space:nowrap}
#root .pv3-badge.is-l1{background:#fff;color:var(--acc7);border:1px solid #fdba74}
#root .pv3-badge.is-l2{background:var(--acc1);color:#9a3412}
#root .pv3-badge.is-l3{background:#1f1d1a;color:#fdba74}
#root .pv3-refresh{margin:-4px 14px 10px;font-size:.8rem;color:var(--warn);background:var(--warn0);border-radius:10px;padding:6px 10px}
#root .pv3-lessons{display:flex;flex-direction:column;padding:0 10px 10px}
#root .pv3-lesson{display:flex;align-items:center;gap:12px;min-height:48px;padding:6px 6px;border:0;border-top:1px solid #f3ede4;background:none;text-align:right;cursor:pointer;border-radius:12px}
@media (hover:hover){#root .pv3-lesson:hover{background:#fdf8f2}}
#root .pv3-lesson-n{display:grid;place-items:center;width:28px;height:28px;flex:none;border-radius:50%;background:#f4efe8;font-size:.82rem;font-weight:700;color:var(--ink2)}
#root .pv3-lesson-n .pv3-ic{width:15px;height:15px}
#root .pv3-lesson.is-done .pv3-lesson-n{background:#e3f1e6;color:var(--ok)}
#root .pv3-lesson.is-done .pv3-lesson-t{color:var(--ink3)}
#root .pv3-lesson.is-next .pv3-lesson-n{background:var(--acc);color:#fff}
#root .pv3-lesson.is-next .pv3-lesson-t{font-weight:700}
#root .pv3-lesson-t{flex:1;display:flex;flex-direction:column;font-size:.95rem}
#root .pv3-lesson-t small{font-size:.76rem;color:var(--ink3);font-weight:400}
#root .pv3-lesson.is-exam .pv3-lesson-t,#root .pv3-lesson.is-master .pv3-lesson-t{color:var(--acc7);font-weight:700}

/* ── lesson top ── */
#root .pv3-top{position:sticky;top:0;z-index:40;margin:0 -16px;padding:8px 16px 6px;background:#faf7f2}
#root .pv3-top::after{content:'';position:absolute;inset-inline:0;top:100%;height:10px;background:linear-gradient(#faf7f2,rgb(250 247 242/0));pointer-events:none}
#root .pv3-bar{display:flex;align-items:center;gap:10px;padding:6px 8px;background:var(--card);border-radius:22px;box-shadow:0 1px 2px rgb(28 27 25/.05),0 6px 18px -12px rgb(28 27 25/.18)}
#root .pv3-back{display:grid;place-items:center;width:40px;height:40px;flex:none;border-radius:50%;border:0;background:#f4efe8;cursor:pointer}
#root .pv3-bar-t{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2}
#root .pv3-bar-t b{font-size:.94rem;line-height:1.2;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#root .pv3-bar-t span{font-size:.75rem;color:var(--ink3)}
#root .pv3-bar .pv3-box{width:40px;height:40px}
#root .pv3-box.is-word{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:auto;min-width:56px;height:44px;padding:2px 10px;border-radius:16px}
#root .pv3-bar .pv3-box.is-word{width:auto;height:44px}
#root .pv3-box.is-word .pv3-ic{width:17px;height:17px}
#root .pv3-box.is-word span{font-size:.66rem;font-weight:700;line-height:1;color:#fde7cf}
#root .pv3-steps{display:flex;align-items:center;justify-content:center;gap:4px;margin-top:6px}
#root .pv3-step{display:inline-flex;align-items:center;gap:4px;min-height:32px;padding:0 12px;border-radius:999px;border:0;background:#efe9e1;color:var(--ink3);font-size:.8rem;font-weight:600;cursor:pointer}
#root .pv3-step .pv3-ic{width:14px;height:14px}
#root .pv3-step.is-done{background:#e3f1e6;color:var(--ok)}
#root .pv3-step.is-on{background:var(--acc);color:#fff;box-shadow:0 4px 12px -6px var(--acc)}
#root .pv3-step-line{width:14px;height:2px;border-radius:2px;background:#e6ddd1}
#root .pv3-step-line.is-done{background:#b7dcc0}
#root .pv3-skip{display:block;margin:0 auto 2px;min-height:32px;padding:0 14px;border:0;background:none;color:var(--acc7);font-size:.85rem;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
#root .pv3-pill-label{display:table;margin:8px 0 8px auto;padding:5px 12px;border-radius:999px;background:#1f1d1a;color:#fff;font-size:.8rem;font-weight:700}

/* ── the board ── */
#root .pv3-screen{min-height:100dvh;display:flex;flex-direction:column}
#root .pv3-board{flex:1;display:flex;flex-direction:column;gap:8px;padding-top:2px}
#root .pv3-given{background:var(--card);border-radius:20px;padding:10px 14px;box-shadow:0 1px 2px rgb(28 27 25/.05),0 6px 18px -12px rgb(28 27 25/.14)}
#root .pv3-given p{margin:0}
#root .pv3-given-t{font-size:.95rem;color:var(--ink2)}
#root .pv3-goal{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:8px!important;font-size:1.15rem;font-weight:800}
#root .pv3-goal.is-part{display:block;font-size:1rem;margin-top:6px!important;line-height:1.7}
#root .pv3-goal.is-part .pv3-tag{margin-inline-end:8px}
#root .pv3-goal-c{font-weight:800}
#root .pv3-tag{display:inline-flex;align-items:center;flex:none;padding:2px 9px;margin-inline-end:6px;border-radius:999px;font-size:.74rem;font-weight:700;vertical-align:1px}
#root .pv3-tag.is-given{background:#e6f3e8;color:#166534}
#root .pv3-tag.is-goal{background:var(--acc1);color:var(--acc7);margin-inline-end:0}
#root .pv3-dir{display:table;margin:8px 0 0!important;padding:4px 12px;border-radius:999px;font-size:.8rem;font-weight:700}
#root .pv3-dir.is-prove{background:#e8efff;color:var(--blue)}
#root .pv3-dir.is-use{background:#f1ebff;color:#6d28d9}
#root .pv3-sentinel{height:1px;margin-top:-10px}
#root .pv3-pin{position:sticky;top:60px;z-index:39;height:0;margin:0}
#root .pv3-pin-in{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:16px;background:#fff;border:1px solid var(--line);box-shadow:0 6px 18px -10px rgb(28 27 25/.3);font-weight:800;opacity:0;transform:translateY(-6px);transition:opacity .18s,transform .18s;pointer-events:none}
#root .pv3-pin.is-on .pv3-pin-in{opacity:1;transform:none}
#root .pv3-tool{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:4px 6px 4px 12px;border:0;border-radius:22px;background:#1f1d1a;color:#f6f1ea;text-align:right;cursor:pointer;box-shadow:0 8px 20px -12px rgb(0 0 0/.5)}
#root .pv3-tool-ic{display:grid;place-items:center;width:34px;height:34px;flex:none;border-radius:50%;background:#34312c;color:#fdba74}
#root .pv3-tool-t{flex:1;min-width:0;font-size:.85rem;line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#root .pv3-tool-t b{color:#fdba74;margin-inline-end:4px}
#root .pv3-tool-t b.is-ask{color:#fb923c}
#root .pv3-tool-go{color:#a8a29a;width:18px;height:18px}
#root .pv3-stage{position:relative;border-radius:20px;border:1px solid #f1e5d4;background-color:var(--cream);background-image:radial-gradient(#ecdcc6 1px,transparent 1.2px);background-size:14px 14px;padding:4px}
#root .pv3-stage.is-small{border-radius:16px}
#root .pv3-fig{display:block;width:100%;height:auto;max-height:186px;margin:0 auto;overflow:visible}
#root .pv3-fig.is-compact{max-height:150px}
#root .pv3-sg{stroke:#1c1b19;stroke-width:2.4;stroke-linecap:round}
#root .pv3-sg.is-sel{stroke:var(--acc);stroke-width:3.6}
#root .pv3-halo{stroke:#fb923c;stroke-width:10;stroke-linecap:round;opacity:.32}
#root .pv3-halo-ang{fill:#fb923c;opacity:.28}
#root .pv3-sel-ang{fill:var(--acc);opacity:.38}
#root .pv3-arc-quiet{fill:none;stroke:#cdbfae;stroke-width:1.6;stroke-dasharray:2 3}
#root .pv3-tint{stroke:none;animation:pv3-in .45s ease-out both}
#root .pv3-tint1{fill:#fde3c6;opacity:.85}
#root .pv3-tint2{fill:#dbe8fb;opacity:.85}
#root .pv3-focus-tri{fill:#fb923c;opacity:.16}
#root .pv3-mk{fill:none;stroke:var(--acc);stroke-width:2.3;stroke-linecap:round;animation:pv3-in .35s ease-out both}
#root .pv3-mk.is-given{stroke:var(--acc7)}
#root .pv3-lb{font-size:15px;font-weight:800;fill:#1c1b19;text-anchor:middle;font-family:var(--font);paint-order:stroke;stroke:var(--cream);stroke-width:3px}
#root .pv3-lb.is-sel{fill:var(--acc)}
#root .pv3-dot{fill:#fff;stroke:var(--acc7);stroke-width:1.6}
#root .pv3-dot.is-sel{fill:var(--acc)}
#root .pv3-hit{fill:transparent;stroke:transparent;stroke-linecap:round;cursor:pointer;pointer-events:all;-webkit-tap-highlight-color:transparent}
#root .pv3-hit:focus-visible{outline:none;stroke:rgb(234 88 12/.35)}
#root .pv3-hit-all{fill:transparent;stroke:none;cursor:pointer;pointer-events:all;-webkit-tap-highlight-color:transparent}
#root .pv3-mk-dim{fill:none;stroke-width:1.3;opacity:.75}
@keyframes pv3-in{from{opacity:0}to{opacity:1}}
#root .pv3-now{margin:0;padding:0 4px;font-size:.92rem;color:var(--ink2)}
#root .pv3-now b{color:var(--ink)}
#root .pv3-plan{margin:-4px 0 0;padding:6px 12px;border-radius:12px;background:#f6f1ea;font-size:.85rem;color:var(--ink2)}
#root .pv3-plan span:first-child{font-weight:700;color:var(--ink)}
#root .pv3-table{display:flex;flex-direction:column;gap:2px;background:var(--card);border-radius:20px;padding:6px;box-shadow:0 1px 2px rgb(28 27 25/.05),0 6px 18px -12px rgb(28 27 25/.14)}
#root .pv3-stage-t{margin:4px 8px 0;font-size:.78rem;font-weight:800;color:var(--acc7)}
#root .pv3-fold{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:4px 10px;border:0;border-radius:14px;background:#f1f8f2;color:var(--ok);cursor:pointer;text-align:right}
#root .pv3-fold b{color:var(--ok)}
#root .pv3-fold .pv3-ic{width:16px;height:16px}
#root .pv3-fold-sep{color:var(--ink3);font-weight:700}
#root .pv3-fold .pv3-m{color:var(--ink2);font-weight:600}
/* check 3 g9d #5, fix-list 32: a long claim / step wraps at its spaces instead of running under the reason chip */
#root .pv3-claim .pv3-m{white-space:normal}
#root .pv3-tok{white-space:nowrap}
#root .pv3-claim{overflow:visible}
#root .pv3-row{scroll-margin-top:calc(var(--pv3-top,100px) + 56px);scroll-margin-bottom:calc(var(--pv3-thumb,140px) + 16px);display:grid;grid-template-columns:28px minmax(0,1fr) auto;align-items:center;gap:8px;min-height:42px;padding:4px 8px;border-radius:14px}
#root .pv3-row.is-active{background:#fff3e6}
#root .pv3-row.is-strip:not(.is-active){background:#f8f5f0}
#root .pv3-n{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#f1ece5;font-size:.8rem;font-weight:700;color:var(--ink2)}
#root .pv3-row.is-active .pv3-n{background:var(--acc);color:#fff}
#root .pv3-claim{font-size:1.02rem;font-weight:700;min-width:0;overflow-wrap:anywhere}
#root .pv3-row:not(.is-done):not(.is-active) .pv3-claim{color:var(--ink3)}
#root .pv3-reason{justify-self:end}
#root .pv3-rchip{display:inline-flex;align-items:center;min-height:30px;max-width:150px;padding:2px 10px;border-radius:999px;border:0;background:#eef5ee;color:#166534;font-size:.76rem;font-weight:700;line-height:1.15;text-align:center;cursor:pointer}
#root .pv3-rchip.is-static{cursor:default;background:var(--acc);color:#fff}
#root .pv3-row.is-shown .pv3-rchip{background:#f1ece5;color:var(--ink2)}
#root .pv3-q{display:grid;place-items:center;width:34px;height:26px;border-radius:999px;border:1.5px dashed #d8cdbf;color:var(--ink3);font-size:.8rem;font-weight:700}
#root .pv3-blank{display:inline-block;width:86px;height:10px;border-radius:6px;background:#efe9e1;vertical-align:middle}
#root .pv3-ph{display:block;height:9px;border-radius:6px;background:#f0ebe4}
#root .pv3-row .pv3-ph.is-short{width:52px;justify-self:end}
#root .pv3-row.is-empty{opacity:.9}
#root .pv3-ch-h{scroll-margin-top:84px}
#root .pv3-strip,#root .pv3-help,#root .pv3-help-wrap{scroll-margin-top:calc(var(--pv3-top,100px) + 56px);scroll-margin-bottom:calc(var(--pv3-thumb,140px) + 16px)}
#root .pv3-strip{padding:10px 14px;border-radius:16px;background:var(--ok0);border:1px solid var(--okl)}
#root .pv3-strip p{margin:0}
#root .pv3-strip-h{font-size:.85rem;color:#14532d}
#root .pv3-strip-w{margin-top:4px!important;font-size:.88rem;line-height:1.5}
#root .pv3-strip-why{margin-top:6px!important;padding-top:6px;border-top:1px dashed var(--okl);font-size:.88rem}
#root .pv3-word .pv3-if{color:var(--blue)}
#root .pv3-word .pv3-then{color:var(--acc7);font-weight:600}
#root .pv3-word.is-small{font-size:.85rem}
/* hint 2 in place: the card's wording + its small drawing, under the table */
#root .pv3-help{padding:10px 14px 8px;border-radius:16px;background:#fff;border:1.5px solid #fdba74;box-shadow:0 6px 18px -12px rgb(28 27 25/.2);animation:pv3-in .25s ease-out both}
#root .pv3-help p{margin:0}
#root .pv3-help-h{display:flex;align-items:center;gap:8px}
#root .pv3-help-h p{flex:1;font-size:.92rem}
#root .pv3-help-k{color:var(--acc7)}
#root .pv3-help-x{display:grid;place-items:center;width:40px;height:40px;flex:none;border-radius:50%;border:0;background:#f4efe8;cursor:pointer}
#root .pv3-help-x .pv3-ic{width:16px;height:16px}
#root .pv3-help-w{margin-top:4px!important;font-size:.9rem;line-height:1.5}
#root .pv3-help-fig{margin-top:6px;border-radius:12px;background:var(--cream)}
#root .pv3-help-fig .pv3-fig{max-height:110px}
#root .pv3-help .pv3-link{display:block;margin:2px 0 0 auto}
#root .pv3-given.is-lit{box-shadow:0 0 0 2px #fdba74,0 6px 18px -12px rgb(28 27 25/.14)}
#root mark.pv3-lit{background:#ffedd5;color:inherit;border-radius:6px;padding:0 3px}
#root .pv3-fb{padding:10px 14px;border-radius:16px;font-size:.92rem;animation:pv3-in .25s ease-out both}
#root .pv3-fb p{margin:0}
#root .pv3-fb.is-ok{background:var(--ok0);border:1px solid var(--okl);color:#14532d}
#root .pv3-fb.is-warn{background:var(--warn0);border:1px solid var(--warnl);color:var(--warn)}
#root .pv3-fb.is-info{background:#f6f2ec;border:1px solid var(--line);color:var(--ink)}
#root .pv3-fb-why{margin-top:4px!important;font-size:.86rem;opacity:.9}

/* ── thumb zone ── */
#root .pv3-thumb{position:sticky;bottom:0;z-index:20;margin-top:auto!important;display:flex;flex-direction:column;gap:10px;margin:4px -16px 0;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(rgb(250 247 242/0),#faf7f2 16px);}
#root .pv3-thumb.is-course{margin-top:12px}
#root .pv3-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
#root .pv3-chips.is-kinds{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
#root .pv3-chips.is-plan{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr))}
#root .pv3-chips.is-plan.is-long{grid-template-columns:repeat(2,minmax(0,1fr))}
#root .pv3-chips.is-plan .pv3-chip,#root .pv3-chips.is-two .pv3-chip{padding:4px 8px;line-height:1.2;text-align:center}
#root .pv3-chips.is-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
#root .pv3-chip{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:4px 14px;border-radius:999px;border:1.5px solid var(--line);background:#fff;font-size:.92rem;font-weight:700;cursor:pointer;box-shadow:0 1px 2px rgb(28 27 25/.05)}
@media (hover:hover){#root .pv3-chip:hover{border-color:#fdba74}#root .pv3-opt:hover{border-color:#fdba74}#root .pv3-rpick:hover{border-color:#fdba74;background:#fffaf4}}
#root .pv3-chip.is-on{background:var(--acc1);border-color:var(--acc);color:#9a3412}
#root .pv3-chip.is-math{font-size:1rem}
#root .pv3-chip.is-self small{font-weight:500;color:var(--ink3);font-size:.72rem}
#root .pv3-build{display:flex;flex-direction:column;gap:8px}
#root .pv3-build-l{align-self:center;font-size:.85rem;color:var(--ink2)}
#root .pv3-preview{display:flex;align-items:center;flex-wrap:wrap;gap:8px;justify-content:center;min-height:44px;padding:4px 10px;border-radius:14px;background:#fff;border:1px dashed var(--line)}
#root .pv3-preview-c{font-size:1.1rem;font-weight:800;direction:rtl}
#root .pv3-link{min-height:40px;padding:0 8px;border:0;background:none;color:var(--acc7);font-size:.85rem;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
#root .pv3-link.is-center{align-self:center}
#root .pv3-foot{display:flex;align-items:center;gap:10px}
#root .pv3-hint{display:inline-flex;align-items:center;gap:6px;flex:none;min-height:52px;padding:0 16px;border-radius:999px;border:1.5px solid var(--line);background:#fff;font-weight:700;font-size:.92rem;cursor:pointer;box-shadow:0 1px 2px rgb(28 27 25/.05)}
#root .pv3-hint .pv3-ic{color:var(--acc);width:18px;height:18px}
#root .pv3-hint:disabled{opacity:.45;cursor:default}
#root .pv3-main{display:flex;align-items:center;justify-content:space-between;gap:10px;flex:1;min-height:54px;padding:0 8px 0 20px;border:0;border-radius:999px;background:var(--acc);color:#fff;font-weight:800;font-size:1rem;cursor:pointer;box-shadow:0 10px 22px -12px var(--acc)}
#root .pv3-main span{flex:1;text-align:center}
#root .pv3-main-t{display:flex;flex-direction:column;min-width:0;line-height:1.2}
#root .pv3-main-t small{font-weight:500;font-size:.82rem;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#root .pv3-main .pv3-ic{display:grid;width:38px;height:38px;padding:9px;border-radius:50%;background:rgb(255 255 255/.18)}
#root .pv3-main.is-soft{background:#fff;color:var(--acc7);border:1.5px solid #fdba74;box-shadow:none;padding:0 20px}
#root .pv3-ask{display:flex;flex-direction:column;gap:8px}
#root .pv3-ask-q{margin:0;text-align:center;font-weight:800;font-size:.98rem}
#root .pv3-opts{display:flex;flex-direction:column;gap:8px}
#root .pv3-opt{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;min-height:52px;padding:8px 16px;border-radius:18px;border:1.5px solid transparent;background:#f3ede5;text-align:right;cursor:pointer}
#root .pv3-opt b{font-size:.98rem}
#root .pv3-opt span{font-size:.8rem;color:var(--ink2)}
#root .pv3-opt.is-right{background:var(--ok0);border-color:#86c79a}
#root .pv3-opt.is-wrong{background:var(--warn0);border-color:var(--warnl)}
#root .pv3-opt:disabled{opacity:.55;cursor:default}

/* ── question (Pick) ── */
#root .pv3-pick{flex:1;display:flex;flex-direction:column;gap:10px;padding-top:4px}
#root .pv3-pick.is-nofig{flex:0 0 auto}
#root .pv3-pick.is-nofig .pv3-thumb{position:static;margin-top:4px!important;background:none}
#root .pv3-given.is-q{padding:14px}
#root .pv3-q-title{margin:0 0 4px;font-size:1.05rem;font-weight:800}
#root .pv3-q-text{font-size:1rem;color:var(--ink)}
#root .pv3-counter{padding:10px;border-radius:18px;background:#fff;border:1px solid var(--line)}
#root .pv3-counter-t{margin:0 0 6px;font-size:.88rem}

/* ── end cards, the notebook page ── */
#root .pv3-endcard{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;margin:18px 0 6px;padding:22px 18px;background:#fff;border-radius:24px;box-shadow:0 1px 2px rgb(28 27 25/.05),0 10px 28px -16px rgb(28 27 25/.2)}
#root .pv3-endcard h2{margin:4px 0 0;font-size:1.3rem;font-weight:800}
#root .pv3-endcard p{margin:0;color:var(--ink2)}
#root .pv3-endcard-ic{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:#e3f1e6;color:var(--ok)}
#root .pv3-endcard-ic .pv3-ic{width:28px;height:28px}
#root .pv3-endcard-ic.is-pen,#root .pv3-endcard-ic.is-lock{background:var(--acc1);color:var(--acc7)}
#root .pv3-parts{display:flex;gap:8px}
#root .pv3-part-ok{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;background:#e3f1e6;color:var(--ok);font-weight:700;font-size:.85rem}
#root .pv3-part-ok .pv3-ic{width:15px;height:15px}
#root .pv3-note{margin-top:6px;padding:16px 14px;background:#fff;border-radius:20px;box-shadow:0 1px 2px rgb(28 27 25/.05),0 10px 28px -16px rgb(28 27 25/.2)}
#root .pv3-note-t{margin:0 0 8px;font-size:1.15rem;font-weight:800}
#root .pv3-note-g{margin:0 0 6px;font-size:.95rem}
#root .pv3-note-stage + .pv3-note-stage{margin-top:12px}
#root .pv3-note-tb{width:100%;border-collapse:collapse;font-size:.92rem;background:#fff}
#root .pv3-note-tb th{padding:6px 8px;border-bottom:2px solid #e9e1d5;font-size:.8rem;color:var(--ink3);text-align:right}
#root .pv3-note-tb td{padding:8px;border-bottom:1px solid #f1ebe2;vertical-align:top}
#root .pv3-note-tb td:first-child{width:42%;font-weight:700;font-size:1rem}
#root .pv3-note-full{display:block;margin-top:2px;font-size:.78rem;color:var(--ink2);line-height:1.4}
#root .pv3-note-tip{margin:10px 0 0;font-size:.82rem;color:var(--ink3)}

/* ── sheets ── */
#root .pv3-sheet-bg{position:fixed;inset:0;z-index:70;display:flex;align-items:flex-end;justify-content:center;background:rgb(28 27 25/.38);animation:pv3-in .2s ease-out both}
#root .pv3-sheet{display:flex;flex-direction:column;width:100%;max-width:560px;max-height:88dvh;background:#faf7f2;border-radius:24px 24px 0 0;box-shadow:0 -10px 40px -10px rgb(0 0 0/.3);animation:pv3-up .28s cubic-bezier(.23,1,.32,1) both}
@keyframes pv3-up{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}
#root .pv3-sheet-h{display:flex;align-items:center;gap:10px;padding:14px 16px 10px;border-bottom:1px solid var(--line)}
#root .pv3-sheet-h > div{flex:1;min-width:0}
#root .pv3-sheet-ic{display:grid;place-items:center;width:40px;height:40px;border-radius:14px;background:#1f1d1a;color:#fdba74}
#root .pv3-sheet-t{margin:0;font-size:1.1rem;font-weight:800}
#root .pv3-sheet-s{margin:0;font-size:.82rem;color:var(--ink3)}
#root .pv3-x{display:grid;place-items:center;width:44px;height:44px;flex:none;border-radius:50%;border:0;background:#efe9e1;cursor:pointer}
#root .pv3-sheet-b{overflow:auto;padding:12px 16px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}
#root .pv3-quiz-go{min-height:48px;border-radius:999px;border:1.5px solid #fdba74;background:#fff;color:var(--acc7);font-weight:800;cursor:pointer}
#root .pv3-quiz-end{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:12px}
#root .pv3-quiz-n{font-size:1.6rem;font-weight:800;margin:0}
#root .pv3-group{display:flex;flex-direction:column;gap:8px}
#root .pv3-group-t{margin:4px 2px 0;font-size:.8rem;font-weight:800;color:var(--acc7)}
#root .pv3-entry{background:#fff;border-radius:18px;box-shadow:0 1px 2px rgb(28 27 25/.05)}
#root .pv3-entry-h{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:8px 12px;border:0;background:none;text-align:right;cursor:pointer;border-radius:18px}
#root .pv3-entry-ic{display:grid;place-items:center;width:36px;height:36px;flex:none;border-radius:12px;background:var(--acc0);color:var(--acc7)}
#root .pv3-entry-tx{flex:1;min-width:0;display:flex;flex-direction:column}
#root .pv3-entry-tx b{font-size:.98rem}
#root .pv3-entry-tx span{font-size:.82rem;color:var(--ink2)}
#root .pv3-entry-go{color:var(--ink3);transition:transform .2s}
#root .pv3-entry.is-open .pv3-entry-go{transform:rotate(180deg)}
#root .pv3-card{display:flex;flex-direction:column;gap:10px;padding:0 12px 14px}
#root .pv3-card p{margin:0}
#root .pv3-card-k{display:block;margin-bottom:2px;font-size:.72rem;font-weight:800;color:var(--ink3)}
#root .pv3-card-plain{font-weight:700}
#root .pv3-card-full{padding:10px 12px;border-radius:14px;background:#faf6f0;font-size:.9rem;line-height:1.55}
#root .pv3-card-when{font-size:.88rem}
#root .pv3-card-ex{display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-weight:800}
#root .pv3-card-ex .pv3-card-k{width:100%}
#root .pv3-pair{display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:20px;background:#f3ede5}
#root .pv3-pair-t{margin:0 4px;font-size:.74rem;font-weight:800;color:var(--ink3)}
#root .pv3-pair-b{display:grid;gap:6px}
@media (min-width:700px){#root .pv3-pair-b{grid-template-columns:1fr 1fr;align-items:start}}
#root .pv3-pair-c{position:relative}
#root .pv3-pair-k{position:absolute;top:-6px;inset-inline-end:12px;z-index:1;padding:1px 8px;border-radius:999px;background:#1f1d1a;color:#fdba74;font-size:.68rem;font-weight:800}
#root .pv3-older-h{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;padding:0 14px;border-radius:16px;border:1px dashed var(--line);background:#fff;font-weight:700;cursor:pointer}
#root .pv3-sheet-note{margin:4px 2px 0;font-size:.78rem;color:var(--ink3)}
#root .pv3-shape-cols{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#root .pv3-shape-col{padding:10px;border-radius:14px;font-size:.84rem}
#root .pv3-shape-col ul{margin:4px 0 0;padding-inline-start:16px}
#root .pv3-shape-col li{margin:3px 0}
#root .pv3-shape-col.is-if{background:#eef3ff}
#root .pv3-shape-col.is-then{background:var(--acc0)}
#root .pv3-shape-h{font-weight:800;margin:0}
#root .pv3-shape-col.is-if .pv3-shape-h{color:var(--blue)}
#root .pv3-shape-col.is-then .pv3-shape-h{color:var(--acc7)}
#root .pv3-sheet.is-reasons{max-height:78dvh}
#root .pv3-rgroup-t{margin:0 2px 6px;font-size:.78rem;font-weight:800;color:var(--ink3)}
#root .pv3-rgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#root .pv3-rpick{min-height:48px;padding:6px 10px;border-radius:14px;border:1.5px solid var(--line);background:#fff;font-weight:700;font-size:.88rem;line-height:1.25;cursor:pointer}

/* ── a question-only lesson: the explanation cards ── */
#root .pv3-intro{flex:1;display:flex;flex-direction:column;gap:10px;padding-top:4px}
#root .pv3-icard{padding:16px 16px 14px;background:var(--card);border-radius:20px;box-shadow:0 1px 2px rgb(28 27 25/.05),0 6px 18px -12px rgb(28 27 25/.14);animation:pv3-in .25s ease-out both}
#root .pv3-icard-t{margin:0 0 8px;font-size:1.15rem;font-weight:800;line-height:1.3}
#root .pv3-icard-p{margin:0;font-size:1rem;line-height:1.6;color:var(--ink2)}
#root .pv3-icard-p + .pv3-icard-p{margin-top:8px}
#root .pv3-icard-p b{color:var(--ink)}
#root .pv3-badge.is-done{display:inline-flex;align-items:center;gap:4px;background:#e3f1e6;color:var(--ok)}
#root .pv3-badge.is-done .pv3-ic{width:13px;height:13px}

/* ── a calculation question: numbers on the drawing, the answer field ── */
#root .pv3-val text{font-size:13px;font-weight:800;fill:var(--ink2);text-anchor:middle;font-family:var(--font);paint-order:stroke;stroke:var(--cream);stroke-width:3px;direction:ltr;unicode-bidi:isolate}
#root .pv3-val-arc{fill:none;stroke:#8a857c;stroke-width:1.6;stroke-linecap:round}
#root .pv3-val.is-ask text{fill:var(--acc);font-size:15px}
#root .pv3-val.is-ask .pv3-val-arc{stroke:var(--acc);stroke-width:2.2}
#root .pv3-before{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:6px!important;font-size:.88rem;color:var(--ok)}
#root .pv3-before .pv3-ic{width:15px;height:15px}
#root .pv3-before b{color:var(--ok)}
#root .pv3-steps-tb .pv3-claim{font-weight:600;font-size:.98rem}
#root .pv3-steps-tb .pv3-row{grid-template-columns:28px minmax(0,1fr) auto}
#root .pv3-steps-tb .pv3-reason:empty{display:none}
#root .pv3-steps-tb .pv3-row:has(.pv3-reason:empty){grid-template-columns:28px minmax(0,1fr)}
#root .pv3-steps-tb .pv3-rchip{max-width:96px;font-size:.7rem}
#root .pv3-answer{display:flex;align-items:center;justify-content:center;gap:10px;margin:0}
#root .pv3-answer-l{font-size:1.15rem;font-weight:800;white-space:nowrap}
#root .pv3-answer-box{display:flex;align-items:center;gap:4px;flex:1;max-width:220px;min-height:56px;padding:0 14px;border-radius:18px;border:2px solid #fdba74;background:#fff;box-shadow:0 1px 2px rgb(28 27 25/.05)}
#root .pv3-answer-box:focus-within{border-color:var(--acc);box-shadow:0 0 0 3px rgb(234 88 12/.15)}
#root .pv3-answer-in{flex:1;min-width:0;width:100%;height:52px;border:0;outline:none;background:transparent;font:inherit;font-size:1.6rem;font-weight:800;text-align:center;color:var(--ink);font-variant-numeric:tabular-nums}
#root .pv3-answer-in::placeholder{color:#d6cbbd}
#root .pv3-answer-u{font-size:1.5rem;font-weight:800;color:var(--ink2)}
#root .pv3-main:disabled{opacity:.5;cursor:default;box-shadow:none}

/* ── desktop: the drawing beside the proof (slide 16), the course stays one column ── */
@media (min-width:900px){
  #root .pv3{max-width:600px}
  #root .pv3-fig.is-compact{max-height:190px}
}
@media (min-width:1000px){
  #root .pv3.pv3-in{max-width:1120px}
  /* the drawing spans the rows; the last row is the only flexible one, so the rows on the left keep their own heights */
  #root .pv3-in .pv3-board:not(.is-end){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);grid-template-rows:repeat(13,auto) minmax(0,1fr);column-gap:28px;row-gap:10px;align-items:start;align-content:start}
  #root .pv3-in .pv3-board > *{grid-column:1}
  #root .pv3-in .pv3-board > .pv3-stage{grid-column:2;grid-row:1 / span 14;position:sticky;top:120px;padding:16px}
  #root .pv3-in .pv3-board .pv3-fig{max-height:min(520px,calc(100dvh - 170px))}
  #root .pv3-in .pv3-board.is-end,#root .pv3-in .pv3-pick,#root .pv3-in .pv3-intro,#root .pv3-in .pv3-endcard,#root .pv3-in .pv3-skip,#root .pv3-in .pv3-pill-label,#root .pv3-in .pv3-screen > .pv3-thumb{max-width:600px;margin-inline:auto;width:100%}
  #root .pv3-in .pv3-pin{display:none}
}
@media (max-width:360px){
  #root .pv3-chips.is-kinds{grid-template-columns:repeat(2,minmax(0,1fr))}
  #root .pv3-rchip{max-width:118px}
}
@media (prefers-reduced-motion:reduce){
  #root .pv3 *{animation:none!important;transition:none!important}
}

/* fix round 2 */
#root .pv3-row.is-carry{opacity:.8;background:#f7f3ec}
#root .pv3-row.is-carry .pv3-rchip{background:#ece6dc;color:var(--ink2)}
#root .pv3-note-tb tr.is-carry td{color:var(--ink2);font-style:normal;background:#faf7f2}
#root .pv3-note-work{display:block;margin-top:3px;font-size:.8rem;font-weight:500;color:var(--ink2);line-height:1.45}
/* the work line is a row of its own across both columns (check 3 re-check: the chain
   "∢KNM = ∢KLN + ∢LKN = 30° + 45° = 75°" in the claim cell squeezed the reasons to one word per line) */
#root .pv3-note-tb tr.is-work td{padding-top:0;border-bottom:1px solid #f1ebe2}
#root .pv3-note-tb tr.has-work td{border-bottom:0}
#root .pv3-shape-note{margin:8px 0 0;font-size:.8rem;color:var(--ink2)}
#root .pv3-val .pv3-mk-dim{stroke:#8a857c;fill:none;stroke-width:1.2}
#root .pv3-draft{font-size:1.1rem;font-weight:800;letter-spacing:.02em}
/* the site's phone keypad (Keypad.jsx) is open: the calculation's answer, feedback and "בודקים" sit above it */
html.kp-open #root .pv3-calc-thumb{bottom:var(--kp-h,0px)}
`;
export default css;
