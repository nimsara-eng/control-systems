/* App shell: hash router, home, learn, practice and exam-kit views. */
(function (root) {
  'use strict';
  const CSD = root.CSD, M = CSD.M, ui = CSD.ui, S = ui.store, esc = ui.esc;
  const main = document.getElementById('main');
  const units = CSD.units.slice().sort((a, b) => a.n - b.n);
  const allLessons = [];
  units.forEach((u) => u.lessons.forEach((l, i) => allLessons.push({ ...l, unit: u, idx: i })));
  const lessonById = Object.fromEntries(allLessons.map((l) => [l.id, l]));

  const labList = [
    { id: 'lab-step', t: 'Step response', d: 'ζ, ωn, extra poles and zeros; formulas against the real response.', u: 2 },
    { id: 'lab-routh', t: 'Routh–Hurwitz', d: 'Tables with ε and auxiliary rows; stable range of K.', u: 2 },
    { id: 'lab-rlocus', t: 'Root locus', d: 'Locus, all eight rules with numbers, K slider, ζ line.', u: 4 },
    { id: 'lab-bode', t: 'Bode plot', d: 'Exact vs asymptotes, margins, corner table, delay.', u: 5 },
    { id: 'lab-pid', t: 'PID tuning', d: 'Gains, disturbance, control effort, Ziegler–Nichols.', u: 3 },
    { id: 'lab-lead', t: 'Compensator design', d: 'Lead and lag, Bode and root locus, step by step.', u: 5 },
    { id: 'lab-tf', t: 'Transfer-function calculator', d: 'Series, parallel, feedback, partial fractions, ess.', u: 1 },
    { id: 'lab-ss', t: 'State space', d: 'A, B, C, D ↔ G(s), eigenvalues.', u: 1 },
  ];

  /* ---------- progress ---------- */
  const isDone = (id) => !!S.get('done.' + id, false);
  function unitStats(u) {
    const done = u.lessons.filter((l) => isDone(l.id)).length;
    const q = S.get('quiz.u' + u.n, { r: 0, t: 0 });
    const d = S.get('drillU.u' + u.n, { r: 0, t: 0 });
    const lessonPart = done / u.lessons.length;
    const quizPart = q.t ? Math.min(1, q.t / 8) * (q.r / q.t) : 0;
    const drillPart = d.t ? Math.min(1, d.t / 6) * (d.r / d.t) : 0;
    const hasDrill = CSD.generators.some((g) => g.u === u.n);
    const ready = hasDrill ? 0.5 * lessonPart + 0.25 * quizPart + 0.25 * drillPart : 0.6 * lessonPart + 0.4 * quizPart;
    return { done, total: u.lessons.length, q, d, ready: Math.round(ready * 100) };
  }
  function nextLesson() { return allLessons.find((l) => !isDone(l.id)) || null; }

  /* ---------- views ---------- */
  const V = {};

  V.home = function () {
    const nl = nextLesson();
    const stats = units.map(unitStats);
    const overall = Math.round(stats.reduce((s, x) => s + x.ready, 0) / units.length);
    const ctaHtml = (nl ? `<a class="btn red" href="#${nl.id}">${isDone(allLessons[0].id) ? 'Continue' : 'Start'}: ${esc(nl.title)}</a>` : '<a class="btn red" href="#exam-questions">All lessons done: do exam questions</a>') + '<a class="btn ghost" href="#drill">Quick drill</a>';
    main.innerHTML = `
<section class="band"><div class="wrap hero">
  <div class="scope">
    <div class="scope-head"><h1>Control Systems Design</h1><span class="muted">EC5301 · every topic, lab and formula you need for the exam</span></div>
    <div class="cta cta-top">${ctaHtml}</div>
    <div class="panel scope"><p class="scope-cap">Live: the unit-step response of a second-order system. Drag ζ and ωn; overshoot depends only on ζ.</p><div id="home-scope" class="scope"></div></div>
  </div>
  <div class="strips">
    <h2>Exam readiness <span class="muted" style="font-weight:500">${overall}%</span></h2>
    ${units.map((u, i) => `<a class="strip" href="#unit-${u.n}"><span class="num">${u.n}</span><span class="t">${esc(u.title)}</span><span class="pct">${stats[i].ready}%</span><span class="s">${u.lo} · ${stats[i].done}/${stats[i].total} lessons${stats[i].q.t ? ` · quiz ${stats[i].q.r}/${stats[i].q.t}` : ''}</span><span class="meter${stats[i].ready < 40 ? ' red' : ''}"><i style="width:${stats[i].ready}%"></i></span></a>`).join('')}
    <div class="cta">${ctaHtml}</div>
  </div>
</div></section>
<section class="band" style="background:var(--panel)"><div class="wrap grid2">
  <div>
    <h2>How the module is marked</h2>
    <div class="weights">
      <div class="wrow"><span>End-semester written exam</span><span class="bar"><i class="red" style="width:100%"></i></span><b>60%</b></div>
      <div class="wrow"><span>In-class tests / take-home</span><span class="bar"><i style="width:33.3%"></i></span><b>20%</b></div>
      <div class="wrow"><span>Laboratory experiments</span><span class="bar"><i style="width:33.3%"></i></span><b>20%</b></div>
    </div>
    <p class="small" style="margin-top:14px">To pass you need at least 14/40 in continuous assessment, 21/60 in the final exam and 40% overall. To sit the exam: 80% attendance and every lab completed. An A needs high marks in <b>both</b> parts — use the <a href="#plan">grade calculator</a> to see what the final paper must give you.</p>
  </div>
  <div>
    <h2>Use the app in this order</h2>
    <ol class="steps">
      <li><div><b>Learn</b> one lesson, then try its example before opening the solution.</div></li>
      <li><div><b>Lab</b>: change the numbers until the idea feels obvious.</div></li>
      <li><div><b>Practice</b>: concept quiz, endless numerical drills and flashcards.</div></li>
      <li><div><b>Exam kit</b>: exam-style questions with marks, the formula sheet and the 21-day plan.</div></li>
    </ol>
  </div>
</div></section>
<section class="band"><div class="wrap">
  <h2>Labs</h2>
  <div class="cards-row">${labList.map((l) => `<a class="tile" href="#${l.id}"><span class="tag">Unit ${l.u}</span><h3>${esc(l.t)}</h3><p>${esc(l.d)}</p></a>`).join('')}</div>
</div></section>`;
    CSD.mountScope(main.querySelector('#home-scope'));
  };

  V.learn = function () {
    main.innerHTML = `<section class="band"><div class="wrap">
<div class="page-head"><h1>Learn</h1><p>Six units that follow the module outline and its five learning outcomes. Each lesson ends with a worked example: try it first, then open the solution.</p></div>
<div class="grid3">${units.map((u) => { const s = unitStats(u); return `<a class="tile" href="#unit-${u.n}"><span class="tag">Unit ${u.n} · ${u.lo}</span><h3>${esc(u.title)}</h3><p>${esc(u.blurb)}</p><span class="meter${s.ready < 40 ? ' red' : ''}" style="display:block;margin-top:8px"><i style="width:${s.ready}%"></i></span><span class="small muted">${s.done}/${s.total} lessons understood</span></a>`; }).join('')}</div>
<h2 style="margin-top:36px">Learning outcomes</h2>
<div class="scroll"><table class="data"><thead><tr><th>LO</th><th style="text-align:left">After the module you can…</th><th>Unit</th></tr></thead><tbody>
<tr><td>LO-1</td><td style="text-align:left;white-space:normal">Derive transfer functions; analyse transient, steady-state response and stability</td><td>1, 2</td></tr>
<tr><td>LO-2</td><td style="text-align:left;white-space:normal">Design P, PI, PD and PID feedback controllers</td><td>3</td></tr>
<tr><td>LO-3</td><td style="text-align:left;white-space:normal">Analyse and design with the root-locus method</td><td>4</td></tr>
<tr><td>LO-4</td><td style="text-align:left;white-space:normal">Analyse and design with the frequency-response method</td><td>5</td></tr>
<tr><td>LO-5</td><td style="text-align:left;white-space:normal">Use computer-aided design software</td><td>6</td></tr>
</tbody></table></div></div></section>`;
  };

  V.unit = function (n, focusId) {
    const u = units.find((x) => x.n === n);
    if (!u) return V.notFound();
    const prev = units.find((x) => x.n === n - 1), next = units.find((x) => x.n === n + 1);
    const unitQs = CSD.quiz.filter((q) => q.u === n).length;
    main.innerHTML = `<section class="band"><div class="wrap">
<div class="crumbs"><a href="#learn">Learn</a> / Unit ${n}</div>
<div class="page-head"><h1>${esc(u.title)}</h1><p>${u.lo} · ${esc(u.blurb)}</p></div>
<div class="unit-layout"><nav class="toc" aria-label="Lessons">${u.lessons.map((l) => `<a href="#${l.id}" class="${isDone(l.id) ? 'done' : ''}" data-l="${l.id}"><span class="dot"></span>${esc(l.title)}</a>`).join('')}</nav>
<div>${u.lessons.map((l, i) => `<article class="lesson" id="L-${l.id}"><h2>${esc(l.title)}</h2>${l.html}
<div class="lesson-foot"><button class="${isDone(l.id) ? 'ghost' : ''}" data-done="${l.id}">${isDone(l.id) ? 'Understood ✓ (undo)' : 'Mark as understood'}</button>${i < u.lessons.length - 1 ? `<a href="#${u.lessons[i + 1].id}">Next: ${esc(u.lessons[i + 1].title)} →</a>` : ''}</div></article>`).join('')}
<div class="panel"><h3 style="margin-top:0">Check yourself</h3><p>${unitQs} concept questions for this unit${CSD.generators.some((g) => g.u === n) ? ' and endless numerical drills' : ''}.</p>
<div class="row"><button data-quiz="${n}">Quiz on Unit ${n}</button>${CSD.generators.some((g) => g.u === n) ? `<button class="ghost" data-drill="${n}">Drill Unit ${n}</button>` : ''}${prev ? `<a class="btn ghost" href="#unit-${prev.n}">← Unit ${prev.n}</a>` : ''}${next ? `<a class="btn ghost" href="#unit-${next.n}">Unit ${next.n} →</a>` : ''}</div></div>
</div></div></div></section>`;
    main.querySelectorAll('[data-done]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.done, v = !isDone(id);
      S.set('done.' + id, v);
      b.textContent = v ? 'Understood ✓ (undo)' : 'Mark as understood';
      b.classList.toggle('ghost', v);
      const t = main.querySelector(`.toc a[data-l="${id}"]`); if (t) t.classList.toggle('done', v);
    }));
    main.querySelectorAll('[data-quiz]').forEach((b) => b.addEventListener('click', () => { quizState.filter = +b.dataset.quiz; quizState.round = null; location.hash = 'quiz'; }));
    main.querySelectorAll('[data-drill]').forEach((b) => b.addEventListener('click', () => { drillState.filter = 'u' + b.dataset.drill; drillState.cur = null; location.hash = 'drill'; }));
    if (focusId) requestAnimationFrame(() => { const e = document.getElementById('L-' + focusId); if (e) e.scrollIntoView(); });
    if ('IntersectionObserver' in root) {
      if (lessonSpy) lessonSpy.disconnect();
      lessonSpy = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = en.target.id.slice(2);
          main.querySelectorAll('.toc a').forEach((a) => {
            const on = a.dataset.l === id;
            a.classList.toggle('here', on);
            if (on) { a.setAttribute('aria-current', 'true'); if (a.parentElement.scrollWidth > a.parentElement.clientWidth) a.parentElement.scrollTo({ left: a.offsetLeft - 8, behavior: 'smooth' }); }
            else a.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-35% 0px -60% 0px' });
      main.querySelectorAll('.lesson').forEach((l) => lessonSpy.observe(l));
    }
  };
  let lessonSpy = null;

  V.labs = function () {
    main.innerHTML = `<section class="band"><div class="wrap"><div class="page-head"><h1>Labs</h1><p>Interactive tools that compute everything the exam asks you to do by hand. Use them to check your working, not to replace it.</p></div>
<div class="cards-row">${labList.map((l) => `<a class="tile" href="#${l.id}"><span class="tag">Unit ${l.u}</span><h3>${esc(l.t)}</h3><p>${esc(l.d)}</p></a>`).join('')}</div>
<div class="panel" style="margin-top:22px"><h3 style="margin-top:0">Typing transfer functions</h3><p class="small" style="margin:0">Write polynomials in <code>s</code>: <code>s(s+1)(s+2)</code>, <code>s^2+2s+5</code>, <code>10(s+3)</code>, <code>(0.5s+1)^2</code>. A list of coefficients also works: <code>1 3 2</code> means s² + 3s + 2.</p></div></div></section>`;
  };

  V.lab = function (id) {
    const lab = CSD.labs[id];
    if (!lab) return V.notFound();
    main.innerHTML = '<section class="band"><div class="wrap" id="labwrap"></div></section>';
    try { lab.mount(main.querySelector('#labwrap')); }
    catch (e) { main.querySelector('#labwrap').innerHTML = `<p class="err">This lab hit an error: ${esc(e.message)}</p>`; }
  };

  V.practice = function () {
    const tot = ['1', '2', '3', '4', '5', '6'].reduce((a, n) => { const q = S.get('quiz.u' + n, { r: 0, t: 0 }); a.r += q.r; a.t += q.t; return a; }, { r: 0, t: 0 });
    const dr = S.get('drillAll', { r: 0, t: 0 });
    main.innerHTML = `<section class="band"><div class="wrap"><div class="page-head"><h1>Practice</h1><p>Retrieval beats re-reading. Mix all four every study day.</p></div>
<div class="cards-row">
<a class="tile" href="#quiz"><span class="tag">${CSD.quiz.length} questions</span><h3>Concept quiz</h3><p>Rounds of 10 multiple-choice questions with explanations.${tot.t ? ` So far ${tot.r}/${tot.t} correct.` : ''}</p></a>
<a class="tile" href="#drill"><span class="tag">${CSD.generators.length} problem types, never repeats</span><h3>Numerical drill</h3><p>Fresh numbers every time, checked to a tolerance, with full working.${dr.t ? ` So far ${dr.r}/${dr.t} correct.` : ''}</p></a>
<a class="tile" href="#cards"><span class="tag">${CSD.cards.length} cards</span><h3>Flashcards</h3><p>Formulas and rules with five-box spaced repetition.</p></a>
<a class="tile" href="#exam-questions"><span class="tag">${CSD.examQs.length} questions</span><h3>Exam-style questions</h3><p>Structured questions with marks; reveal the model answer one step at a time.</p></a>
</div></div></section>`;
  };

  /* ---------- concept quiz ---------- */
  const quizState = { filter: 0, round: null };
  V.quiz = function () {
    const filt = quizState.filter;
    main.innerHTML = `<section class="band"><div class="wrap" style="max-width:860px">
<div class="crumbs"><a href="#practice">Practice</a> / Concept quiz</div>
<div class="page-head"><h1>Concept quiz</h1></div>
<div class="row" style="margin-bottom:16px"><div class="seg" id="qz-f"><button data-u="0">All units</button>${units.map((u) => `<button data-u="${u.n}">Unit ${u.n}</button>`).join('')}</div></div>
<div id="qz"></div></div></section>`;
    main.querySelectorAll('#qz-f button').forEach((b) => { b.classList.toggle('on', +b.dataset.u === filt); b.addEventListener('click', () => { quizState.filter = +b.dataset.u; quizState.round = null; V.quiz(); ui.typeset(main); }); });
    if (!quizState.round) {
      const pool = CSD.quiz.map((q, i) => ({ ...q, i })).filter((q) => !filt || q.u === filt);
      quizState.round = { qs: ui.shuffle(pool).slice(0, 10), k: 0, right: 0, wrong: [] };
    }
    renderQ();
  };
  function renderQ() {
    const R = quizState.round, box = main.querySelector('#qz');
    if (R.k >= R.qs.length) {
      box.innerHTML = `<div class="qcard"><p class="muted" style="margin:0">Round complete</p><div class="score">${R.right}/${R.qs.length}</div>
<p>${R.right === R.qs.length ? 'Perfect round.' : R.right >= 8 ? 'Strong. Review the ones you missed below.' : 'Re-read the lessons linked below, then try again.'}</p>
${R.wrong.length ? `<h3 style="margin:0">Missed</h3><ul class="clean">${R.wrong.map((q) => `<li>${q.q} <a href="#unit-${q.u}">Unit ${q.u}</a></li>`).join('')}</ul>` : ''}
<div class="row"><button id="qz-again">New round</button>${R.wrong.length ? '<button class="ghost" id="qz-wrong">Retry missed</button>' : ''}</div></div>`;
      box.querySelector('#qz-again').addEventListener('click', () => { quizState.round = null; V.quiz(); ui.typeset(main); });
      const w = box.querySelector('#qz-wrong');
      if (w) w.addEventListener('click', () => { quizState.round = { qs: ui.shuffle(R.wrong), k: 0, right: 0, wrong: [] }; renderQ(); });
      ui.typeset(box);
      return;
    }
    const q = R.qs[R.k];
    const order = ui.shuffle(q.a.map((a, i) => ({ a, i })));
    box.innerHTML = `<div class="qcard"><div class="row" style="justify-content:space-between"><span class="muted small">Question ${R.k + 1} of ${R.qs.length} · Unit ${q.u}</span><span class="small"><b>${R.right}</b> correct</span></div>
<div class="qtext">${q.q}</div><div class="opts">${order.map((o) => `<button class="opt" data-i="${o.i}">${o.a}</button>`).join('')}</div><div id="qz-fb"></div></div>`;
    box.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
      if (box.querySelector('.opt.right')) return;
      const ok = +b.dataset.i === 0;
      box.querySelectorAll('.opt').forEach((x) => { if (+x.dataset.i === 0) { x.classList.add('right'); x.insertAdjacentHTML('beforeend', '<span class="mark">✓ Correct answer</span>'); } x.setAttribute('aria-disabled', 'true'); });
      if (!ok) { b.classList.add('wrong'); b.insertAdjacentHTML('beforeend', '<span class="mark">✗ Your answer</span>'); }
      if (ok) R.right++; else R.wrong.push(q);
      const st = S.get('quiz.u' + q.u, { r: 0, t: 0 });
      S.set('quiz.u' + q.u, { r: st.r + (ok ? 1 : 0), t: st.t + 1 });
      const fb = box.querySelector('#qz-fb');
      fb.innerHTML = `<div class="feedback ${ok ? 'right' : 'wrong'}" role="status"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${ok ? '' : 'The answer is ' + q.a[0] + '. '}${q.why}</div><div class="row" style="margin-top:12px"><button id="qz-next">${R.k + 1 < R.qs.length ? 'Next question' : 'See result'}</button></div>`;
      ui.typeset(fb);
      const nb = fb.querySelector('#qz-next'); nb.focus();
      nb.addEventListener('click', () => { R.k++; renderQ(); });
    }));
    ui.typeset(box);
  }

  /* ---------- numerical drill ---------- */
  const drillState = { filter: 'all', cur: null };
  V.drill = function () {
    const gens = CSD.generators;
    main.innerHTML = `<section class="band"><div class="wrap" style="max-width:900px">
<div class="crumbs"><a href="#practice">Practice</a> / Numerical drill</div>
<div class="page-head"><h1>Numerical drill</h1><p>Answers are accepted within about 1–3%. Work on paper, then type the result.</p></div>
<div class="field" style="max-width:420px;margin-bottom:16px"><label for="dr-f">Topic</label><select id="dr-f"><option value="all">Mixed: every topic</option>${units.filter((u) => gens.some((g) => g.u === u.n)).map((u) => `<option value="u${u.n}">All of Unit ${u.n}</option>`).join('')}${gens.map((g) => `<option value="${g.id}">Unit ${g.u}: ${esc(g.topic)}</option>`).join('')}</select></div>
<div id="dr"></div></div></section>`;
    const sel = main.querySelector('#dr-f');
    sel.value = drillState.filter;
    sel.addEventListener('change', () => { drillState.filter = sel.value; drillState.cur = null; renderDrill(); });
    renderDrill();
  };
  function newProblem() {
    const f = drillState.filter;
    const pool = CSD.generators.filter((g) => f === 'all' || g.id === f || 'u' + g.u === f);
    for (let i = 0; i < 30; i++) {
      const g = pool[Math.floor(Math.random() * pool.length)];
      const p = g.make();
      if (p) return { ...p, g, hint: p.hint || g.hint };
    }
    return null;
  }
  function renderDrill() {
    const box = main.querySelector('#dr');
    if (!drillState.cur) drillState.cur = newProblem();
    const p = drillState.cur;
    if (!p) { box.innerHTML = '<p class="err">Could not generate a problem; try another topic.</p>'; return; }
    const stats = S.get('drillAll', { r: 0, t: 0 });
    box.innerHTML = `<div class="qcard"><div class="row" style="justify-content:space-between"><span class="muted small">Unit ${p.g.u} · ${esc(p.g.topic)}</span><span class="small">Session record <b>${stats.r}/${stats.t}</b></span></div>
<div class="qtext">${p.q}</div>
<form id="dr-form" class="ansrow" autocomplete="off">${p.fields.map((fl, i) => `<div class="field"><label for="dr-a${i}">${esc(fl.label)}${fl.unit ? ' (' + esc(fl.unit) + ')' : ''}</label><input type="text" inputmode="decimal" id="dr-a${i}"><span class="hint" id="dr-h${i}"></span></div>`).join('')}
<div class="row"><button type="submit">Check</button>${p.hint ? '<button type="button" class="ghost" id="dr-hint">Hint</button>' : ''}<button type="button" class="ghost" id="dr-show">Show working</button><button type="button" class="ghost" id="dr-new">New problem</button></div></form>
<div id="dr-sol"></div></div>`;
    const form = box.querySelector('#dr-form');
    let counted = false;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let allOk = true;
      p.fields.forEach((fl, i) => {
        const raw = box.querySelector('#dr-a' + i).value.replace(/[−–]/g, '-').replace(',', '.').trim();
        const v = parseFloat(raw);
        const hint = box.querySelector('#dr-h' + i);
        let ok;
        if (fl.int) ok = Number.isFinite(v) && Math.round(v) === Math.round(fl.ans) && Math.abs(v - Math.round(v)) < 1e-9;
        else ok = Number.isFinite(v) && (Math.abs(v - fl.ans) <= (fl.tol || 0.02) * Math.max(Math.abs(fl.ans), 1e-9) || Math.abs(v - fl.ans) <= (fl.abs || 0));
        hint.innerHTML = ok ? '<span class="ans-ok">✓ Correct</span>' : `<span class="ans-bad">${raw ? '✗ Not yet' + (p.hint ? ': try the hint' : '') : 'Enter a number'}</span>`;
        if (!ok) allOk = false;
      });
      if (!counted) {
        counted = true;
        const s = S.get('drillAll', { r: 0, t: 0 }); S.set('drillAll', { r: s.r + (allOk ? 1 : 0), t: s.t + 1 });
        const su = S.get('drillU.u' + p.g.u, { r: 0, t: 0 }); S.set('drillU.u' + p.g.u, { r: su.r + (allOk ? 1 : 0), t: su.t + 1 });
      }
      if (allOk) showSol(true);
    });
    function showSol(ok) {
      const sol = box.querySelector('#dr-sol');
      sol.innerHTML = `<div class="feedback ${ok ? 'right' : ''}">${ok ? '<b>All correct.</b> ' : ''}${p.sol}<p class="small" style="margin:8px 0 0">Answer: ${p.fields.map((fl) => `${esc(fl.label)} = <b>${M.fmt(fl.ans, 4)}</b>${fl.unit ? ' ' + esc(fl.unit) : ''}`).join(', ')}</p></div>`;
      ui.typeset(sol);
    }
    box.querySelector('#dr-show').addEventListener('click', () => {
      if (!counted) { counted = true; const s = S.get('drillAll', { r: 0, t: 0 }); S.set('drillAll', { r: s.r, t: s.t + 1 }); const su = S.get('drillU.u' + p.g.u, { r: 0, t: 0 }); S.set('drillU.u' + p.g.u, { r: su.r, t: su.t + 1 }); }
      showSol(false);
    });
    box.querySelector('#dr-new').addEventListener('click', () => { drillState.cur = null; renderDrill(); });
    const hb = box.querySelector('#dr-hint');
    if (hb) hb.addEventListener('click', () => {
      const sol = box.querySelector('#dr-sol');
      if (!sol.innerHTML) { sol.innerHTML = `<div class="feedback" role="status"><b>Hint.</b> ${p.hint}</div>`; ui.typeset(sol); }
      hb.disabled = true;
    });
    ui.typeset(box);
    const first = box.querySelector('#dr-a0'); if (first && document.activeElement === document.body) first.focus({ preventScroll: true });
  }

  /* ---------- flashcards ---------- */
  const cardState = { filter: 0, cur: null, flipped: false };
  V.cards = function () {
    main.innerHTML = `<section class="band"><div class="wrap" style="max-width:860px">
<div class="crumbs"><a href="#practice">Practice</a> / Flashcards</div>
<div class="page-head"><h1>Flashcards</h1><p>Say the answer out loud, then flip. “Got it” moves a card up a box; “Again” sends it back to box 1. Low boxes come up more often.</p></div>
<div class="row" style="margin-bottom:14px"><div class="seg" id="fc-f"><button data-u="0">All</button>${units.map((u) => `<button data-u="${u.n}">Unit ${u.n}</button>`).join('')}</div></div>
<div id="fc"></div></div></section>`;
    main.querySelectorAll('#fc-f button').forEach((b) => { b.classList.toggle('on', +b.dataset.u === cardState.filter); b.addEventListener('click', () => { cardState.filter = +b.dataset.u; cardState.cur = null; V.cards(); }); });
    renderCard();
  };
  function pickCard() {
    const pool = CSD.cards.map((c, i) => ({ ...c, i })).filter((c) => !cardState.filter || c.u === cardState.filter);
    const weights = pool.map((c) => Math.pow(2, 5 - S.get('cards.' + c.i, 1)));
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let k = 0; k < pool.length; k++) { r -= weights[k]; if (r <= 0) { if (cardState.cur && pool.length > 1 && pool[k].i === cardState.cur.i) continue; return pool[k]; } }
    return pool[0];
  }
  function renderCard() {
    const box = main.querySelector('#fc');
    if (!cardState.cur) { cardState.cur = pickCard(); cardState.flipped = false; }
    const c = cardState.cur;
    const pool = CSD.cards.map((x, i) => ({ ...x, i })).filter((x) => !cardState.filter || x.u === cardState.filter);
    const counts = [1, 2, 3, 4, 5].map((b) => pool.filter((x) => S.get('cards.' + x.i, 1) === b).length);
    box.innerHTML = `<div class="boxes" style="margin-bottom:12px">${counts.map((n, i) => `<span>Box ${i + 1}: ${n}</span>`).join('')}</div>
<div class="flash ${cardState.flipped ? 'back' : ''}" id="fc-card" role="button" tabindex="0" aria-label="Flip card"><div><div class="side-lbl">${cardState.flipped ? 'Answer' : 'Unit ' + c.u + ' · tap to flip'}</div><div>${cardState.flipped ? c.b : c.f}</div></div></div>
<div class="row" style="margin-top:14px;justify-content:center">${cardState.flipped ? '<button class="ghost" id="fc-again">Again</button><button id="fc-got">Got it</button>' : '<button id="fc-flip">Flip</button>'}</div>`;
    const flip = () => { cardState.flipped = !cardState.flipped; renderCard(); };
    box.querySelector('#fc-card').addEventListener('click', flip);
    box.querySelector('#fc-card').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    const fb = box.querySelector('#fc-flip'); if (fb) fb.addEventListener('click', flip);
    const g = box.querySelector('#fc-got'), a = box.querySelector('#fc-again');
    if (g) g.addEventListener('click', () => { S.set('cards.' + c.i, Math.min(5, S.get('cards.' + c.i, 1) + 1)); cardState.cur = pickCard(); cardState.flipped = false; renderCard(); });
    if (a) a.addEventListener('click', () => { S.set('cards.' + c.i, 1); cardState.cur = pickCard(); cardState.flipped = false; renderCard(); });
    ui.typeset(box);
  }

  /* ---------- exam-style questions ---------- */
  V.examqs = function () {
    main.innerHTML = `<section class="band"><div class="wrap" style="max-width:980px">
<div class="crumbs"><a href="#practice">Practice</a> / Exam-style questions</div>
<div class="page-head"><h1>Exam-style questions</h1><p>Written in the style of an end-semester paper, with marks. Answer on paper first, then reveal the model answer one step at a time and mark yourself.</p></div>
${CSD.examQs.map((q) => `<article class="examq" id="Q-${q.id}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(q.title)}</h2><span class="muted nowrap">${q.marks} marks · Unit ${q.u.join(', ')}</span></div>
<div style="margin-top:12px">${q.q}</div><ol class="reveal" data-q="${q.id}"></ol>
<div class="row" style="margin-top:12px"><button data-step="${q.id}">Reveal next step</button><button class="ghost" data-all="${q.id}">Reveal all</button><button class="ghost" data-hide="${q.id}">Hide</button></div></article>`).join('')}
</div></section>`;
    const show = (id, n) => {
      const q = CSD.examQs.find((x) => x.id === id), ol = main.querySelector(`.reveal[data-q="${id}"]`);
      ol.innerHTML = q.steps.slice(0, n).map((s) => `<li>${s}</li>`).join('');
      ol.dataset.n = n;
      ui.typeset(ol);
      const b = main.querySelector(`[data-step="${id}"]`);
      b.disabled = n >= q.steps.length;
      b.textContent = n >= q.steps.length ? 'All steps shown' : `Reveal step ${n + 1} of ${q.steps.length}`;
    };
    main.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => { const ol = main.querySelector(`.reveal[data-q="${b.dataset.step}"]`); show(b.dataset.step, (+ol.dataset.n || 0) + 1); }));
    main.querySelectorAll('[data-all]').forEach((b) => b.addEventListener('click', () => show(b.dataset.all, 99)));
    main.querySelectorAll('[data-hide]').forEach((b) => b.addEventListener('click', () => show(b.dataset.hide, 0)));
    CSD.examQs.forEach((q) => show(q.id, 0));
  };

  /* ---------- exam kit ---------- */
  V.kit = function () {
    main.innerHTML = `<section class="band"><div class="wrap"><div class="page-head"><h1>Exam kit</h1><p>Everything for the last three weeks before the paper.</p></div>
<div class="cards-row">
<a class="tile" href="#formulas"><h3>Formula sheet</h3><p>Every formula in the module on one page, by topic.</p></a>
<a class="tile" href="#plan"><h3>21-day plan and grade calculator</h3><p>A day-by-day checklist and the final-exam mark you need for your target.</p></a>
<a class="tile" href="#strategy"><h3>How to answer</h3><p>Step-by-step playbooks for each question type, and the mistakes that cost marks.</p></a>
<a class="tile" href="#exam-questions"><h3>Exam-style questions</h3><p>Six structured questions with model answers.</p></a>
</div></div></section>`;
  };

  V.formulas = function () {
    main.innerHTML = `<section class="band"><div class="wrap"><div class="crumbs"><a href="#kit">Exam kit</a> / Formula sheet</div>
<div class="page-head"><h1>Formula sheet</h1><p>If you can write this page from memory, the formula side of the paper is covered.</p></div>
<div class="formula-sheet">${CSD.formulas.map((s) => `<section><h3>${esc(s.t)}</h3>${s.h}</section>`).join('')}</div></div></section>`;
  };

  V.plan = function () {
    const m = S.get('marks', { tests: 70, labs: 80, target: 75 });
    main.innerHTML = `<section class="band"><div class="wrap"><div class="crumbs"><a href="#kit">Exam kit</a> / Plan</div>
<div class="page-head"><h1>Grade calculator and 21-day plan</h1></div>
<div class="panel calc"><div class="fields" style="grid-template-columns:minmax(0,1fr)">
<div class="field"><label for="gc-t">In-class tests and assignments (%)</label><input type="number" id="gc-t" min="0" max="100" value="${m.tests}"><span class="hint">Worth 20% of the module</span></div>
<div class="field"><label for="gc-l">Laboratory experiments (%)</label><input type="number" id="gc-l" min="0" max="100" value="${m.labs}"><span class="hint">Worth 20% of the module</span></div>
<div class="field"><label for="gc-g">Target overall mark (%)</label><input type="number" id="gc-g" min="40" max="100" value="${m.target}"><span class="hint">Use your faculty’s cut-off for an A</span></div></div>
<div id="gc-out"></div></div>
<h2 style="margin-top:32px">21-day plan</h2><p class="muted">Tick tasks as you finish them; ticks are saved in this browser.</p>
<div class="plan">${CSD.plan.map((d, di) => `<div class="day" data-day="${di}"><div class="d">${d.d}${d.u ? `<br><a class="small" href="#unit-${d.u}">Unit ${d.u}</a>` : ''}</div><div class="tasks">${d.tasks.map((t, ti) => `<label class="check"><input type="checkbox" data-p="${di}-${ti}" ${S.get('plan.' + di + '-' + ti, false) ? 'checked' : ''}> ${esc(t)}</label>`).join('')}</div></div>`).join('')}</div>
</div></section>`;
    const calc = () => {
      const tests = clamp(+main.querySelector('#gc-t').value), labs = clamp(+main.querySelector('#gc-l').value), target = clamp(+main.querySelector('#gc-g').value);
      S.set('marks', { tests, labs, target });
      const ca = 0.2 * tests + 0.2 * labs;
      const need = ((target - ca) / 60) * 100;
      const passCA = ca >= 14;
      const needPass = Math.max(35, ((40 - ca) / 60) * 100);
      const reach = need <= 100;
      main.querySelector('#gc-out').innerHTML = `<p class="muted" style="margin:0">To reach ${target}% overall you need</p>
<div class="big">${reach ? Math.max(0, need).toFixed(0) : '&gt;100'}<small>% in the final paper</small></div>
<p style="margin:10px 0 4px">Continuous assessment so far: <b class="nowrap">${ca.toFixed(1)} / 40</b></p>
<p style="margin:0 0 8px">${passCA ? '<span class="status">CA minimum met (14/40)</span>' : '<span class="status bad">Below the 14/40 CA minimum</span>'}</p>
<p class="small" style="margin:0">${passCA
  ? `To pass you need at least ${needPass.toFixed(0)}% in the paper (the exam minimum is 35%, i.e. 21/60, and the module needs 40% overall).`
  : 'Under the module rules you cannot pass with continuous assessment below 14/40, whatever the exam mark. Talk to your lecturer about raising lab or test marks.'}${passCA && !reach ? ' Your target is out of reach with these CA marks; aim for the highest grade the paper can still give you.' : ''}</p>`;
    };
    const clamp = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 0);
    ['#gc-t', '#gc-l', '#gc-g'].forEach((s) => main.querySelector(s).addEventListener('input', calc));
    calc();
    main.querySelectorAll('[data-p]').forEach((c) => c.addEventListener('change', () => { S.set('plan.' + c.dataset.p, c.checked); markDays(); }));
    const markDays = () => main.querySelectorAll('.day').forEach((d) => { const cs = d.querySelectorAll('input'); d.classList.toggle('done', [...cs].every((c) => c.checked)); });
    markDays();
  };

  V.strategy = function () {
    main.innerHTML = `<section class="band"><div class="wrap"><div class="crumbs"><a href="#kit">Exam kit</a> / How to answer</div>
<div class="page-head"><h1>How to answer for full marks</h1><p>Examiners mark method as well as the final number. Each playbook below is the order of working that earns the marks.</p></div>
<div class="grid2">${CSD.playbooks.map((p) => `<div class="panel"><h3 style="margin-top:0">${esc(p.t)}</h3><ol class="clean">${p.s.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>`).join('')}
<div class="panel"><h3 style="margin-top:0">In the exam room</h3><ul class="clean">
<li>Read the whole paper first; start with the question you are surest of.</li>
<li>Budget time by marks: minutes per mark = paper minutes ÷ total marks.</li>
<li>Write the formula before substituting numbers; box final answers with units.</li>
<li>Sketches: label axes, scales, key points (corners, breakaway, crossings) and arrows.</li>
<li>If stuck on a value, assume one, say so, and carry on: later parts still score.</li>
<li>Leave 10 minutes to check signs, units and that every part was answered.</li></ul></div></div>
<h2 style="margin-top:32px">Mistakes that cost marks</h2>
<div class="panel"><ol class="clean">${CSD.mistakes.map((m) => `<li>${esc(m)}</li>`).join('')}</ol></div>
<h2 style="margin-top:32px">The night before</h2>
<div class="panel"><ul class="clean"><li>Write the <a href="#formulas">formula sheet</a> from memory once.</li><li>One round of <a href="#cards">flashcards</a> on all units.</li><li>Pack a scientific calculator (check it is in degree mode for angles), ruler, pencils and semi-log paper if allowed.</li><li>Sleep. Recall drops sharply without it.</li></ul></div>
</div></section>`;
  };

  V.notFound = function () {
    main.innerHTML = '<section class="band"><div class="wrap"><h1>Page not found</h1><p><a href="#home">Back to the start</a></p></div></section>';
  };

  /* ---------- router ---------- */
  const simple = { home: V.home, learn: V.learn, labs: V.labs, practice: V.practice, quiz: V.quiz, drill: V.drill, cards: V.cards, 'exam-questions': V.examqs, kit: V.kit, formulas: V.formulas, plan: V.plan, strategy: V.strategy };
  const section = (h) => (/^(learn|unit-\d)/.test(h) || lessonById[h] ? 'learn' : /^lab/.test(h) ? 'labs' : /^(practice|quiz|drill|cards|exam-questions)$/.test(h) ? 'practice' : /^(kit|formulas|plan|strategy)$/.test(h) ? 'kit' : '');
  let lastUnit = null;
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)) || 'home';
    const lesson = lessonById[h];
    if (lesson && lastUnit === lesson.unit.n && main.querySelector('#L-' + h)) {
      main.querySelector('#L-' + h).scrollIntoView();
      return;
    }
    lastUnit = null;
    if (simple[h]) simple[h]();
    else if (/^unit-\d$/.test(h)) { V.unit(+h.slice(5)); lastUnit = +h.slice(5); }
    else if (lesson) { V.unit(lesson.unit.n, h); lastUnit = lesson.unit.n; }
    else if (CSD.labs[h]) V.lab(h);
    else V.notFound();
    document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.sec === section(h)));
    ui.fillDiagrams(main); ui.wrapTables(main); ui.typeset(main);
    if (!lesson) window.scrollTo(0, 0);
    S.set('last', h);
    const titles = { home: 'EC5301 Control Studio' };
    document.title = titles[h] || 'EC5301 Control Studio';
  }
  root.addEventListener('hashchange', route);
  route();
})(typeof window !== 'undefined' ? window : globalThis);
