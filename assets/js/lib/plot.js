/* Small SVG plotting library drawn at real pixel size.
 * const p = CSD.Plot.create(el, {xlog, equal, xlabel, ylabel, onHover, onClick});
 * p.set({lines:[{x,y,cls,dash,label}], points:[{x,y,shape,cls,label}], vlines, hlines, texts, xRange, yRange});
 */
(function (root) {
  'use strict';
  const CSD = (root.CSD = root.CSD || {});

  function niceStep(span, target) {
    const raw = span / Math.max(1, target);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const r = raw / mag;
    const m = r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10;
    return m * mag;
  }
  function ticksLin(a, b, target) {
    const st = niceStep(b - a, target);
    const out = [];
    for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + st * 1e-9; v += st) out.push(Math.abs(v) < st * 1e-9 ? 0 : v);
    return out;
  }
  function tickLabel(v) {
    const a = Math.abs(v);
    if (a === 0) return '0';
    if (a >= 1e4 || a < 1e-3) {
      const e = Math.floor(Math.log10(a));
      const m = v / Math.pow(10, e);
      return (Math.abs(m - 1) < 1e-9 ? '' : +m.toFixed(1) + '×') + '10' + sup(e);
    }
    return String(+v.toPrecision(6)).replace('-', '−');
  }
  function sup(n) {
    const map = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
    return String(n).split('').map((c) => map[c] || c).join('');
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function create(el, opts) {
    opts = opts || {};
    el.classList.add('fig');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('role', 'img');
    const lbl = opts.title || el.getAttribute('aria-label');
    if (lbl) { svg.setAttribute('aria-label', lbl); el.removeAttribute('aria-label'); }
    el.appendChild(svg);
    const readout = document.createElement('div');
    readout.className = 'readout';
    readout.hidden = true;
    el.appendChild(readout);
    let data = {};
    let geom = null;

    function range(axis) {
      const key = axis + 'Range';
      if (data[key]) return data[key].slice();
      let lo = Infinity, hi = -Infinity;
      const take = (v) => { if (Number.isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } };
      (data.lines || []).forEach((l) => l[axis].forEach(take));
      (data.points || []).forEach((p) => take(p[axis]));
      if (axis === 'x') (data.vlines || []).forEach((l) => take(l.x));
      if (axis === 'y') (data.hlines || []).forEach((l) => take(l.y));
      if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
      if (opts[axis + 'log']) return [lo, hi];
      if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
      const pad = (hi - lo) * 0.06;
      if (!(axis === 'y' && opts.yFromZero && lo >= 0)) lo -= pad;
      hi += pad;
      return [lo, hi];
    }

    function draw() {
      const W = el.clientWidth, H = el.clientHeight;
      if (!W || !H) return;
      const narrow = W < 520;
      const ml = opts.ylabel ? (narrow ? 46 : 58) : 44, mr = 14, mt = 12, mb = opts.xlabel ? 44 : 28;
      const pw = W - ml - mr, ph = H - mt - mb;
      let [x0, x1] = range('x'), [y0, y1] = range('y');
      if (opts.equal) {
        // same units per pixel on both axes, keep requested ranges inside
        const sx = (x1 - x0) / pw, sy = (y1 - y0) / ph, s = Math.max(sx, sy);
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        x0 = cx - (s * pw) / 2; x1 = cx + (s * pw) / 2; y0 = cy - (s * ph) / 2; y1 = cy + (s * ph) / 2;
      }
      const lx0 = opts.xlog ? Math.log10(x0) : x0, lx1 = opts.xlog ? Math.log10(x1) : x1;
      const X = (v) => ml + ((opts.xlog ? Math.log10(v) : v) - lx0) / (lx1 - lx0) * pw;
      const Y = (v) => mt + (1 - (v - y0) / (y1 - y0)) * ph;
      geom = { X, Y, ml, mt, pw, ph, x0, x1, y0, y1, lx0, lx1 };
      let s = '';
      s += `<defs><clipPath id="${uid}"><rect x="${ml}" y="${mt}" width="${pw}" height="${ph}"/></clipPath>` +
        `<marker id="${uid}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="arrowhead" d="M0 0L10 5L0 10z"/></marker></defs>`;
      s += `<rect class="plot-bg" x="${ml}" y="${mt}" width="${pw}" height="${ph}"/>`;
      // grid + ticks
      let xt;
      if (opts.xlog) {
        xt = [];
        for (let e = Math.floor(lx0); e <= Math.ceil(lx1); e++) {
          for (let m = 1; m < 10; m++) {
            const v = m * Math.pow(10, e);
            if (v < x0 * 0.999 || v > x1 * 1.001) continue;
            const px = X(v);
            s += `<line class="${m === 1 ? 'grid' : 'grid minor'}" x1="${px}" x2="${px}" y1="${mt}" y2="${mt + ph}"/>`;
            if (m === 1) xt.push(v);
          }
        }
      } else {
        xt = ticksLin(x0, x1, narrow ? 4 : 8);
        xt.forEach((v) => { const px = X(v); s += `<line class="grid" x1="${px}" x2="${px}" y1="${mt}" y2="${mt + ph}"/>`; });
      }
      const yt = ticksLin(y0, y1, opts.yTicks || (ph < 160 ? 3 : narrow ? 5 : 6));
      yt.forEach((v) => { const py = Y(v); s += `<line class="grid" x1="${ml}" x2="${ml + pw}" y1="${py}" y2="${py}"/>`; });
      // axes through zero for s-plane
      if (opts.zeroAxes) {
        if (x0 < 0 && x1 > 0) s += `<line class="axis0" x1="${X(0)}" x2="${X(0)}" y1="${mt}" y2="${mt + ph}"/>`;
        if (y0 < 0 && y1 > 0) s += `<line class="axis0" x1="${ml}" x2="${ml + pw}" y1="${Y(0)}" y2="${Y(0)}"/>`;
      }
      // shaded regions
      (data.regions || []).forEach((r) => {
        const xa = X(Math.max(r.x0 ?? x0, x0)), xb = X(Math.min(r.x1 ?? x1, x1));
        const ya = Y(Math.min(r.y1 ?? y1, y1)), yb = Y(Math.max(r.y0 ?? y0, y0));
        s += `<rect clip-path="url(#${uid})" class="region ${r.cls || ''}" x="${Math.min(xa, xb)}" y="${Math.min(ya, yb)}" width="${Math.abs(xb - xa)}" height="${Math.abs(yb - ya)}"/>`;
      });
      (data.polys || []).forEach((pg) => {
        const pts = pg.x.map((v, i) => `${X(v).toFixed(1)},${Y(pg.y[i]).toFixed(1)}`).join(' ');
        s += `<polygon clip-path="url(#${uid})" class="region ${pg.cls || ''}" points="${pts}"/>`;
      });
      (data.hlines || []).forEach((l) => {
        if (l.y < y0 || l.y > y1) return;
        s += `<line class="ref ${l.cls || ''}" x1="${ml}" x2="${ml + pw}" y1="${Y(l.y)}" y2="${Y(l.y)}"/>`;
        if (l.label) s += `<text class="lbl ${l.cls || ''}" x="${ml + pw - 4}" y="${Y(l.y) - 5}" text-anchor="end">${esc(l.label)}</text>`;
      });
      (data.vlines || []).forEach((l) => {
        if (l.x < x0 || l.x > x1) return;
        s += `<line class="ref ${l.cls || ''}" x1="${X(l.x)}" x2="${X(l.x)}" y1="${mt}" y2="${mt + ph}"/>`;
        if (l.label) s += `<text class="lbl ${l.cls || ''}" x="${X(l.x) + 5}" y="${mt + 14 + (l.dy || 0)}">${esc(l.label)}</text>`;
      });
      (data.lines || []).forEach((l) => {
        let d = '', pen = false;
        for (let i = 0; i < l.x.length; i++) {
          const xv = l.x[i], yv = l.y[i];
          if (!Number.isFinite(xv) || !Number.isFinite(yv) || (opts.xlog && xv <= 0)) { pen = false; continue; }
          const px = X(xv), py = Math.max(-5000, Math.min(5000, Y(yv)));
          d += (pen ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
          pen = true;
        }
        s += `<path clip-path="url(#${uid})" class="trace ${l.cls || ''}" d="${d}"${l.dash ? ` stroke-dasharray="${l.dash}"` : ''}${l.width ? ` stroke-width="${l.width}"` : ''}/>`;
      });
      (data.arrows || []).forEach((a) => {
        s += `<line clip-path="url(#${uid})" class="trace ${a.cls || ''}" x1="${X(a.x0)}" y1="${Y(a.y0)}" x2="${X(a.x1)}" y2="${Y(a.y1)}" marker-end="url(#${uid}a)"/>`;
      });
      (data.points || []).forEach((p) => {
        if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
        if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) return;
        const px = X(p.x), py = Y(p.y), r = p.r || 5.5;
        const c = p.cls || '';
        if (p.shape === 'x') s += `<path class="mk-x ${c}" d="M${px - r} ${py - r}L${px + r} ${py + r}M${px - r} ${py + r}L${px + r} ${py - r}"/>`;
        else if (p.shape === 'o') s += `<circle class="mk-o ${c}" cx="${px}" cy="${py}" r="${r}"/>`;
        else if (p.shape === 'sq') s += `<rect class="mk-sq ${c}" x="${px - r}" y="${py - r}" width="${2 * r}" height="${2 * r}"/>`;
        else s += `<circle class="mk-dot ${c}" cx="${px}" cy="${py}" r="${r * 0.75}"/>`;
        if (p.label) {
          const right = px < ml + pw - 90;
          s += `<text class="lbl ${c}" x="${px + (right ? r + 5 : -r - 5)}" y="${py - r - 3}" text-anchor="${right ? 'start' : 'end'}">${esc(p.label)}</text>`;
        }
      });
      (data.texts || []).forEach((t) => {
        if (t.x < x0 || t.x > x1 || t.y < y0 || t.y > y1) return;
        s += `<text class="lbl ${t.cls || ''}" x="${X(t.x) + (t.dx || 0)}" y="${Y(t.y) + (t.dy || 0)}" text-anchor="${t.anchor || 'start'}">${esc(t.text)}</text>`;
      });
      // frame + tick labels
      s += `<rect class="frame" x="${ml}" y="${mt}" width="${pw}" height="${ph}"/>`;
      const xtl = narrow && !opts.xlog ? xt.filter((_, i) => i % 2 === 0) : xt;
      xtl.forEach((v) => { s += `<text class="tick" x="${X(v)}" y="${mt + ph + 16}" text-anchor="middle">${tickLabel(v)}</text>`; });
      yt.forEach((v) => { s += `<text class="tick" x="${ml - 6}" y="${Y(v) + 4}" text-anchor="end">${tickLabel(v)}</text>`; });
      if (opts.xlabel) s += `<text class="axlbl" x="${ml + pw / 2}" y="${H - 8}" text-anchor="middle">${esc(opts.xlabel)}</text>`;
      if (opts.ylabel) s += `<text class="axlbl" transform="translate(13 ${mt + ph / 2}) rotate(-90)" text-anchor="middle">${esc(opts.ylabel)}</text>`;
      s += `<line class="cross" x1="0" x2="0" y1="${mt}" y2="${mt + ph}" visibility="hidden"/>`;
      s += `<circle class="cross-dot" r="4" cx="0" cy="0" visibility="hidden"/>`;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = s;
    }

    const uid = 'clip' + Math.random().toString(36).slice(2, 9);
    function toData(evt) {
      if (!geom) return null;
      const r = svg.getBoundingClientRect();
      const px = evt.clientX - r.left, py = evt.clientY - r.top;
      if (px < geom.ml || px > geom.ml + geom.pw || py < geom.mt || py > geom.mt + geom.ph) return null;
      const fx = (px - geom.ml) / geom.pw, fy = 1 - (py - geom.mt) / geom.ph;
      const lx = geom.lx0 + fx * (geom.lx1 - geom.lx0);
      return { x: opts.xlog ? Math.pow(10, lx) : lx, y: geom.y0 + fy * (geom.y1 - geom.y0), px, py };
    }
    function hover(evt) {
      const d = toData(evt);
      const cross = svg.querySelector('.cross'), dot = svg.querySelector('.cross-dot');
      if (!d) { readout.hidden = true; if (cross) cross.setAttribute('visibility', 'hidden'); if (dot) dot.setAttribute('visibility', 'hidden'); return; }
      let info = opts.onHover ? opts.onHover(d.x, d.y) : null;
      if (info === false) { readout.hidden = true; return; }
      if (!info) info = { text: `x ${tickLabel(+d.x.toPrecision(4))}, y ${tickLabel(+d.y.toPrecision(4))}` };
      readout.textContent = info.text;
      readout.hidden = false;
      const left = d.px > el.clientWidth / 2;
      readout.style.left = left ? 'auto' : geom.ml + 8 + 'px';
      readout.style.right = left ? el.clientWidth - geom.ml - geom.pw + 8 + 'px' : 'auto';
      if (cross && opts.crosshair !== false) {
        const cx = info.x !== undefined ? geom.X(info.x) : d.px;
        cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
        if (dot && info.y !== undefined && Number.isFinite(info.y)) {
          dot.setAttribute('cx', cx); dot.setAttribute('cy', geom.Y(info.y)); dot.setAttribute('visibility', 'visible');
        } else if (dot) dot.setAttribute('visibility', 'hidden');
      }
    }
    svg.addEventListener('pointermove', hover);
    svg.addEventListener('pointerleave', () => {
      readout.hidden = true;
      const cross = svg.querySelector('.cross'), dot = svg.querySelector('.cross-dot');
      if (cross) cross.setAttribute('visibility', 'hidden');
      if (dot) dot.setAttribute('visibility', 'hidden');
    });
    if (opts.onClick) svg.addEventListener('click', (e) => { const d = toData(e); if (d) opts.onClick(d.x, d.y); });

    const plotRO = new ResizeObserver(() => draw());
    plotRO.observe(el);
    return {
      set(d) { data = d || {}; draw(); },
      redraw: draw,
      el,
    };
  }

  /* interpolate y at x on a sorted series (for hover readouts) */
  function interpAt(xs, ys, x, log) {
    if (!xs.length) return NaN;
    if (x <= xs[0]) return ys[0];
    if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
    let lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; }
    const a = log ? Math.log10(xs[lo]) : xs[lo], b = log ? Math.log10(xs[hi]) : xs[hi], v = log ? Math.log10(x) : x;
    return ys[lo] + ((v - a) / (b - a)) * (ys[hi] - ys[lo]);
  }

  CSD.Plot = { create, interpAt, tickLabel };
})(typeof window !== 'undefined' ? window : globalThis);
