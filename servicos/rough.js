/* Traço à mão: gera linhas, polígonos e elipses com tremido de caneta, em variantes para o efeito de "linha viva". */
window.Rough = (function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  function mk(tag, at, parent) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
  // um traço entre dois pontos, levemente curvo e com pontas tremidas
  function segD(r, x1, y1, x2, y2, j) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, jj = Math.min(j, L * .08 + .6);
    const o = () => (r() - .5) * 2 * jj;
    const nx = -dy / L, ny = dx / L, bow = (r() - .5) * Math.min(L * .025, 3.2);
    const ax = x1 + o(), ay = y1 + o(), bx = x2 + o(), by = y2 + o();
    const c1x = x1 + dx * .38 + nx * bow + o() * .5, c1y = y1 + dy * .38 + ny * bow + o() * .5;
    const c2x = x1 + dx * .72 + nx * bow + o() * .5, c2y = y1 + dy * .72 + ny * bow + o() * .5;
    return `M${ax.toFixed(1)} ${ay.toFixed(1)}C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }
  function Pen(seed) { this.r = rng(seed); }
  Pen.prototype.line = function (x1, y1, x2, y2, o = {}) {
    const j = o.j ?? 1.4, n = o.double === false ? 1 : 2;
    let d = ''; for (let i = 0; i < n; i++) d += segD(this.r, x1, y1, x2, y2, j * (i ? 1.3 : 1));
    return d;
  };
  Pen.prototype.poly = function (pts, o = {}) {
    let d = ''; const close = o.close !== false;
    for (let i = 0; i < pts.length - (close ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; d += this.line(a[0], a[1], b[0], b[1], o); }
    return d;
  };
  Pen.prototype.rect = function (x, y, w, h, o) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); };
  Pen.prototype.ellipse = function (cx, cy, rx, ry, o = {}) {
    const r = this.r, n = o.n || Math.max(14, Math.round((rx + ry) / 3)), j = o.j ?? 1.2;
    let d = '';
    for (let pass = 0; pass < (o.double === false ? 1 : 2); pass++) {
      const st = r() * Math.PI * 2, over = .2 + r() * .25;
      const pts = [];
      for (let i = 0; i <= n; i++) { const t = st + (i / n) * (Math.PI * 2 + over); const k = 1 + (r() - .5) * .05; pts.push([cx + Math.cos(t) * rx * k + (r() - .5) * j, cy + Math.sin(t) * ry * k + (r() - .5) * j]); }
      d += 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; d += `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; }
    }
    return d;
  };
  // curva livre: lista de pontos, desenhada com tremido
  Pen.prototype.curve = function (pts, o = {}) {
    const r = this.r, j = o.j ?? 1; let d = '';
    for (let pass = 0; pass < (o.double === false ? 1 : 2); pass++) {
      const q = pts.map(p => [p[0] + (r() - .5) * j * 2, p[1] + (r() - .5) * j * 2]);
      d += 'M' + q[0][0].toFixed(1) + ' ' + q[0][1].toFixed(1);
      for (let i = 1; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; d += `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; }
      const L = q[q.length - 1]; d += `L${L[0].toFixed(1)} ${L[1].toFixed(1)}`;
    }
    return d;
  };
  // hachura dentro de um polígono (linhas diagonais recortadas)
  Pen.prototype.hatch = function (pts, gap = 7, ang = -40) {
    const a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const rot = p => [p[0] * ca + p[1] * sa, -p[0] * sa + p[1] * ca], inv = p => [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca];
    const R = pts.map(rot); const ys = R.map(p => p[1]); let d = '';
    for (let y = Math.min(...ys) + gap * .5; y < Math.max(...ys); y += gap) {
      const xs = [];
      for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length]; if ((p[1] <= y && q[1] > y) || (q[1] <= y && p[1] > y)) xs.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) { const A = inv([xs[i] + 1.5, y]), B = inv([xs[i + 1] - 1.5, y]); d += segD(this.r, A[0], A[1], B[0], B[1], .8); }
    }
    return d;
  };
  // mancha de cor (aguada), deslocada do traço como pintura à mão
  Pen.prototype.wash = function (pts, o = {}) {
    const r = this.r, ox = o.ox ?? 3, oy = o.oy ?? 2;
    const q = pts.map(p => [p[0] + ox + (r() - .5) * 3, p[1] + oy + (r() - .5) * 3]);
    return 'M' + q.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
  };
  return { mk, Pen, rng, NS };
})();
