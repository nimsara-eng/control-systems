/* Transfer-function calculator (block algebra, partial fractions, error constants) and state-space converter. */
(function (root) {
  'use strict';
  const CSD = root.CSD, M = CSD.M, ui = CSD.ui;
  const f = (x, s) => M.fmt(x, s || 4);
  const t = (x, s) => f(x, s).replace(/−/g, '-');

  /* partial fractions for distinct poles (strictly proper part) */
  function partialFractions(g) {
    let num = M.ptrim(g.num), den = M.ptrim(g.den);
    const lead = den[0];
    num = num.map((c) => c / lead); den = den.map((c) => c / lead);
    let direct = 0;
    if (num.length === den.length) { direct = num[0]; num = M.psub(num, M.pscale(den, direct)); }
    if (num.length > den.length) return null;
    const P = M.roots(den);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.hypot(P[i].re - P[j].re, P[i].im - P[j].im) < 1e-6) return { repeated: true };
    const dd = M.pder(den);
    const terms = P.map((p) => ({ p, r: M.cdiv(M.pvalC(num, p), M.pvalC(dd, p)) }));
    return { direct, terms };
  }
  function timeTex(pf) {
    const parts = [];
    if (pf.direct) parts.push(t(pf.direct) + '\\delta(t)');
    const done = new Set();
    pf.terms.forEach((tm, i) => {
      if (done.has(i)) return;
      const { p, r } = tm;
      if (Math.abs(p.im) < 1e-9) {
        const e = Math.abs(p.re) < 1e-12 ? '' : 'e^{' + t(p.re) + 't}';
        parts.push(t(r.re) + (e ? e : ''));
      } else {
        // pair: 2|r| e^{σt} cos(ωt + ∠r)
        const j = pf.terms.findIndex((u, k) => k !== i && !done.has(k) && Math.abs(u.p.re - p.re) < 1e-7 && Math.abs(u.p.im + p.im) < 1e-7);
        if (j >= 0) done.add(j);
        const pp = p.im > 0 ? tm : pf.terms[j] || tm;
        const mag = 2 * M.cabs(pp.r), ang = M.deg(M.carg(pp.r));
        parts.push(t(mag) + (Math.abs(pp.p.re) > 1e-12 ? 'e^{' + t(pp.p.re) + 't}' : '') + '\\cos(' + t(Math.abs(pp.p.im)) + 't' + (Math.abs(ang) > 1e-6 ? (ang > 0 ? '+' : '') + t(ang) + '^\\circ' : '') + ')');
      }
      done.add(i);
    });
    return parts.join('+').replace(/\+-/g, '-') || '0';
  }

  CSD.labs['lab-tf'] = {
    title: 'Transfer-function calculator',
    unit: 1,
    blurb: 'Combine two blocks in series, parallel or feedback; get poles, zeros, DC gain, error constants, the inverse Laplace transform by partial fractions, and the step response.',
    mount(el) {
      const body = ui.labShell(el, this);
      body.innerHTML = `<div class="lab"><div class="main">
<div class="panel"><div class="fields">
<div class="field"><label for="tf-n1">G₁ numerator</label><input type="text" id="tf-n1" value="10"></div>
<div class="field"><label for="tf-d1">G₁ denominator</label><input type="text" id="tf-d1" value="s(s+1)"></div>
<div class="field"><label for="tf-n2">G₂ / H numerator</label><input type="text" id="tf-n2" value="1"></div>
<div class="field"><label for="tf-d2">G₂ / H denominator</label><input type="text" id="tf-d2" value="1"></div></div>
<p class="err" id="tf-err" role="alert" hidden></p><div class="row" style="margin-top:12px"><div class="seg" id="tf-op"><button data-op="fb" class="on">Feedback G₁/(1+G₁H)</button><button data-op="pfb">Positive feedback</button><button data-op="ser">Series G₁G₂</button><button data-op="par">Parallel G₁+G₂</button><button data-op="one">G₁ only</button></div></div></div>
<div class="panel" id="tf-out"></div>
<div class="panel"><p class="small muted" style="margin:0 0 4px">Unit-step response of the result</p><div class="fig short" id="tf-step"></div></div>
</div><div class="side"><div class="panel" id="tf-ec"></div><div class="panel" id="tf-pf"></div></div></div>`;
      const st = { op: 'fb' };
      const stepPlot = CSD.Plot.create(body.querySelector('#tf-step'), { xlabel: 'time (s)', ylabel: 'y(t)', onHover: (x) => {
        if (!st.sim) return null; const v = CSD.Plot.interpAt(st.sim.t, st.sim.y, x); return { text: `t = ${f(x, 3)} s, y = ${f(v, 4)}`, x, y: v };
      } });
      body.querySelector('#tf-op').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        st.op = b.dataset.op;
        body.querySelectorAll('#tf-op button').forEach((x) => x.classList.toggle('on', x === b));
        run();
      });
      body.querySelectorAll('input').forEach((i) => i.addEventListener('change', run));
      function run() {
        const err = body.querySelector('#tf-err');
        const ins = ['#tf-n1', '#tf-d1', '#tf-n2', '#tf-d2'].map((q) => body.querySelector(q));
        let g1, g2;
        try { g1 = ui.parseTF(ins[0].value, ins[1].value); } catch (e) { e.message = 'G₁ ' + e.message.charAt(0).toLowerCase() + e.message.slice(1); ui.fieldError(body, err, ins[0], ins[1], e); return; }
        try { g2 = ui.parseTF(ins[2].value, ins[3].value); } catch (e) { e.message = 'G₂/H ' + e.message.charAt(0).toLowerCase() + e.message.slice(1); ui.fieldError(body, err, ins[2], ins[3], e); return; }
        ui.fieldError(body, err, ins[0], ins[1], null); ins.forEach((i) => i.removeAttribute('aria-invalid'));
        let r;
        if (st.op === 'fb') r = M.tfFeedback(g1, g2, -1);
        else if (st.op === 'pfb') r = M.tfFeedback(g1, g2, +1);
        else if (st.op === 'ser') r = M.tfSeries(g1, g2);
        else if (st.op === 'par') r = M.tfParallel(g1, g2);
        else r = g1;
        const rm = M.minreal(r);
        const P = M.poles(rm), Z = M.zeros(rm);
        const stable = P.every((p) => p.re < -1e-9);
        const dc = M.dcGain(rm);
        body.querySelector('#tf-out').innerHTML = `<h3 style="margin-top:0">Result</h3><div>${ui.tex(ui.tfTex(rm, 'T(s)'), true)}</div>
<p style="margin:6px 0">${stable ? '<span class="status">All poles in the LHP: stable</span>' : '<span class="status bad">Not stable</span>'}</p>
<p class="small" style="margin:0 0 4px">Poles: ${ui.tex(ui.rootsTex(P))}</p><p class="small" style="margin:0 0 4px">Zeros: ${ui.tex(ui.rootsTex(Z))}</p>
<p class="small" style="margin:0">DC gain ${ui.tex('T(0)=' + (Number.isFinite(dc) ? t(dc) : '\\infty'))}${P.filter((p) => p.im > 1e-9).map((p) => `; pair ${ui.tex(M.fmtC(p, 3).replace(/−/g, '-'))}: ${ui.tex('\\zeta=' + t(-p.re / M.cabs(p), 3) + ',\\ \\omega_n=' + t(M.cabs(p), 3))}`).join('')}</p>`;
        // error constants of G1 (open loop) for unity feedback
        const ol = st.op === 'fb' ? M.tfSeries(g1, g2) : g1;
        const ec = M.errorConstants(ol);
        const clStable = M.isStablePoly(M.padd(ol.den, ol.num));
        body.querySelector('#tf-ec').innerHTML = `<h3 style="margin-top:0">Steady-state error</h3><p class="small">Treating ${ui.tex(st.op === 'fb' ? 'G_1H' : 'G_1')} as the open loop of a unity-feedback system${clStable ? '' : ' <span class="err">(that closed loop is unstable, so these errors are meaningless)</span>'}:</p>` + ui.readouts([
          { k: 'Type', v: String(ec.type) },
          { k: 'Kp', v: f(ec.Kp) }, { k: 'Kv', v: f(ec.Kv) }, { k: 'Ka', v: f(ec.Ka) },
          { k: 'Step error', v: f(ec.essStep, 3), hot: true }, { k: 'Ramp error', v: f(ec.essRamp, 3), hot: true },
        ]);
        // inverse Laplace of the result times 1/s (step response) and of the result itself
        const pfEl = body.querySelector('#tf-pf');
        const ys = M.tf(rm.num, M.pmul(rm.den, [1, 0]));
        const pf1 = partialFractions(rm), pf2 = partialFractions(ys);
        let html = '<h3 style="margin-top:0">Inverse Laplace</h3>';
        if (!pf1 || pf1.repeated) html += '<p class="small">Repeated poles: use the repeated-root formula (not shown here).</p>';
        else html += `<p class="small" style="margin:0 0 4px">Impulse response ${ui.tex('g(t)=\\mathcal{L}^{-1}\\{T(s)\\}')}:</p><div class="small">${ui.tex('g(t)=' + timeTex(pf1), true)}</div>`;
        if (pf2 && !pf2.repeated) html += `<p class="small" style="margin:6px 0 4px">Unit-step response ${ui.tex('\\mathcal{L}^{-1}\\{T(s)/s\\}')}:</p><div class="small">${ui.tex('y(t)=' + timeTex(pf2), true)}</div>`;
        if (pf1 && !pf1.repeated && pf1.terms.length) html += `<p class="small muted" style="margin:6px 0 0">Residues: ${pf1.terms.map((u) => ui.tex('\\frac{' + M.fmtC(u.r, 3).replace(/−/g, '-') + '}{s' + (u.p.re <= 0 && Math.abs(u.p.im) < 1e-9 ? '+' + t(-u.p.re) : '-(' + M.fmtC(u.p, 3).replace(/−/g, '-') + ')') + '}')).join(' ')}</p>`;
        pfEl.innerHTML = html;
        if (M.pdeg(rm.num) > M.pdeg(rm.den)) { stepPlot.set({}); st.sim = null; return; }
        const sim = M.simulate(rm, { n: 700 });
        st.sim = sim;
        const fin = sim.y.filter(Number.isFinite);
        const lo = Math.min(0, ...fin), hi = Math.max(...fin, 0.1);
        stepPlot.set({ lines: [{ x: sim.t, y: sim.y, cls: 'accent' }], hlines: Number.isFinite(dc) && stable ? [{ y: dc, label: 'T(0) = ' + f(dc, 3) }] : [], yRange: [lo - 0.05 * (hi - lo), Math.min(hi * 1.1, Math.abs(lo) * 50 + 10)] });
      }
      run();
    },
  };

  /* ---------- state space ---------- */
  function parseMat(str) {
    const rows = String(str).trim().replace(/^\[|\]$/g, '').split(/;|\n/).map((r) => r.trim()).filter(Boolean);
    const m = rows.map((r) => r.split(/[,\s]+/).filter(Boolean).map(Number));
    if (!m.length || m.some((r) => r.length !== m[0].length || r.some((x) => !Number.isFinite(x)))) throw new Error('Could not read matrix "' + str + '". Use rows separated by ; like 0 1; -2 -3');
    return m;
  }
  function matTex(A) { return '\\begin{bmatrix}' + A.map((r) => r.map((x) => t(x, 4)).join('&')).join('\\\\') + '\\end{bmatrix}'; }

  CSD.labs['lab-ss'] = {
    title: 'State-space lab',
    unit: 1,
    blurb: 'Convert A, B, C, D to a transfer function (with the characteristic equation and eigenvalues), or turn a transfer function into controllable canonical form.',
    mount(el) {
      const body = ui.labShell(el, this);
      body.innerHTML = `<div class="grid2">
<div class="panel"><h3 style="margin-top:0">State space → G(s)</h3><div class="fields">
<div class="field"><label for="ss-a">A</label><input type="text" id="ss-a" value="0 1; -5 -2"></div>
<div class="field"><label for="ss-b">B</label><input type="text" id="ss-b" value="0; 1"></div>
<div class="field"><label for="ss-c">C</label><input type="text" id="ss-c" value="2 1"></div>
<div class="field"><label for="ss-dd">D</label><input type="text" id="ss-dd" value="0"></div></div>
<p class="small muted">Rows separated by <code>;</code>, entries by spaces (MATLAB style).</p>
<p class="err" id="ss-err" hidden></p><div id="ss-out"></div></div>
<div class="panel"><h3 style="margin-top:0">G(s) → controllable canonical form</h3><div class="fields">
<div class="field"><label for="ss-n">Numerator</label><input type="text" id="ss-n" value="s+2"></div>
<div class="field"><label for="ss-d">Denominator</label><input type="text" id="ss-d" value="s^2+2s+5"></div></div>
<p class="err" id="ss-err2" hidden></p><div id="ss-out2"></div></div></div>`;
      function run1() {
        const err = body.querySelector('#ss-err'), out = body.querySelector('#ss-out'); err.hidden = true;
        try {
          const A = parseMat(body.querySelector('#ss-a').value), B = parseMat(body.querySelector('#ss-b').value), Cm = parseMat(body.querySelector('#ss-c').value);
          const D = parseFloat(body.querySelector('#ss-dd').value) || 0;
          const n = A.length;
          if (A[0].length !== n) throw new Error('A must be square.');
          if (n > 6) throw new Error('Keep A at 6×6 or smaller.');
          const Bc = B.length === n && B[0].length === 1 ? B : B.length === 1 && B[0].length === n ? B[0].map((x) => [x]) : null;
          if (!Bc) throw new Error('B must have ' + n + ' entries.');
          const Cr = Cm.length === 1 && Cm[0].length === n ? Cm : Cm.length === n && Cm[0].length === 1 ? [Cm.map((r) => r[0])] : null;
          if (!Cr) throw new Error('C must have ' + n + ' entries.');
          const g = M.ss2tf(A, Bc, Cr, D);
          const eig = M.roots(g.den);
          const stable = eig.every((p) => p.re < -1e-9);
          const sIA = A.map((r, i) => r.map((x, j) => (i === j ? (Math.abs(x) < 1e-12 ? 's' : 's' + (x > 0 ? '-' : '+') + t(Math.abs(x))) : t(-x))));
          out.innerHTML = `<p class="small" style="margin:0 0 4px">${ui.tex('sI-A=\\begin{bmatrix}' + sIA.map((r) => r.join('&')).join('\\\\') + '\\end{bmatrix}')}</p>
<p class="small" style="margin:0 0 4px">Characteristic equation: ${ui.tex('\\det(sI-A)=' + M.polyTex(g.den) + '=0')}</p>
<div>${ui.tex(ui.tfTex(M.tf(g.num.map((c) => (Math.abs(c) < 1e-10 ? 0 : c)), g.den), 'G(s)'), true)}</div>
<p class="small" style="margin:0 0 4px">Eigenvalues (poles): ${ui.tex(ui.rootsTex(eig))}</p>
<p style="margin:6px 0 0">${stable ? '<span class="status">Stable</span>' : '<span class="status bad">Not asymptotically stable</span>'}</p>`;
        } catch (e) { err.textContent = e.message; err.hidden = false; out.innerHTML = ''; }
      }
      function run2() {
        const err = body.querySelector('#ss-err2'), out = body.querySelector('#ss-out2'); err.hidden = true;
        try {
          const g = ui.parseTF(body.querySelector('#ss-n').value, body.querySelector('#ss-d').value);
          const s = M.tf2ss(g);
          out.innerHTML = `<div>${ui.tex(ui.tfTex(g, 'G(s)'), true)}</div><div>${ui.tex('A=' + matTex(s.A) + ',\\quad B=' + matTex(s.B), true)}</div><div>${ui.tex('C=' + matTex(s.C) + ',\\quad D=' + t(s.D), true)}</div>
<p class="small muted" style="margin:6px 0 0">States are phase variables: ${ui.tex('x_1')} and its successive derivatives. Last row of A holds the negated denominator coefficients (after making it monic).</p>`;
        } catch (e) { err.textContent = e.message; err.hidden = false; out.innerHTML = ''; }
      }
      body.querySelectorAll('.grid2 > .panel:first-child input').forEach((i) => i.addEventListener('change', run1));
      body.querySelectorAll('.grid2 > .panel:last-child input').forEach((i) => i.addEventListener('change', run2));
      run1(); run2();
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
