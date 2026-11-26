/* Shared UI helpers: storage, maths typesetting, controls, diagrams. */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});
  const M = CSD.M;

  /* ---------- storage (one viewer, this browser only) ---------- */
  const KEY = 'ec5301-studio-v1';
  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { state = {}; }
  const store = {
    get(path, dflt) {
      const parts = path.split('.');
      let o = state;
      for (const p of parts) { if (o == null || typeof o !== 'object') return dflt; o = o[p]; }
      return o === undefined ? dflt : o;
    },
    set(path, val) {
      const parts = path.split('.');
      let o = state;
      for (let i = 0; i < parts.length - 1; i++) { if (typeof o[parts[i]] !== 'object' || o[parts[i]] === null) o[parts[i]] = {}; o = o[parts[i]]; }
      o[parts[parts.length - 1]] = val;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
    },
    reset() { state = {}; try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } },
  };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function typeset(el) {
    if (!el || !root.renderMathInElement) return;
    try {
      root.renderMathInElement(el, {
        delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }],
        throwOnError: false,
      });
    } catch (e) { /* leave raw TeX */ }
  }
  function tex(str, display) {
    if (!root.katex) return esc(str);
    try { return root.katex.renderToString(str, { throwOnError: false, displayMode: !!display }); } catch (e) { return esc(str); }
  }

  function h(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  /* slider: returns {el, input, value()} */
  function knob(opts) {
    const id = opts.id;
    const el = h(`<div class="knob"><label for="${id}">${opts.label}</label><input type="range" id="${id}" min="${opts.min}" max="${opts.max}" step="${opts.step}" value="${opts.value}"><output for="${id}"></output></div>`);
    const input = el.querySelector('input'), out = el.querySelector('output');
    const map = opts.log ? (v) => Math.pow(10, v) : (v) => v;
    const show = () => {
      const v = map(+input.value);
      out.textContent = opts.fmt ? opts.fmt(v) : M.fmt(v, 3);
      input.style.setProperty('--p', ((+input.value - opts.min) / (opts.max - opts.min)) * 100 + '%');
    };
    input.addEventListener('input', () => { show(); opts.onInput && opts.onInput(map(+input.value)); });
    show();
    return {
      el, input,
      value: () => map(+input.value),
      set(v) { input.value = opts.log ? Math.log10(v) : v; show(); },
    };
  }

  function readouts(items) {
    return '<dl class="reads">' + items.map((it) => `<div class="${it.hot ? 'hot' : ''}"><dt>${it.k}</dt><dd>${it.v}${it.u ? `<small>${it.u}</small>` : ''}</dd></div>`).join('') + '</dl>';
  }

  function friendly(msg) {
    if (/Empty expression/.test(msg)) return 'it is empty.';
    if (/Missing \)/.test(msg)) return 'a bracket is opened but never closed.';
    if (/Unexpected "end"/.test(msg)) return 'it stops too early; something is missing at the end.';
    const m = /Unexpected "(.)"/.exec(msg);
    if (m) return `“${m[1]}” can’t go there. Use numbers, s, + − * ^ and brackets, e.g. s(s+1)(s+2).`;
    if (/power expected/.test(msg)) return 'after ^ put a whole-number power, e.g. s^2.';
    if (/division by a number/.test(msg)) return 'you can only divide by a plain number. Put the bottom part in the denominator box.';
    return msg;
  }
  function parseOne(str, name) {
    try { return M.parsePoly(str); } catch (e) { const er = new Error(name + ': ' + friendly(e.message)); er.field = name; throw er; }
  }
  function parseTF(numStr, denStr) {
    const num = parseOne(numStr, 'Numerator'), den = parseOne(denStr, 'Denominator');
    if (M.isZeroPoly(den)) { const e = new Error('Denominator: it cannot be zero.'); e.field = 'Denominator'; throw e; }
    if (M.isZeroPoly(num)) { const e = new Error('Numerator: it cannot be zero.'); e.field = 'Numerator'; throw e; }
    return M.tf(num, den);
  }
  /* show or clear an input error next to the fields, dim stale results */
  function fieldError(scope, errEl, numIn, denIn, e) {
    [numIn, denIn].forEach((i) => i && i.removeAttribute('aria-invalid'));
    if (!e) { errEl.hidden = true; errEl.textContent = ''; scope.classList.remove('stale'); return; }
    errEl.textContent = e.message + ' Showing the last valid result.';
    errEl.hidden = false;
    const bad = e.field === 'Numerator' ? numIn : e.field === 'Denominator' ? denIn : null;
    if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.setAttribute('aria-describedby', errEl.id); }
    scope.classList.add('stale');
  }
  function tfTex(g, name) {
    return (name ? name + '=' : '') + '\\dfrac{' + M.polyTex(g.num) + '}{' + M.polyTex(g.den) + '}';
  }
  function rootsTex(rs) {
    if (!rs.length) return '\\text{none}';
    return rs.map((r) => M.fmtC(r, 4).replace(/−/g, '-')).join(',\\ ');
  }

  /* ---------- diagrams ---------- */
  const diagrams = {
    loop() {
      return `<svg viewBox="0 0 720 210" role="img" aria-label="Feedback loop: reference, summing junction, controller, plant with disturbance, output, sensor feedback">
<defs><marker id="dga" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path class="dg-fill" d="M0 0L10 5L0 10z"/></marker></defs>
<text class="dg-txt" x="8" y="74">R(s)</text>
<line class="dg-line" x1="48" y1="80" x2="98" y2="80" marker-end="url(#dga)"/>
<circle class="dg-sum" cx="112" cy="80" r="14"/><text class="dg-sm" x="86" y="70">+</text><text class="dg-sm" x="116" y="110">−</text>
<line class="dg-line" x1="126" y1="80" x2="186" y2="80" marker-end="url(#dga)"/><text class="dg-sm" x="140" y="70">E(s)</text>
<rect class="dg-box" x="188" y="54" width="120" height="52" rx="6"/><text class="dg-txt" x="248" y="78" text-anchor="middle">Controller</text><text class="dg-sm" x="248" y="96" text-anchor="middle">C(s)</text>
<line class="dg-line" x1="308" y1="80" x2="372" y2="80" marker-end="url(#dga)"/><text class="dg-sm" x="320" y="70">U(s)</text>
<circle class="dg-sum" cx="386" cy="80" r="14"/>
<text class="dg-txt dg-red" x="366" y="20" style="fill:var(--red)">D(s)</text><line class="dg-line dg-red" x1="386" y1="28" x2="386" y2="64" marker-end="url(#dga)"/>
<line class="dg-line" x1="400" y1="80" x2="452" y2="80" marker-end="url(#dga)"/>
<rect class="dg-box" x="454" y="54" width="120" height="52" rx="6"/><text class="dg-txt" x="514" y="78" text-anchor="middle">Plant</text><text class="dg-sm" x="514" y="96" text-anchor="middle">G(s)</text>
<line class="dg-line" x1="574" y1="80" x2="680" y2="80" marker-end="url(#dga)"/><text class="dg-txt" x="640" y="70">Y(s)</text>
<line class="dg-line" x1="620" y1="80" x2="620" y2="170"/><line class="dg-line" x1="620" y1="170" x2="410" y2="170" marker-end="url(#dga)"/>
<rect class="dg-box" x="290" y="146" width="120" height="48" rx="6"/><text class="dg-txt" x="350" y="168" text-anchor="middle">Sensor</text><text class="dg-sm" x="350" y="185" text-anchor="middle">H(s)</text>
<line class="dg-line" x1="290" y1="170" x2="112" y2="170"/><line class="dg-line" x1="112" y1="170" x2="112" y2="96" marker-end="url(#dga)"/>
</svg>`;
    },
    splane() {
      // small multiples of pole positions with their step/impulse shapes
      const cells = [
        { p: [[-2, 0]], f: (t) => Math.exp(-2 * t), name: ['Real, left half-plane', 'decays'] },
        { p: [[-0.6, 3], [-0.6, -3]], f: (t) => Math.exp(-0.6 * t) * Math.cos(3 * t), name: ['Complex, left half-plane', 'decaying ripple'] },
        { p: [[0, 3], [0, -3]], f: (t) => Math.cos(3 * t), name: ['On the jω axis', 'sustained oscillation'] },
        { p: [[0.3, 3], [0.3, -3]], f: (t) => Math.exp(0.3 * t) * Math.cos(3 * t), name: ['Right half-plane', 'grows: unstable'] },
      ];
      const W = 190, Hh = 112;
      let s = `<svg viewBox="0 0 ${cells.length * W} ${Hh}" role="img" aria-label="Pole locations and their natural responses">`;
      cells.forEach((c, i) => {
        const x0 = i * W + 8;
        // s-plane square
        s += `<rect class="dg-box" x="${x0}" y="6" width="64" height="64" rx="4" style="stroke-width:1"/>`;
        s += `<line class="dg-line" x1="${x0 + 32}" y1="6" x2="${x0 + 32}" y2="70" style="stroke-width:.8;stroke:var(--muted)"/><line class="dg-line" x1="${x0}" y1="38" x2="${x0 + 64}" y2="38" style="stroke-width:.8;stroke:var(--muted)"/>`;
        c.p.forEach(([re, im]) => {
          const px = x0 + 32 + re * 8, py = 38 - im * 8;
          s += `<path class="dg-line dg-red" style="stroke:var(--red);stroke-width:2.2" d="M${px - 4} ${py - 4}L${px + 4} ${py + 4}M${px - 4} ${py + 4}L${px + 4} ${py - 4}"/>`;
        });
        // response, scaled to fit its box
        const ys = [];
        for (let k = 0; k <= 120; k++) ys.push(c.f((k / 120) * 6));
        const sc = 28 / Math.max(...ys.map(Math.abs));
        let d = '';
        ys.forEach((y, k) => { d += (k ? 'L' : 'M') + (x0 + 74 + (k / 120) * 100).toFixed(1) + ' ' + (38 - y * sc).toFixed(1); });
        s += `<line class="dg-line" x1="${x0 + 74}" y1="38" x2="${x0 + 176}" y2="38" style="stroke-width:.6;stroke:var(--muted)"/>`;
        s += `<path class="dg-line" d="${d}" style="stroke-width:1.8"/>`;
        s += `<text class="dg-sm" x="${x0}" y="${Hh - 22}"><tspan style="fill:var(--ink);font-weight:500">${c.name[0]}</tspan><tspan x="${x0}" dy="17">${c.name[1]}</tspan></text>`;
      });
      s += '</svg>';
      return s;
    },
  };
  function fillDiagrams(el) {
    el.querySelectorAll('[data-diagram]').forEach((f) => {
      const fn = diagrams[f.dataset.diagram];
      if (fn) f.innerHTML = '<div class="scroll">' + fn() + '</div>';
    });
  }
  function wrapTables(el) {
    el.querySelectorAll('.lesson table, .examq table').forEach((t) => {
      if (t.parentElement.classList.contains('scroll')) return;
      const w = document.createElement('div');
      w.className = 'scroll';
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }

  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* lab shell: title + description + container */
  function labShell(el, lab) {
    el.innerHTML = `<div class="crumbs"><a href="#labs">Labs</a> / ${esc(lab.title)}</div>
<div class="page-head"><h1>${esc(lab.title)}</h1><p>${lab.blurb}</p></div><div class="lab-body"></div>`;
    return el.querySelector('.lab-body');
  }

  CSD.ui = { store, esc, typeset, tex, h, knob, readouts, parseTF, fieldError, tfTex, rootsTex, fillDiagrams, wrapTables, shuffle, labShell };
  CSD.labs = CSD.labs || {};
})(typeof window !== 'undefined' ? window : globalThis);
