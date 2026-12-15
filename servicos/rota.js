/* Mapa do roteiro: o caminhão sai da garagem e percorre todas as ruas do setor; cada ponto fica verde quando é atendido. */
window.RotaMap = function (svg, onCount) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, at, p) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); p.appendChild(e); return e; };
  const INK = '#1e2a46', RED = '#e2231a';
  svg.setAttribute('viewBox', '0 0 720 440');
  mk('rect', { width: 720, height: 440, fill: '#14213d' }, svg);
  const grid = mk('g', { stroke: 'rgba(255,255,255,.05)' }, svg);
  for (let x = 0; x <= 720; x += 24) mk('line', { x1: x, y1: 0, x2: x, y2: 440 }, grid);
  for (let y = 0; y <= 440; y += 24) mk('line', { x1: 0, y1: y, x2: 720, y2: y }, grid);
  const G = mk('g', {}, svg);
  // quarteirões com lotes
  const cols = [60, 190, 320, 450, 580], rows = [70, 190, 310], bw = 100, bh = 90;
  for (const x of cols) for (const y of rows) {
    mk('rect', { x, y, width: bw, height: bh, rx: 6, fill: '#1f2d4d', stroke: 'rgba(255,255,255,.14)' }, G);
    for (let k = 0; k < 4; k++) { mk('rect', { x: x + 8 + k * 23, y: y + 8, width: 19, height: 22, rx: 2, fill: 'rgba(255,255,255,.07)' }, G); mk('rect', { x: x + 8 + k * 23, y: y + bh - 30, width: 19, height: 22, rx: 2, fill: 'rgba(255,255,255,.07)' }, G); }
  }
  // garagem
  mk('rect', { x: 4, y: 196, width: 48, height: 38, rx: 6, fill: '#2f6fbf', stroke: 'rgba(255,255,255,.4)' }, G);
  const gt = mk('text', { x: 28, y: 220, 'text-anchor': 'middle', 'font-family': 'Archivo,sans-serif', 'font-size': 10, 'font-weight': 700, fill: '#fff' }, G); gt.textContent = 'GARAGEM';
  // roteiro
  const pts = [[28, 236], [28, 290], [690, 290], [690, 170], [40, 170], [40, 50], [690, 50], [690, 170], [690, 410], [40, 410], [40, 290]];
  const d = 'M' + pts.map(p => p.join(' ')).join('L');
  const path = mk('path', { d, fill: 'none', stroke: 'rgba(255,255,255,.12)', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, G);
  mk('path', { d, fill: 'none', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 1.5, 'stroke-dasharray': '6 8' }, G);
  const done = mk('path', { d, fill: 'none', stroke: RED, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, G);
  const L = path.getTotalLength();
  const P = [];
  for (let i = 1; i < 44; i++) {
    const s = i / 44 * L, p = path.getPointAtLength(s), q = path.getPointAtLength(Math.min(L, s + 2));
    const horiz = Math.abs(q.y - p.y) < Math.abs(q.x - p.x);
    const g = mk('g', { transform: `translate(${(p.x + (horiz ? 0 : 15)).toFixed(1)} ${(p.y + (horiz ? -15 : 0)).toFixed(1)})` }, G);
    const dot = mk('circle', { r: 6, fill: '#3a4766', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 1 }, g);
    const ok = mk('path', { d: 'M-3.5 0l2.5 2.5l4.5 -5', fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0 }, g);
    P.push({ s, dot, ok, on: false });
  }
  // caminhão (vista de cima)
  const tk = mk('g', {}, G);
  mk('rect', { x: -17, y: -10, width: 34, height: 20, rx: 4, fill: '#fff', stroke: INK, 'stroke-width': 1.4 }, tk);
  mk('rect', { x: -17, y: -10, width: 11, height: 20, rx: 3, fill: '#2f9d5b' }, tk);
  mk('rect', { x: 9, y: -9, width: 8, height: 18, rx: 2, fill: '#9fc3e0' }, tk);
  const glow = mk('circle', { r: 22, fill: 'rgba(226,35,26,.25)' }, tk); tk.insertBefore(glow, tk.firstChild);
  let t0 = performance.now(), run = false, raf = 0; const T = 16000;
  function frame(now) {
    if (!run) return;
    const k = Math.min(1, ((now - t0) % (T + 1800)) / T), s = k * L;
    const p = path.getPointAtLength(s), q = path.getPointAtLength(Math.min(L, s + 3));
    tk.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 57.3).toFixed(0)})`);
    done.setAttribute('stroke-dashoffset', (1 - k).toFixed(4));
    let n = 0;
    for (const pt of P) { const on = s >= pt.s; if (on) n++; if (on !== pt.on) { pt.on = on; pt.dot.setAttribute('fill', on ? '#2e9d5b' : '#3a4766'); pt.ok.setAttribute('opacity', on ? 1 : 0); } }
    if (onCount) onCount(n, P.length);
    raf = requestAnimationFrame(frame);
  }
  return { start() { if (!run) { run = true; raf = requestAnimationFrame(frame); } }, stop() { run = false; cancelAnimationFrame(raf); } };
};
