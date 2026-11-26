/* Step-response lab: second-order system with optional extra pole and zero. */
(function (root) {
  'use strict';
  const CSD = root.CSD, M = CSD.M, ui = CSD.ui;
  const f = (x, s) => M.fmt(x, s || 3);

  function buildTF(z, wn, extra) {
    let num = [wn * wn], den = [1, 2 * z * wn, wn * wn];
    if (extra && extra.pole) { den = M.pmul(den, [1 / extra.pole, 1]); }
    if (extra && extra.zero) { num = M.pmul(num, [(extra.rhp ? -1 : 1) / extra.zero, 1]); }
    return M.tf(num, den);
  }

  /* draws step plot + s-plane for given system, returns info */
  function drawSystem(stepPlot, splanePlot, z, wn, extra) {
    const g = buildTF(z, wn, extra);
    const ps = M.poles(g), zs = M.zeros(g);
    let tEnd;
    if (z >= 1) tEnd = Math.max(8 / (wn * (z - Math.sqrt(z * z - 1)) + 1e-9) * 0.75, 1);
    else if (z === 0) tEnd = 6 * (2 * Math.PI / wn);
    else tEnd = Math.max(1.6 * M.so.ts2(z, wn), 2.2 * M.so.tp(z, wn));
    if (extra && extra.pole) tEnd = Math.max(tEnd, 6 / extra.pole);
    tEnd = Math.min(tEnd, 200);
    const { t, y } = M.simulate(g, { tEnd, n: 900 });
    const info = M.stepInfo(t, y, 1);
    const data = { lines: [{ x: t, y, cls: 'accent' }], hlines: [{ y: 1, cls: '', label: 'final value 1' }], points: [], vlines: [], regions: [] };
    if (z > 0) data.regions.push({ y0: 0.98, y1: 1.02, cls: 'alt' });
    if (info.overshoot > 0.05 && Number.isFinite(info.tp)) {
      data.points.push({ x: info.tp, y: info.peak, shape: 'dot', cls: 'ink', label: `peak ${f(info.overshoot)}% at ${f(info.tp)} s` });
    }
    if (Number.isFinite(info.ts) && info.ts > 0) data.vlines.push({ x: info.ts, cls: 'alt', label: `Ts ${f(info.ts)} s`, dy: 16 });
    const ymax = Math.max(1.25, info.peak * 1.08 || 1.2), ymin = Math.min(0, ...y) - 0.05;
    data.xRange = [0, tEnd]; data.yRange = [ymin, Math.min(ymax, 3)];
    stepPlot.set(data);
    stepPlot.last = { t, y };
    if (splanePlot) {
      let R = Math.max(wn * 1.25, 1);
      if (extra && extra.pole) R = Math.max(R, extra.pole * 1.15);
      if (extra && extra.zero) R = Math.max(R, extra.zero * 1.15);
      const sp = { points: [], lines: [], xRange: [-R, R * 0.35], yRange: [-R * 0.9, R * 0.9], regions: [{ x0: 0, x1: R, cls: '' }] };
      ps.forEach((p) => sp.points.push({ x: p.re, y: p.im, shape: 'x', cls: 'accent' }));
      zs.forEach((q) => sp.points.push({ x: q.re, y: q.im, shape: 'o' }));
      if (z > 0 && z < 1) {
        const th = Math.acos(z), L = R * 2;
        sp.lines.push({ x: [0, -L * Math.cos(th)], y: [0, L * Math.sin(th)], cls: 'muted', dash: '5 4' });
        sp.lines.push({ x: [0, -L * Math.cos(th)], y: [0, -L * Math.sin(th)], cls: 'muted', dash: '5 4' });
        // circle of radius wn
        const cx = [], cy = [];
        for (let k = 0; k <= 60; k++) { const a = Math.PI / 2 + (k / 60) * Math.PI; cx.push(wn * Math.cos(a)); cy.push(wn * Math.sin(a)); }
        sp.lines.push({ x: cx, y: cy, cls: 'muted thin', dash: '2 4' });
        const pd = ps.find((p) => p.im > 0 && Math.abs(Math.hypot(p.re, p.im) - wn) < 1e-6 * wn + 1e-9);
        if (pd) sp.texts = [{ x: pd.re, y: pd.im, text: `θ = ${f(M.deg(th))}°`, dx: 10, dy: -10 }];
      }
      splanePlot.set(sp);
    }
    return { g, ps, zs, info, t, y };
  }

  function specReads(z, wn, info) {
    const under = z > 0 && z < 1;
    return ui.readouts([
      { k: '%OS formula', v: under ? f(M.so.overshoot(z)) : '0', u: '%' },
      { k: '%OS measured', v: f(info.overshoot), u: '%', hot: true },
      { k: 'Tp formula', v: under ? f(M.so.tp(z, wn)) : '—', u: 's' },
      { k: 'Ts (2%) formula', v: z > 0 && z < 1 ? f(M.so.ts2(z, wn)) : '—', u: 's' },
      { k: 'Ts measured', v: Number.isFinite(info.ts) ? f(info.ts) : '∞', u: 's', hot: true },
      { k: 'Tr 10–90%', v: Number.isFinite(info.tr) ? f(info.tr) : '—', u: 's' },
    ]);
  }

  CSD.labs['lab-step'] = {
    title: 'Step-response lab',
    unit: 2,
    blurb: 'Move ζ and ωn and watch the response, the poles and the textbook formulas move together. Add a third pole or a zero to see when the second-order formulas stop being true.',
    mount(el) {
      const body = ui.labShell(el, this);
      body.innerHTML = `<div class="lab"><div class="main">
<div class="panel o1"><div class="fig" id="st-plot" aria-label="Step response"></div><div class="legend"><span><i class="accent"></i>y(t) for a unit step</span><span><i class="alt"></i>±2% band</span></div></div>
<div id="st-reads" class="o3" aria-live="polite"></div>
<div class="panel"><h3 style="margin-top:0">What to notice</h3><ul class="clean small">
<li>%OS depends <b>only</b> on ζ. Move ωn: the overshoot stays the same, the time axis stretches.</li>
<li>Ts depends on the real part ζωn. The poles sitting on a vertical line all settle in the same time.</li>
<li>Add a zero near the poles: overshoot jumps above the formula. Tick “right half-plane” to see the initial undershoot.</li>
<li>Add a pole 5× further left than ζωn: the formulas still hold. Bring it close: the response slows and overshoot drops.</li></ul></div>
</div><div class="side">
<div class="panel"><div class="fig short" id="st-splane" aria-label="s-plane"></div><p class="small muted" style="margin:8px 0 0">× poles, ○ zeros. Dashed rays: constant ζ; dotted arc: |s| = ωn.</p></div>
<div class="panel o2" id="st-knobs"></div>
<div class="panel" id="st-tf"></div>
</div></div>`;
      const stepPlot = CSD.Plot.create(body.querySelector('#st-plot'), { xlabel: 'time (s)', ylabel: 'output y(t)', onHover: (x) => {
        const d = stepPlot.last; if (!d) return null;
        const yv = CSD.Plot.interpAt(d.t, d.y, x);
        return { text: `t = ${f(x)} s,  y = ${f(yv, 4)}`, x, y: yv };
      } });
      const spPlot = CSD.Plot.create(body.querySelector('#st-splane'), { equal: true, zeroAxes: true, xlabel: 'σ', ylabel: 'jω' });
      const knobsEl = body.querySelector('#st-knobs');
      const st = { z: 0.4, wn: 4, usePole: false, pole: 8, useZero: false, zero: 3, rhp: false };
      const kz = ui.knob({ id: 'st-z', label: 'ζ', min: 0, max: 2, step: 0.01, value: st.z, fmt: (v) => v.toFixed(2), onInput: (v) => { st.z = v; run(); } });
      const kw = ui.knob({ id: 'st-wn', label: 'ωn', min: 0.5, max: 10, step: 0.1, value: st.wn, fmt: (v) => v.toFixed(1) + ' rad/s', onInput: (v) => { st.wn = v; run(); } });
      const kp = ui.knob({ id: 'st-p', label: 'pole', min: -0.7, max: 1.6, step: 0.01, value: Math.log10(st.pole), log: true, fmt: (v) => 's = −' + v.toFixed(2), onInput: (v) => { st.pole = v; run(); } });
      const kzz = ui.knob({ id: 'st-zz', label: 'zero', min: -0.7, max: 1.6, step: 0.01, value: Math.log10(st.zero), log: true, fmt: (v) => 's = ' + (st.rhp ? '+' : '−') + v.toFixed(2), onInput: (v) => { st.zero = v; run(); } });
      knobsEl.append(kz.el, kw.el);
      const cp = ui.h(`<label class="check"><input type="checkbox" id="st-usep"> Add a real pole</label>`);
      const cz = ui.h(`<label class="check"><input type="checkbox" id="st-usez"> Add a real zero</label>`);
      const cr = ui.h(`<label class="check"><input type="checkbox" id="st-rhp"> Zero in right half-plane</label>`);
      knobsEl.append(cp, kp.el, cz, kzz.el, cr);
      const presets = ui.h(`<div class="presets" style="margin-top:8px"><button class="ghost" data-z="0" data-w="4">ζ = 0</button><button class="ghost" data-z="0.2" data-w="4">ζ = 0.2</button><button class="ghost" data-z="0.5" data-w="4">ζ = 0.5</button><button class="ghost" data-z="0.707" data-w="4">ζ = 0.707</button><button class="ghost" data-z="1" data-w="4">ζ = 1</button><button class="ghost" data-z="1.5" data-w="4">ζ = 1.5</button></div>`);
      knobsEl.append(presets);
      presets.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.z = +b.dataset.z; st.wn = +b.dataset.w; kz.set(st.z); kw.set(st.wn); run(); });
      const sync = () => { kp.el.hidden = !st.usePole; kzz.el.hidden = !st.useZero; cr.hidden = !st.useZero; };
      cp.querySelector('input').addEventListener('change', (e) => { st.usePole = e.target.checked; sync(); run(); });
      cz.querySelector('input').addEventListener('change', (e) => { st.useZero = e.target.checked; sync(); run(); });
      cr.querySelector('input').addEventListener('change', (e) => { st.rhp = e.target.checked; kzz.set(st.zero); run(); });
      sync();
      function run() {
        const extra = { pole: st.usePole ? st.pole : 0, zero: st.useZero ? st.zero : 0, rhp: st.rhp };
        const r = drawSystem(stepPlot, spPlot, st.z, st.wn, extra);
        body.querySelector('#st-reads').innerHTML = specReads(st.z, st.wn, r.info);
        const tfEl = body.querySelector('#st-tf');
        tfEl.innerHTML = `<p class="small muted" style="margin:0 0 6px">Transfer function (DC gain 1)</p><div>${ui.tex(ui.tfTex(r.g, 'T(s)'), true)}</div><p class="small" style="margin:6px 0 0">Poles: ${ui.tex(ui.rootsTex(r.ps))}${r.zs.length ? '<br>Zero: ' + ui.tex(ui.rootsTex(r.zs)) : ''}</p>`;
      }
      run();
    },
  };

  /* compact scope for the home screen */
  CSD.mountScope = function (el) {
    el.innerHTML = `<div class="fig" id="hs-plot" aria-label="Live step response"></div>
<div class="knobs" id="hs-knobs"></div><div id="hs-reads" aria-live="polite"></div>`;
    const plot = CSD.Plot.create(el.querySelector('#hs-plot'), { xlabel: 'time (s)', ylabel: 'y(t)', onHover: (x) => {
      const d = plot.last; if (!d) return null;
      const yv = CSD.Plot.interpAt(d.t, d.y, x);
      return { text: `t = ${f(x)} s, y = ${f(yv, 4)}`, x, y: yv };
    } });
    const st = { z: 0.35, wn: 3 };
    const kz = ui.knob({ id: 'hs-z', label: 'ζ', min: 0.05, max: 1.5, step: 0.01, value: st.z, fmt: (v) => v.toFixed(2), onInput: (v) => { st.z = v; run(); } });
    const kw = ui.knob({ id: 'hs-wn', label: 'ωn', min: 0.5, max: 8, step: 0.1, value: st.wn, fmt: (v) => v.toFixed(1) + ' rad/s', onInput: (v) => { st.wn = v; run(); } });
    el.querySelector('#hs-knobs').append(kz.el, kw.el);
    function run() {
      const r = drawSystem(plot, null, st.z, st.wn, null);
      el.querySelector('#hs-reads').innerHTML = ui.readouts([
        { k: 'Overshoot', v: f(r.info.overshoot), u: '%', hot: true },
        { k: 'Peak time', v: Number.isFinite(r.info.tp) ? f(r.info.tp) : '—', u: 's' },
        { k: 'Settling (2%)', v: Number.isFinite(r.info.ts) ? f(r.info.ts) : '∞', u: 's' },
        { k: 'Poles', v: `<span style="font-size:17px">${r.ps.map((p) => p).filter((p) => p.im >= 0).map((p) => p.im > 1e-9 ? f(p.re, 3) + ' ± j' + f(p.im, 3) : f(p.re, 3)).join(', ')}</span>` },
      ]);
    }
    run();
  };
})(typeof window !== 'undefined' ? window : globalThis);
