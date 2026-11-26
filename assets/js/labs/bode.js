/* Bode lab: exact and asymptotic magnitude, phase, margins, corner table. */
(function (root) {
  'use strict';
  const CSD = root.CSD, M = CSD.M, ui = CSD.ui;
  const f = (x, s) => M.fmt(x, s || 4);

  const presets = [
    { name: '10(s+3)/(s(s+2)(s²+s+2))', n: '10(s+3)', d: 's(s+2)(s^2+s+2)' },
    { name: '2/(s(s+1)(s+2))', n: '2', d: 's(s+1)(s+2)' },
    { name: '20/(s(s+1)(s+5))', n: '20', d: 's(s+1)(s+5)' },
    { name: '40/(s(s+2))', n: '40', d: 's(s+2)' },
    { name: '100(s+1)/(s(s+10)(s+50))', n: '100(s+1)', d: 's(s+10)(s+50)' },
    { name: '25/(s²+2s+25)', n: '25', d: 's^2+2s+25' },
    { name: '1/(s+1) with delay 0.5 s', n: '1', d: 's+1', T: 0.5 },
  ];

  /* draws magnitude & phase plots for one or more systems */
  function drawBode(magPlot, phPlot, systems, opts) {
    opts = opts || {};
    let lo = Infinity, hi = -Infinity;
    systems.forEach((s) => { const r = M.freqRange(s.g, s.delay); lo = Math.min(lo, r[0]); hi = Math.max(hi, r[1]); });
    const range = [lo, hi];
    const magData = { lines: [], vlines: [], hlines: [{ y: 0, cls: '' }], points: [] };
    const phData = { lines: [], vlines: [], hlines: [{ y: -180, cls: 'accent', label: '−180°' }], points: [] };
    let mmin = Infinity, mmax = -Infinity, pmin = Infinity, pmax = -Infinity;
    const results = systems.map((s, i) => {
      const b = M.bode(s.g, { delay: s.delay, range, n: 700 });
      const m = M.margins(s.g, { delay: s.delay });
      const cls = s.cls || (i === 0 ? '' : 'accent');
      const mc = systems.length > 1 ? (cls || 'ink') : null;
      magData.lines.push({ x: b.w, y: b.mag, cls });
      phData.lines.push({ x: b.w, y: b.ph, cls });
      if (s.asym) {
        const a = M.bodeAsymptote(s.g, b.w);
        magData.lines.push({ x: b.w, y: a.mag, cls: 'muted', dash: '6 5' });
      }
      b.mag.forEach((v) => { if (Number.isFinite(v)) { mmin = Math.min(mmin, v); mmax = Math.max(mmax, v); } });
      b.ph.forEach((v) => { pmin = Math.min(pmin, v); pmax = Math.max(pmax, v); });
      if (opts.marks !== false) {
        if (Number.isFinite(m.wgc)) {
          magData.vlines.push({ x: m.wgc, cls: mc || 'alt', label: `ωgc ${f(m.wgc, 3)}`, dy: i * 16 });
          const phAt = CSD.Plot.interpAt(b.w, b.ph, m.wgc, true);
          phData.vlines.push({ x: m.wgc, cls: mc || 'alt' });
          phData.points.push({ x: m.wgc, y: phAt, shape: 'dot', cls: mc || 'alt', label: `PM ${f(m.pm, 3)}°` });
        }
        if (Number.isFinite(m.wpc)) {
          const magAt = CSD.Plot.interpAt(b.w, b.mag, m.wpc, true);
          magData.points.push({ x: m.wpc, y: magAt, shape: 'dot', cls: mc || 'accent', label: `GM ${f(m.gmDb, 3)} dB` });
          phData.vlines.push({ x: m.wpc, cls: mc || 'accent', label: `ωpc ${f(m.wpc, 3)}`, dy: i * 16 });
        }
      }
      return { b, m };
    });
    const w0 = Math.pow(10, range[0]), w1 = Math.pow(10, range[1]);
    mmin = Math.max(mmin, mmax - 160);
    magData.xRange = [w0, w1]; magData.yRange = [Math.floor((mmin - 5) / 20) * 20, Math.ceil((mmax + 5) / 20) * 20];
    phData.xRange = [w0, w1]; phData.yRange = [Math.floor((Math.min(pmin, -180) - 10) / 45) * 45, Math.ceil((Math.max(pmax, 0) + 10) / 45) * 45];
    magPlot.set(magData); phPlot.set(phData);
    magPlot.last = results; phPlot.last = results;
    return results;
  }

  function hoverMag(plot) {
    return (x) => {
      const r = plot.last && plot.last[0]; if (!r) return null;
      const v = CSD.Plot.interpAt(r.b.w, r.b.mag, x, true), p = CSD.Plot.interpAt(r.b.w, r.b.ph, x, true);
      return { text: `ω = ${f(x, 3)} rad/s   |G| = ${f(v, 3)} dB   ∠G = ${f(p, 4)}°`, x, y: v };
    };
  }
  function hoverPh(plot) {
    return (x) => {
      const r = plot.last && plot.last[0]; if (!r) return null;
      const v = CSD.Plot.interpAt(r.b.w, r.b.mag, x, true), p = CSD.Plot.interpAt(r.b.w, r.b.ph, x, true);
      return { text: `ω = ${f(x, 3)} rad/s   ∠G = ${f(p, 4)}°   |G| = ${f(v, 3)} dB`, x, y: p };
    };
  }

  CSD.labs['lab-bode'] = {
    title: 'Bode-plot lab',
    unit: 5,
    blurb: 'Enter an open-loop G(s)H(s). You get the exact magnitude (solid), the straight-line asymptotes you would draw by hand (dashed), the phase, both margins, and the corner-frequency table.',
    drawBode, hoverMag, hoverPh,
    mount(el) {
      const body = ui.labShell(el, this);
      body.innerHTML = `<div class="lab"><div class="main">
<div class="panel o1"><div class="fields">
<div class="field"><label for="bd-n">Numerator</label><input type="text" id="bd-n" value="2" spellcheck="false" autocomplete="off"></div>
<div class="field"><label for="bd-d">Denominator</label><input type="text" id="bd-d" value="s(s+1)(s+2)" spellcheck="false" autocomplete="off"></div>
<div class="field"><label for="bd-t">Time delay T (s)</label><input type="number" id="bd-t" value="0" min="0" step="0.05"></div></div>
<p class="err" id="bd-err" role="alert" hidden></p><div class="presets" id="bd-pre" style="margin-top:10px"></div></div>
<div class="panel o2"><div class="fig" id="bd-mag" aria-label="Bode magnitude"></div><div class="fig short" id="bd-ph" aria-label="Bode phase" style="margin-top:6px"></div>
<div class="legend"><span><i></i>exact</span><span><i class="dash"></i>asymptotes</span><span><i class="alt"></i>gain crossover / PM</span><span><i class="accent"></i>phase crossover / GM</span></div></div>
<div class="panel"><h3 style="margin-top:0">Sketching table</h3><div id="bd-table"></div></div>
</div><div class="side"><div class="panel o3" id="bd-reads" aria-live="polite"></div>
<div class="panel"><h3 style="margin-top:0">Remember</h3><ul class="clean small">
<li>PM is read at the gain crossover (0 dB); GM at the phase crossover (−180°).</li>
<li>For a minimum-phase loop, stable ⇔ GM &gt; 0 dB and PM &gt; 0°.</li>
<li>ζ ≈ PM/100. A delay T removes ωgc·T·57.3° of phase margin.</li></ul></div></div></div>`;
      const nIn = body.querySelector('#bd-n'), dIn = body.querySelector('#bd-d'), tIn = body.querySelector('#bd-t'), err = body.querySelector('#bd-err');
      const pre = body.querySelector('#bd-pre');
      pre.innerHTML = presets.map((p, i) => `<button class="ghost" data-i="${i}">${ui.esc(p.name)}</button>`).join('');
      pre.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const p = presets[+b.dataset.i]; nIn.value = p.n; dIn.value = p.d; tIn.value = p.T || 0; run(); });
      const magPlot = CSD.Plot.create(body.querySelector('#bd-mag'), { xlog: true, ylabel: 'magnitude (dB)', onHover: (x) => hoverMag(magPlot)(x) });
      const phPlot = CSD.Plot.create(body.querySelector('#bd-ph'), { xlog: true, xlabel: 'frequency ω (rad/s)', ylabel: 'phase (°)', onHover: (x) => hoverPh(phPlot)(x) });
      [nIn, dIn, tIn].forEach((i) => { i.addEventListener('change', run); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); }); });
      function run() {
        let g;
        try { g = ui.parseTF(nIn.value, dIn.value); } catch (e) { ui.fieldError(body, err, nIn, dIn, e); return; }
        ui.fieldError(body, err, nIn, dIn, null);
        const T = Math.max(0, parseFloat(tIn.value) || 0);
        const res = drawBode(magPlot, phPlot, [{ g, delay: T, asym: true }]);
        const m = res[0].m;
        const a = M.bodeAsymptote(g, [1]);
        const cl = T > 0 ? null : M.roots(M.padd(g.den, g.num));
        const stableCL = cl ? cl.every((p) => p.re < -1e-9) : null;
        const olRhp = M.poles(g).some((p) => p.re > 1e-9) || M.zeros(g).some((z) => z.re > 1e-9);
        body.querySelector('#bd-reads').innerHTML = (cl ? `<p style="margin:0 0 10px">${stableCL ? '<span class="status">Closed loop stable</span>' : '<span class="status bad">Closed loop unstable</span>'}</p>` : '') +
          ui.readouts([
            { k: 'Gain margin', v: Number.isFinite(m.gmDb) ? f(m.gmDb, 3) : '∞', u: 'dB', hot: true },
            { k: 'Phase margin', v: Number.isFinite(m.pm) ? f(m.pm, 3) : '∞', u: '°', hot: true },
            { k: 'ωgc', v: f(m.wgc, 3), u: 'rad/s' },
            { k: 'ωpc', v: f(m.wpc, 3), u: 'rad/s' },
            { k: 'GM (ratio)', v: Number.isFinite(m.gm) ? f(m.gm, 3) : '∞' },
            { k: 'ζ ≈ PM/100', v: Number.isFinite(m.pm) && m.pm > 0 ? f(m.pm / 100, 2) : '—' },
          ]) + (olRhp ? '<p class="small err" style="margin:10px 0 0">Open loop has RHP poles or zeros: use Nyquist/Routh, not the simple margin rule.</p>' : '') +
          (T > 0 ? `<p class="small muted" style="margin:10px 0 0">With the delay, closed-loop poles are not computed (infinitely many). The delay costs ${f(M.deg(m.wgc * T), 3)}° at ωgc.</p>` : '');
        // table
        const rows = [];
        rows.push(`<tr><td>Bode gain K<sub>B</sub></td><td>${f(a.Kbode)}</td><td>${f(20 * Math.log10(Math.abs(a.Kbode)), 3)} dB</td><td>Low-frequency slope ${-20 * a.N} dB/dec${a.N ? ' (' + (a.N > 0 ? a.N + ' integrator' + (a.N > 1 ? 's' : '') : -a.N + ' differentiator' + (a.N < -1 ? 's' : '')) + ')' : ''}</td></tr>`);
        let slope = -20 * a.N;
        const seen = [];
        a.corners.forEach((c) => {
          const key = c.w.toFixed(6) + c.kind;
          const dup = seen.find((s) => s.key === key);
          if (dup) { dup.count++; return; }
          seen.push({ key, c, count: 1 });
        });
        seen.forEach((s) => {
          const c = s.c;
          const change = c.slope * s.count;
          slope += change;
          const isQuad = Math.abs(c.r.im) > 1e-9;
          const zeta = isQuad ? -c.r.re / M.cabs(c.r) : null;
          rows.push(`<tr><td>${c.kind === 'zero' ? 'Zero' : 'Pole'}${isQuad ? ' pair (ζ = ' + f(zeta, 3) + ')' : s.count > 1 ? ' ×' + s.count : ''}</td><td>${f(c.w, 4)} rad/s</td><td>${change > 0 ? '+' : ''}${change} dB/dec</td><td>slope after: ${slope} dB/dec${isQuad && zeta < 0.707 ? ', resonant peak ' + f(20 * Math.log10(M.so.mr(zeta)), 3) + ' dB' : ''}</td></tr>`);
        });
        body.querySelector('#bd-table').innerHTML = `<div class="scroll"><table class="data"><thead><tr><th>Factor</th><th>Corner</th><th>Slope change</th><th>Note</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>
<p class="small" style="margin:10px 0 0">Bode form: ${ui.tex('G(s)=' + f(a.Kbode).replace(/−/g, '-') + '\\times\\dfrac{\\prod(1+s/z_i)}{s^{' + a.N + '}\\prod(1+s/p_j)}')}</p>`;
      }
      run();
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
