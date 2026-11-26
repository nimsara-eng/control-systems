/* Root-locus lab: plot, construction rules, gain slider, ζ-line intersection. */
(function (root) {
  'use strict';
  const CSD = root.CSD, M = CSD.M, ui = CSD.ui;
  const f = (x, s) => M.fmt(x, s || 4);
  const ftx = (x, s) => f(x, s).replace(/−/g, '-');

  const presets = [
    { name: '1/(s(s+1)(s+2))', n: '1', d: 's(s+1)(s+2)' },
    { name: '(s+3)/(s(s+1)(s+2))', n: 's+3', d: 's(s+1)(s+2)' },
    { name: '(s+2)/(s²+2s+2)', n: 's+2', d: 's^2+2s+2' },
    { name: '1/(s(s+4)(s²+4s+20))', n: '1', d: 's(s+4)(s^2+4s+20)' },
    { name: '1/(s(s+2)(s+4))', n: '1', d: 's(s+2)(s+4)' },
    { name: '(s+1)/(s(s−1)(s+6))', n: 's+1', d: 's(s-1)(s+6)' },
    { name: '1/(s²(s+5))', n: '1', d: 's^2(s+5)' },
  ];

  /* plot a locus into a Plot; returns the computed locus object */
  function drawLocus(plot, rl, opts) {
    opts = opts || {};
    const R = rl.R;
    const data = { lines: [], points: [], texts: [], regions: [{ x0: 0, x1: 10 * R, cls: '' }] };
    rl.branches.forEach((b) => data.lines.push({ x: b.map((p) => p.re), y: b.map((p) => p.im), cls: '' }));
    if (rl.asym && rl.n - rl.m > 0) {
      rl.asym.angles.forEach((a) => {
        const th = M.rad(a);
        data.lines.push({ x: [rl.asym.centroid, rl.asym.centroid + 4 * R * Math.cos(th)], y: [0, 4 * R * Math.sin(th)], cls: 'muted', dash: '6 5' });
      });
      data.points.push({ x: rl.asym.centroid, y: 0, shape: 'sq', r: 4 });
    }
    if (opts.zeta) {
      const th = Math.acos(opts.zeta);
      data.lines.push({ x: [0, -4 * R * Math.cos(th)], y: [0, 4 * R * Math.sin(th)], cls: 'alt thin', dash: '3 4' });
      data.lines.push({ x: [0, -4 * R * Math.cos(th)], y: [0, -4 * R * Math.sin(th)], cls: 'alt thin', dash: '3 4' });
    }
    rl.poles.forEach((p) => data.points.push({ x: p.re, y: p.im, shape: 'x' }));
    rl.zeros.forEach((z) => data.points.push({ x: z.re, y: z.im, shape: 'o' }));
    rl.breakaway.forEach((b) => data.points.push({ x: b.s.re, y: b.s.im, shape: 'dot', cls: 'alt', r: 5 }));
    rl.crossings.forEach((c) => { if (c.w > 0) { data.points.push({ x: 0, y: c.w, shape: 'dot', cls: 'alt', r: 5, label: `K=${f(c.K, 3)}` }); data.points.push({ x: 0, y: -c.w, shape: 'dot', cls: 'alt', r: 5 }); } });
    (opts.extraPoints || []).forEach((p) => data.points.push(p));
    // view box from features
    let xmin = -R, xmax = R * 0.45, ymax = R * 0.85;
    const feats = rl.poles.concat(rl.zeros);
    feats.forEach((p) => { xmin = Math.min(xmin, p.re * 1.25 - 0.5); xmax = Math.max(xmax, p.re * 1.25 + 0.5); ymax = Math.max(ymax, Math.abs(p.im) * 1.25 + 0.5); });
    data.xRange = [xmin, xmax]; data.yRange = [-ymax, ymax];
    plot.set(data);
    return data;
  }

  function rulesHtml(num, den, rl) {
    const P = rl.poles, Z = rl.zeros, n = P.length, m = Z.length;
    const segs = rl.segments.map(([a, b]) => `[${Number.isFinite(a) ? ftx(a) : '-\\infty'},\\ ${ftx(b)}]`).join(',\\ ');
    const items = [];
    items.push(`<b>Poles and zeros.</b> Poles ${ui.tex(ui.rootsTex(P))}; zeros ${ui.tex(ui.rootsTex(Z))}. ${ui.tex('n=' + n + ',\\ m=' + m)}: ${n} branches, ${n - m} go to infinity.`);
    items.push(`<b>Real-axis segments</b> (odd count to the right): ${segs ? ui.tex(segs) : 'none'}.`);
    if (rl.asym) {
      const sp = P.reduce((s, p) => s + p.re, 0), sz = Z.reduce((s, z) => s + z.re, 0);
      items.push(`<b>Asymptotes.</b> ${ui.tex('\\sigma_a=\\dfrac{' + ftx(sp) + '-(' + ftx(sz) + ')}{' + (n - m) + '}=' + ftx(rl.asym.centroid))}, angles ${ui.tex(rl.asym.angles.map((a) => ftx(M.norm180(a))).join('^\\circ,\\ ') + '^\\circ')}.`);
    } else items.push('<b>Asymptotes.</b> None (as many zeros as poles).');
    const bpoly = M.psub(M.pmul(M.pder(num), den), M.pmul(num, M.pder(den)));
    const bTxt = rl.breakaway.length ? rl.breakaway.map((b) => ui.tex('s=' + M.fmtC(b.s, 4).replace(/−/g, '-') + '\\ (K=' + ftx(b.K) + ')')).join(', ') : 'none on the locus';
    items.push(`<b>Breakaway / break-in.</b> ${ui.tex('dK/ds=0')} gives ${ui.tex(M.polyTex(M.isZeroPoly(bpoly) ? [0] : bpoly.map((c) => -c)) + '=0')}. On the locus: ${bTxt}.`);
    const cr = rl.crossings.filter((c) => c.w > 1e-9);
    items.push(`<b>jω-axis crossing.</b> ${cr.length ? cr.map((c) => ui.tex('K=' + ftx(c.K) + ',\\ \\omega=\\pm' + ftx(c.w))).join('; ') : 'none: the locus never crosses (for K > 0)'}${rl.crossings.some((c) => c.w === 0) ? '; also a real root passes through s = 0 at ' + ui.tex('K=' + ftx(rl.crossings.find((c) => c.w === 0).K)) : ''}.`);
    const dep = rl.departure.map((d) => ui.tex('\\theta_{dep}(' + M.fmtC(d.s, 3).replace(/−/g, '-') + ')=' + ftx(d.angle) + '^\\circ')).join(', ');
    const arr = rl.arrival.map((d) => ui.tex('\\theta_{arr}(' + M.fmtC(d.s, 3).replace(/−/g, '-') + ')=' + ftx(d.angle) + '^\\circ')).join(', ');
    items.push(`<b>Departure / arrival angles.</b> ${dep || arr ? [dep, arr].filter(Boolean).join('; ') : 'no complex poles or zeros'}.`);
    const stab = [];
    {
      // stable K ranges using characteristic polynomial den + K num
      const fns = [];
      const L = Math.max(den.length, num.length);
      const dd = new Array(L - den.length).fill(0).concat(den), nn = new Array(L - num.length).fill(0).concat(num);
      for (let i = 0; i < L; i++) fns.push(((a, b) => (k) => a + k * b)(dd[i], nn[i]));
      const ranges = M.stableKRanges(fns, 0, 1e6).filter(([a, b]) => b > 0);
      stab.push(ranges.length ? ranges.map(([a, b]) => ui.tex((a > 0 ? ftx(a) : '0') + '<K' + (Number.isFinite(b) ? '<' + ftx(b) : ''))).join(' and ') : 'no positive K');
    }
    items.push(`<b>Closed-loop stable for</b> ${stab[0]}.`);
    return '<ol class="steps">' + items.map((i) => `<li><div>${i}</div></li>`).join('') + '</ol>';
  }

  CSD.labs['lab-rlocus'] = {
    title: 'Root-locus lab',
    unit: 4,
    blurb: 'Enter the open-loop G(s)H(s) without K. The lab draws the locus, lists every sketching rule with numbers (your exam answer), and lets you slide K or click the plot to place the closed-loop poles.',
    drawLocus,
    mount(el) {
      const body = ui.labShell(el, this);
      body.innerHTML = `<div class="lab"><div class="main">
<div class="panel o1"><div class="fields">
<div class="field"><label for="rl-n">Numerator N(s)</label><input type="text" id="rl-n" value="1" spellcheck="false" autocomplete="off"></div>
<div class="field"><label for="rl-d">Denominator D(s)</label><input type="text" id="rl-d" value="s(s+1)(s+2)" spellcheck="false" autocomplete="off"></div></div>
<p class="err" id="rl-err" role="alert" hidden></p><div class="presets" id="rl-pre" style="margin-top:10px"></div></div>
<div class="panel o2"><div class="fig tall" id="rl-plot" aria-label="Root locus"></div>
<div class="legend"><span><i></i>locus</span><span><i class="dash"></i>asymptotes</span><span><i class="accent"></i>closed-loop poles at K</span><span><i class="alt"></i>breakaway, jω crossing, ζ line</span></div>
<div id="rl-k" style="margin-top:8px"></div><p class="small muted" style="margin:0">Click on the locus to read K there.</p></div>
<div class="panel"><h3 style="margin-top:0">The sketching rules, worked</h3><div id="rl-rules"></div></div>
</div><div class="side">
<div class="panel o3" id="rl-reads" aria-live="polite"></div>
<div class="panel"><h3 style="margin-top:0">Gain for a damping ratio</h3>
<div class="row"><label for="rl-z">ζ =</label><input type="number" id="rl-z" value="0.5" min="0.01" max="0.99" step="0.05" style="width:7em"></div>
<div id="rl-zout" class="small" style="margin-top:8px"></div></div>
</div></div>`;
      const nIn = body.querySelector('#rl-n'), dIn = body.querySelector('#rl-d'), err = body.querySelector('#rl-err');
      const pre = body.querySelector('#rl-pre');
      pre.innerHTML = presets.map((p, i) => `<button class="ghost" data-i="${i}">${ui.esc(p.name)}</button>`).join('');
      const st = { K: 1, rl: null, num: null, den: null, Kmin: 1e-3, Kmax: 100, zeta: 0.5 };
      const plot = CSD.Plot.create(body.querySelector('#rl-plot'), { equal: true, zeroAxes: true, xlabel: 'Real axis σ', ylabel: 'Imaginary axis jω',
        onHover: (x, y) => {
          if (!st.rl) return null;
          const s = M.C(x, y);
          const ang = M.norm180(M.angleAt(st.num, st.den, s));
          return { text: `s = ${M.fmtC(M.C(x, y), 3)}   ∠GH = ${f(ang, 4)}°` };
        },
        onClick: (x, y) => {
          if (!st.rl) return;
          let best = null, bd = Infinity;
          st.rl.branches.forEach((b) => b.forEach((p) => { const d = Math.hypot(p.re - x, p.im - y); if (d < bd) { bd = d; best = p; } }));
          if (best && best.K > 0) { st.K = M.gainAt(st.num, st.den, M.C(best.re, best.im)); syncK(); }
        } });
      const kWrap = body.querySelector('#rl-k');
      let kKnob = null;
      function syncK() { if (kKnob) kKnob.set(st.K); update(); }
      pre.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; nIn.value = presets[+b.dataset.i].n; dIn.value = presets[+b.dataset.i].d; compute(); });
      nIn.addEventListener('change', compute); dIn.addEventListener('change', compute);
      nIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') compute(); });
      dIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') compute(); });
      body.querySelector('#rl-z').addEventListener('input', (e) => { const z = parseFloat(e.target.value); if (z > 0 && z < 1) { st.zeta = z; update(); } });

      function compute() {
        let g;
        try { g = ui.parseTF(nIn.value, dIn.value); } catch (e) { ui.fieldError(body, err, nIn, dIn, e); return; }
        if (M.pdeg(g.num) > M.pdeg(g.den)) { ui.fieldError(body, err, nIn, dIn, { message: 'The numerator has a higher power of s than the denominator; root locus needs a proper G(s)H(s).', field: 'Numerator' }); return; }
        ui.fieldError(body, err, nIn, dIn, null);
        if (M.ptrim(g.num)[0] / M.ptrim(g.den)[0] < 0) { err.textContent = 'Leading coefficients have opposite signs; this lab draws the K > 0 locus of the form shown, so results follow the 0° locus convention. Flip the sign to get the usual 180° locus.'; err.hidden = false; }
        st.num = g.num; st.den = g.den;
        st.rl = M.rootLocus(g.num, g.den);
        const ks = st.rl.branches[0].map((p) => p.K).filter((k) => k > 0);
        st.Kmin = Math.max(ks[0] || 1e-3, 1e-4);
        const crit = st.rl.crossings.filter((c) => c.w > 0).map((c) => c.K);
        st.Kmax = Math.max(...(crit.length ? crit.map((k) => k * 3) : [1]), ...st.rl.breakaway.map((b) => b.K * 20), M.gainAt(g.num, g.den, M.C(-st.rl.R / 2, st.rl.R / 2)) * 4, 10);
        const hits = M.locusZeta(g.num, g.den, st.zeta);
        st.K = hits.length ? hits[hits.length - 1].K : (crit.length ? crit[0] / 2 : Math.sqrt(st.Kmin * st.Kmax));
        kWrap.innerHTML = '';
        kKnob = ui.knob({ id: 'rl-kk', label: 'K', min: Math.log10(st.Kmin), max: Math.log10(st.Kmax), step: 0.001, value: Math.log10(st.K), log: true, fmt: (v) => f(v, 4), onInput: (v) => { st.K = v; update(); } });
        kWrap.append(kKnob.el);
        body.querySelector('#rl-rules').innerHTML = rulesHtml(g.num, g.den, st.rl);
        update();
      }
      function update() {
        if (!st.rl) return;
        const cl = M.roots(M.padd(st.den, M.pscale(st.num, st.K)));
        const pts = cl.map((p) => ({ x: p.re, y: p.im, shape: 'dot', r: 7 }));
        drawLocus(plot, st.rl, { zeta: st.zeta, extraPoints: pts });
        const stable = cl.every((p) => p.re < -1e-9);
        const dom = cl.slice().sort((a, b) => b.re - a.re)[0];
        const domC = cl.filter((p) => p.im > 1e-9).sort((a, b) => b.re - a.re)[0];
        const zeta = domC ? -domC.re / Math.hypot(domC.re, domC.im) : null;
        const wn = domC ? Math.hypot(domC.re, domC.im) : null;
        const ec = M.errorConstants(M.tf(M.pscale(st.num, st.K), st.den));
        body.querySelector('#rl-reads').innerHTML = `<p style="margin:0 0 10px">${stable ? '<span class="status">Stable at this K</span>' : '<span class="status bad">Unstable at this K</span>'}</p>` +
          ui.readouts([
            { k: 'Gain K', v: f(st.K), hot: true },
            { k: 'ζ (complex pair)', v: zeta === null ? '—' : f(zeta, 3) },
            { k: 'ωn', v: wn === null ? '—' : f(wn, 3), u: 'rad/s' },
            { k: ec.type === 0 ? 'Kp' : ec.type === 1 ? 'Kv' : 'Ka', v: f(ec.type === 0 ? ec.Kp : ec.type === 1 ? ec.Kv : ec.Ka, 4) },
          ]) + `<p class="small" style="margin:10px 0 0">Closed-loop poles: ${ui.tex(ui.rootsTex(cl))}</p>` +
          (domC && dom && Math.abs(dom.re - domC.re) > 1e-9 && dom.re > domC.re ? '<p class="small muted" style="margin:6px 0 0">A real pole is closer to the jω axis than the complex pair, so it dominates.</p>' : '');
        const hits = M.locusZeta(st.num, st.den, st.zeta);
        const zo = body.querySelector('#rl-zout');
        if (!hits.length) zo.innerHTML = `The locus does not meet the ζ = ${st.zeta} line for K > 0.`;
        else {
          zo.innerHTML = hits.map((h, i) => `<div class="row" style="margin-bottom:6px"><span>${ui.tex('s=' + M.fmtC(h.s, 4).replace(/−/g, '-') + ',\\ K=' + ftx(h.K))}</span><button class="ghost" data-k="${h.K}">Use</button></div>`).join('');
          zo.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { st.K = +b.dataset.k; syncK(); }));
        }
      }
      compute();
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
