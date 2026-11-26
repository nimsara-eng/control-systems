/* PID lab: tune Kp, Ki, Kd on a plant, with disturbance, control effort and Ziegler–Nichols helper. */
(function (root) {
  'use strict';
  const CSD = root.CSD, M = CSD.M, ui = CSD.ui;
  const f = (x, s) => M.fmt(x, s || 3);

  const plants = [
    { name: '1/(s+1)³', n: '1', d: '(s+1)^3', K: [1, 0.5, 0.5], max: [10, 5, 5] },
    { name: '1/(s(s+1)(s+5))', n: '1', d: 's(s+1)(s+5)', K: [18, 12.8, 6.3], max: [40, 30, 20] },
    { name: '1/((s+1)(s+2)(s+3))', n: '1', d: '(s+1)(s+2)(s+3)', K: [20, 15, 4], max: [80, 60, 20] },
    { name: 'DC motor 1/(s(0.5s+1))', n: '1', d: 's(0.5s+1)', K: [10, 0, 1], max: [50, 20, 10] },
    { name: '1/(s²+2s+5)', n: '1', d: 's^2+2s+5', K: [5, 5, 0.5], max: [40, 40, 10] },
    { name: '1/(s+3)', n: '1', d: 's+3', K: [2.6, 16, 0], max: [20, 50, 5] },
  ];

  function closedLoops(plant, Kp, Ki, Kd, Tf) {
    const C = M.pidTf(Kp, Ki, Kd, Kd > 0 ? Tf : 0);
    const L = M.tfSeries(C, plant);
    const T = M.tfFeedback(L);
    // disturbance at plant input -> output: G/(1+CG)
    const Td = M.tf(M.pmul(plant.num, C.den), M.padd(M.pmul(plant.den, C.den), M.pmul(plant.num, C.num)));
    // reference -> control effort: C/(1+CG)
    const U = M.tf(M.pmul(C.num, plant.den), M.padd(M.pmul(plant.den, C.den), M.pmul(plant.num, C.num)));
    return { C, L, T, Td, U };
  }

  CSD.labs['lab-pid'] = {
    title: 'PID tuning lab',
    unit: 3,
    blurb: 'Pick a plant, move Kp, Ki and Kd, and watch the closed-loop step response, the control effort and a load disturbance. Use the Ziegler–Nichols helper for a starting point.',
    mount(el) {
      const body = ui.labShell(el, this);
      body.innerHTML = `<div class="lab"><div class="main">
<div class="panel o1"><div class="fig" id="pd-y" aria-label="Closed-loop output"></div>
<div class="legend"><span><i class="accent"></i>output y(t)</span><span><i class="muted"></i>reference</span><span><i class="alt"></i>without the controller change (ghost)</span></div></div>
<div id="pd-reads" class="o3" aria-live="polite"></div>
<div class="panel"><div class="fig short" id="pd-u" aria-label="Control effort"></div><div class="legend"><span><i></i>control effort u(t)</span><span>A tall spike at t = 0 is derivative kick (D acting on the reference step).</span></div></div>
</div><div class="side">
<div class="panel o4"><div class="field"><label for="pd-plant">Plant G(s)</label><select id="pd-plant"></select></div>
<div class="fields" id="pd-custom" style="margin-top:10px" hidden><div class="field"><label for="pd-n">Numerator</label><input type="text" id="pd-n" value="1"></div><div class="field"><label for="pd-d">Denominator</label><input type="text" id="pd-d" value="(s+1)^2"></div></div>
<p class="err" id="pd-err" role="alert" hidden></p></div>
<div class="panel o2" id="pd-knobs"></div>
<div class="panel"><label class="check"><input type="checkbox" id="pd-dist"> Add a step load disturbance (size 0.5) halfway</label>
<label class="check"><input type="checkbox" id="pd-ghost" checked> Keep a ghost of the last response</label></div>
<div class="panel" id="pd-zn"></div>
<div class="panel"><h3 style="margin-top:0">Controller</h3><div id="pd-c"></div></div>
</div></div>`;
      const sel = body.querySelector('#pd-plant');
      sel.innerHTML = plants.map((p, i) => `<option value="${i}">${ui.esc(p.name)}</option>`).join('') + '<option value="custom">Custom…</option>';
      const st = { pi: 1, plant: null, Kp: 0, Ki: 0, Kd: 0, dist: false, ghost: true, last: null, tEnd: 10 };
      const yPlot = CSD.Plot.create(body.querySelector('#pd-y'), { xlabel: 'time (s)', ylabel: 'y(t)', onHover: (x) => {
        if (!st.cur) return null; const v = CSD.Plot.interpAt(st.cur.t, st.cur.y, x);
        return { text: `t = ${f(x)} s, y = ${f(v, 4)}`, x, y: v };
      } });
      const uPlot = CSD.Plot.create(body.querySelector('#pd-u'), { xlabel: 'time (s)', ylabel: 'u(t)' });
      const kn = body.querySelector('#pd-knobs');
      let kp, ki, kd;
      function buildKnobs(max, K) {
        kn.innerHTML = '<h3 style="margin-top:0">Gains</h3>';
        kp = ui.knob({ id: 'pd-kp', label: 'Kp', min: 0, max: max[0], step: max[0] / 400, value: K[0], fmt: (v) => f(v, 3), onInput: (v) => { st.Kp = v; run(); } });
        ki = ui.knob({ id: 'pd-ki', label: 'Ki', min: 0, max: max[1], step: max[1] / 400, value: K[1], fmt: (v) => f(v, 3), onInput: (v) => { st.Ki = v; run(); } });
        kd = ui.knob({ id: 'pd-kd', label: 'Kd', min: 0, max: max[2], step: max[2] / 400, value: K[2], fmt: (v) => f(v, 3), onInput: (v) => { st.Kd = v; run(); } });
        kn.append(kp.el, ki.el, kd.el);
        const b = ui.h('<div class="presets" style="margin-top:6px"><button class="ghost" data-m="P">P only</button><button class="ghost" data-m="PI">PI</button><button class="ghost" data-m="PD">PD</button><button class="ghost" data-m="0">Zero all</button></div>');
        b.addEventListener('click', (e) => {
          const t = e.target.closest('button'); if (!t) return;
          if (t.dataset.m === 'P') { st.Ki = 0; st.Kd = 0; }
          if (t.dataset.m === 'PI') { st.Kd = 0; }
          if (t.dataset.m === 'PD') { st.Ki = 0; }
          if (t.dataset.m === '0') { st.Kp = 0; st.Ki = 0; st.Kd = 0; }
          setGains(st.Kp, st.Ki, st.Kd);
        });
        kn.append(b);
      }
      function setGains(a, b, c) {
        st.Kp = a; st.Ki = b; st.Kd = c;
        kp.set(a); ki.set(b); kd.set(c);
        run();
      }
      function choosePlant() {
        const v = sel.value;
        const err = body.querySelector('#pd-err'), nIn = body.querySelector('#pd-n'), dIn = body.querySelector('#pd-d');
        ui.fieldError(body, err, nIn, dIn, null);
        body.querySelector('#pd-custom').hidden = v !== 'custom';
        let p, K = [1, 0.5, 0.1], max = [20, 20, 10];
        if (v === 'custom') {
          try { p = ui.parseTF(nIn.value, dIn.value); } catch (e) { ui.fieldError(body, err, nIn, dIn, e); return; }
          if (M.pdeg(p.num) >= M.pdeg(p.den)) { ui.fieldError(body, err, nIn, dIn, { message: 'Numerator: its power of s must be lower than the denominator’s (a strictly proper plant).', field: 'Numerator' }); return; }
        } else {
          const pr = plants[+v];
          p = ui.parseTF(pr.n, pr.d); K = pr.K; max = pr.max;
        }
        st.plant = p; st.Kp = K[0]; st.Ki = K[1]; st.Kd = K[2]; st.last = null;
        // time scale from plant poles
        st.Tf = Math.max(1e-3, M.suggestTend(p.den) / 3000);
        buildKnobs(max, K);
        zn();
        run();
      }
      function zn() {
        const z = body.querySelector('#pd-zn');
        const u = M.ultimateGain(st.plant);
        if (!u) { z.innerHTML = '<h3 style="margin-top:0">Ziegler–Nichols</h3><p class="small">This plant never oscillates under P control (no jω crossing), so the ultimate-gain method does not apply. Tune by hand or use pole placement.</p>'; return; }
        const t = M.zn.ultimate(u.Kcr, u.Pcr);
        z.innerHTML = `<h3 style="margin-top:0">Ziegler–Nichols</h3>
<p class="small">Under P control the loop oscillates at ${ui.tex('K_{cr}=' + f(u.Kcr, 4))}, ${ui.tex('\\omega=' + f(u.wcr, 4))} rad/s, so ${ui.tex('P_{cr}=' + f(u.Pcr, 4))} s.</p>
<div class="scroll"><table class="data"><thead><tr><th>Type</th><th>Kp</th><th>Ti</th><th>Td</th><th></th></tr></thead><tbody>
${['P', 'PI', 'PID'].map((k) => `<tr><td>${k}</td><td>${f(t[k].Kp)}</td><td>${Number.isFinite(t[k].Ti) ? f(t[k].Ti) : '∞'}</td><td>${f(t[k].Td)}</td><td><button class="ghost" data-k="${k}" >Apply</button></td></tr>`).join('')}
</tbody></table></div>`;
        z.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
          const r = t[b.dataset.k];
          const Ki = Number.isFinite(r.Ti) ? r.Kp / r.Ti : 0, Kd = r.Kp * r.Td;
          const max = [Math.max(r.Kp * 2, +kp.input.max), Math.max(Ki * 2, +ki.input.max), Math.max(Kd * 2, +kd.input.max)];
          buildKnobs(max, [r.Kp, Ki, Kd]);
          setGains(r.Kp, Ki, Kd);
        }));
      }
      function run() {
        if (!st.plant) return;
        const { C, T, Td, U } = closedLoops(st.plant, st.Kp, st.Ki, st.Kd, st.Tf);
        const poles = M.roots(T.den);
        const stable = poles.every((p) => p.re < -1e-9);
        let tEnd = stable ? Math.min(M.suggestTend(T.den), 60) : 10;
        if (stable) {
          // ignore the derivative-filter pole when choosing the window
          const slow = poles.filter((p) => p.re < -1e-9).reduce((m, p) => Math.min(m, -p.re), Infinity);
          tEnd = Math.min(Math.max(6 / slow, 2), 80);
        }
        if (st.dist) tEnd *= 2;
        const n = 900;
        const r1 = M.simulate(T, { tEnd, n });
        let y = r1.y.slice();
        const u1 = M.simulate(U, { tEnd, n });
        let u = u1.y.slice();
        if (st.dist) {
          const t0 = tEnd / 2;
          const yd = M.simulate(Td, { tEnd, n });
          // control effort caused by the disturbance: -C G / (1 + C G)
          const ud = M.simulate(M.tf(M.pscale(M.pmul(C.num, st.plant.num), -1), Td.den), { tEnd, n });
          const k0 = Math.round((t0 / tEnd) * n);
          for (let k = k0; k <= n; k++) { y[k] += 0.5 * yd.y[k - k0]; u[k] += 0.5 * (ud.y[k - k0] || 0); }
        }
        const t = r1.t;
        st.cur = { t, y };
        const info = M.stepInfo(t.slice(0, st.dist ? Math.round(n / 2) : n + 1), y.slice(0, st.dist ? Math.round(n / 2) : n + 1), 1);
        const lines = [];
        if (st.ghost && st.last && st.last.tEnd === tEnd) lines.push({ x: st.last.t, y: st.last.y, cls: 'alt thin' });
        lines.push({ x: t, y, cls: 'accent' });
        const finite = y.filter(Number.isFinite);
        const ymax = Math.min(Math.max(1.3, ...finite) * 1.05, 4), ymin = Math.max(Math.min(0, ...finite) - 0.05, -2);
        yPlot.set({ lines, hlines: [{ y: 1, cls: '' }], xRange: [0, tEnd], yRange: [ymin, ymax], vlines: st.dist ? [{ x: tEnd / 2, cls: 'accent', label: 'disturbance' }] : [] });
        const uf = u.filter(Number.isFinite);
        const umax = Math.max(...uf.map(Math.abs));
        const uclip = Math.min(umax, Math.max(5 * Math.abs(u[u.length - 1] || 1), 5 * Math.abs(uf[Math.round(uf.length / 2)] || 1), 2));
        uPlot.set({ lines: [{ x: t, y: u, cls: '' }], hlines: [{ y: 0 }], xRange: [0, tEnd], yRange: [Math.min(...uf, 0) < -uclip ? -uclip * 1.1 : Math.min(...uf, 0) * 1.1 - 0.05, Math.min(Math.max(...uf), uclip) * 1.1 + 0.05] });
        st.last = { t, y, tEnd };
        const ec = M.errorConstants(M.tfSeries(C, st.plant));
        const yEndRef = st.dist ? y[Math.round(n / 2) - 1] : y[n];
        body.querySelector('#pd-reads').innerHTML = (stable ? '' : '<p><span class="status bad">Closed loop unstable — reduce the gains</span></p>') + ui.readouts([
          { k: 'Overshoot', v: stable ? f(info.overshoot) : '—', u: '%', hot: true },
          { k: 'Rise time', v: stable && Number.isFinite(info.tr) ? f(info.tr) : '—', u: 's' },
          { k: 'Settling (2%)', v: stable && Number.isFinite(info.ts) ? f(info.ts) : '—', u: 's', hot: true },
          { k: 'Step error', v: stable ? f(ec.essStep, 3) : '—' },
          { k: 'Peak |u|', v: f(umax, 3) },
          { k: st.dist ? 'y after load' : 'y at end', v: stable ? f(st.dist ? y[n] : yEndRef, 4) : '—' },
        ]);
        body.querySelector('#pd-c').innerHTML = `<p class="small" style="margin:0 0 6px">${ui.tex('C(s)=' + f(st.Kp, 4).replace('−', '-') + '+\\dfrac{' + f(st.Ki, 4).replace('−', '-') + '}{s}+' + f(st.Kd, 4).replace('−', '-') + 's')}</p>
<p class="small" style="margin:0 0 6px">Standard form: ${ui.tex('K_p=' + f(st.Kp) + ',\\ T_i=' + (st.Ki > 0 ? f(st.Kp / st.Ki) : '\\infty') + ',\\ T_d=' + (st.Kp > 0 ? f(st.Kd / st.Kp) : '—'))}</p>
<p class="small" style="margin:0">Closed-loop poles: ${ui.tex(ui.rootsTex(poles.filter((p) => p.re > -1 / st.Tf * 0.5)))}</p>`;
      }
      sel.addEventListener('change', choosePlant);
      body.querySelector('#pd-n').addEventListener('change', choosePlant);
      body.querySelector('#pd-d').addEventListener('change', choosePlant);
      body.querySelector('#pd-dist').addEventListener('change', (e) => { st.dist = e.target.checked; st.last = null; run(); });
      body.querySelector('#pd-ghost').addEventListener('change', (e) => { st.ghost = e.target.checked; run(); });
      sel.value = '1';
      choosePlant();
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
