/* Desenhos autorais da Coleta: (1) cena de rua com o caminhão compactador e a equipe, em loop;
   (2) mapa do roteiro com o caminhão atendendo os pontos do setor. Traço à mão com "linha viva". */
(function () {
  'use strict';
  const { mk, Pen } = window.Rough;
  const INK = '#1e2a46', RED = '#e2231a';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ink = (d, w = 1.6, c = INK) => ({ d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

  // ---------------- cena de rua ----------------
  window.ColetaScene = function (svg) {
    const VAR = 3, TILE = 960;
    svg.setAttribute('viewBox', '0 0 960 540');
    const defs = mk('defs', {}, svg);
    defs.innerHTML = '<filter id="csGrain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .08 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>';
    mk('rect', { width: 960, height: 540, fill: '#f1ece1' }, svg);
    const world = mk('g', {}, svg);           // cenário que anda
    const bagLayer = mk('g', {}, svg);
    const truckWrap = mk('g', {}, svg);        // caminhão parado na câmera
    const actors = mk('g', {}, svg);
    const vars = [];

    function tile(pen, g, x0) {
      // casas do outro lado da rua
      const H = [[40, 150, 150, 300, '#f3d9b1'], [215, 120, 170, 300, '#cfe0d6'], [415, 160, 130, 300, '#ead0c8'], [575, 135, 160, 300, '#d8e1ec'], [770, 150, 150, 300, '#efe2b6']];
      for (const [x, top, w, base, col] of H) {
        const X = x0 + x, roof = top - 46;
        mk('path', { d: pen.wash([[X, top], [X + w, top], [X + w, base], [X, base]]), fill: col, opacity: .9 }, g);
        mk('path', { d: pen.wash([[X - 10, top], [X + w / 2, roof], [X + w + 10, top]], { ox: 2, oy: 1 }), fill: '#c9775f', opacity: .75 }, g);
        mk('path', ink(pen.rect(X, top, w, base - top) + pen.poly([[X - 12, top + 1], [X + w / 2, roof], [X + w + 12, top + 1]], { close: false }), 1.5), g);
        mk('path', ink(pen.hatch([[X - 8, top], [X + w / 2, roof + 4], [X + w + 8, top]], 8, -55), .8, 'rgba(30,42,70,.55)'), g);
        const dw = 26, dx = X + w * .62;
        mk('path', { d: pen.wash([[dx, base - 52], [dx + dw, base - 52], [dx + dw, base], [dx, base]], { ox: 1, oy: 1 }), fill: '#8b5a3c', opacity: .8 }, g);
        mk('path', ink(pen.rect(dx, base - 52, dw, 52), 1.3), g);
        const wx = X + w * .14, wy = top + 26;
        mk('path', { d: pen.wash([[wx, wy], [wx + 38, wy], [wx + 38, wy + 30], [wx, wy + 30]], { ox: 1, oy: 1 }), fill: '#9cc3df', opacity: .9 }, g);
        mk('path', ink(pen.rect(wx, wy, 38, 30) + pen.line(wx + 19, wy, wx + 19, wy + 30, { double: false }), 1.2), g);
      }
      // árvore e poste
      const tx = x0 + 380;
      mk('path', { d: pen.wash(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [tx + Math.cos(a) * 52, 190 + Math.sin(a) * 44]; })), fill: '#7fb069', opacity: .85 }, g);
      mk('path', ink(pen.ellipse(tx, 190, 52, 44, { j: 2.2 }) + pen.line(tx - 3, 232, tx - 5, 300) + pen.line(tx + 5, 232, tx + 6, 300), 1.5), g);
      mk('path', ink(pen.curve([[tx - 30, 180], [tx - 14, 170], [tx - 2, 182]]) + pen.curve([[tx + 6, 200], [tx + 22, 188], [tx + 34, 198]]), 1, 'rgba(30,42,70,.6)'), g);
      const px = x0 + 700;
      mk('path', ink(pen.line(px, 60, px + 2, 300) + pen.line(px - 24, 78, px + 26, 76), 2), g);
      mk('path', ink(pen.curve([[x0 - 20, 70], [x0 + 300, 98], [px, 78]], { j: .6 }) + pen.curve([[px, 78], [x0 + 860, 92], [x0 + 980, 74]], { j: .6 }), 1, 'rgba(30,42,70,.55)'), g);
      // rua e calçada
      mk('path', ink(pen.line(x0 - 10, 300, x0 + TILE + 10, 300) + pen.line(x0 - 10, 452, x0 + TILE + 10, 452), 1.8), g);
      for (let x = 20; x < TILE; x += 120) mk('path', ink(pen.line(x0 + x, 378, x0 + x + 56, 378, { double: false }), 3, 'rgba(30,42,70,.35)'), g);
      for (let x = 0; x < TILE; x += 80) mk('path', ink(pen.line(x0 + x, 452, x0 + x - 22, 540, { double: false }), 1, 'rgba(30,42,70,.35)'), g);
    }
    function truck(pen, g) {
      // caixa compactadora (verde) e cabine (branca), virado para a esquerda
      const body = [[300, 206], [642, 206], [650, 222], [650, 420], [300, 420]];
      mk('path', { d: pen.wash(body), fill: '#3f9a63', opacity: .92 }, g);
      mk('path', ink(pen.poly(body), 2), g);
      for (let x = 340; x < 640; x += 50) mk('path', ink(pen.line(x, 214, x, 412, { double: false }), 1.1, 'rgba(20,50,30,.55)'), g);
      mk('path', ink(pen.hatch([[300, 380], [650, 380], [650, 420], [300, 420]], 7, -45), .8, 'rgba(20,40,30,.5)'), g);
      // traseira (tremonha)
      const rear = [[650, 228], [712, 244], [724, 424], [650, 424]];
      mk('path', { d: pen.wash(rear), fill: '#358a56', opacity: .95 }, g);
      mk('path', ink(pen.poly(rear), 2), g);
      mk('path', { d: pen.wash([[660, 318], [712, 318], [716, 396], [660, 396]], { ox: 0, oy: 0 }), fill: '#2b2f36' }, g);
      mk('path', ink(pen.rect(660, 318, 54, 78), 1.6), g);
      mk('path', ink(pen.rect(690, 424, 46, 8), 1.6), g);
      mk('rect', { x: 714, y: 262, width: 8, height: 14, fill: RED }, g);
      // cabine
      const cab = [[160, 250], [166, 232], [292, 232], [300, 250], [300, 422], [160, 422]];
      mk('path', { d: pen.wash(cab), fill: '#f7f4ee' }, g);
      mk('path', ink(pen.poly(cab), 2), g);
      const win = [[172, 256], [236, 256], [236, 318], [172, 318]];
      mk('path', { d: pen.wash(win, { ox: 1, oy: 1 }), fill: '#9cc3df' }, g);
      mk('path', ink(pen.poly(win) + pen.line(182, 266, 204, 300, { double: false }), 1.4), g);
      mk('path', ink(pen.rect(246, 256, 44, 120) + pen.line(252, 318, 262, 318), 1.4), g);
      mk('path', { d: pen.wash([[160, 336], [300, 336], [300, 350], [160, 350]], { ox: 0, oy: 0 }), fill: RED }, g);
      const t = mk('text', { x: 174, y: 372, 'font-family': 'Archivo,sans-serif', 'font-weight': 800, 'font-size': 17, fill: INK }, g); t.textContent = 'EcoBrooks';
      mk('path', ink(pen.rect(150, 402, 18, 22) + pen.line(286, 226, 288, 196) + pen.line(294, 226, 296, 196), 1.6), g);
      mk('path', ink(pen.line(300, 420, 724, 420) + pen.line(140, 424, 300, 424), 2.2), g);
      // para-lamas
      for (const x of [220, 520, 594]) mk('path', ink(pen.curve([[x - 40, 424], [x - 34, 392], [x, 384], [x + 34, 392], [x + 40, 424]]), 1.6), g);
    }
    for (let v = 0; v < VAR; v++) {
      const pen = new Pen(17 + v * 101);
      const gw = mk('g', { class: 'v' }, world); tile(pen, gw, 0); tile(pen, gw, TILE);
      const gt = mk('g', { class: 'v' }, truckWrap); truck(pen, gt);
      vars.push([gw, gt]);
    }
    // rodas (giram)
    const wheels = [220, 520, 594].map(x => {
      const g = mk('g', {}, truckWrap);
      mk('circle', { cx: 0, cy: 0, r: 30, fill: '#2b2f36' }, g);
      mk('circle', { cx: 0, cy: 0, r: 13, fill: '#c9ccd3' }, g);
      mk('path', ink('M-12 0H12M0-12V12', 3, '#5b626e'), g);
      mk('path', ink(new Pen(x).ellipse(0, 0, 30, 30, { j: 1 }), 1.8), g);
      return { g, x };
    });
    // placa compactadora (pá) dentro da tremonha
    defs.innerHTML += '<clipPath id="csOpen"><rect x="661" y="319" width="52" height="76"/></clipPath>';
    const pg = mk('g', { 'clip-path': 'url(#csOpen)' }, truckWrap);
    const plate = mk('path', { d: 'M0 0 L0 92', stroke: '#c9ccd3', 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' }, pg);
    const plateInk = mk('path', ink('M-5 0 L-5 92', 1.4), pg);
    // saco no meio-fio
    const bag = mk('g', {}, bagLayer);
    const bagPath = mk('path', { fill: '#2b2f36', stroke: INK, 'stroke-width': 1.6 }, bag);
    const bagTie = mk('path', ink('', 1.6), bag);
    const motion = mk('path', ink('', 1.4, 'rgba(30,42,70,.5)'), actors);
    // coletores
    function person(parent) {
      const g = mk('g', {}, parent);
      const parts = {};
      ['legB', 'armB', 'legF', 'body', 'stripe', 'armF'].forEach(k => parts[k] = mk('path', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g));
      parts.head = mk('circle', { r: 12, fill: '#c58b67', stroke: INK, 'stroke-width': 1.5 }, g);
      parts.cap = mk('path', { fill: '#1e2a46' }, g);
      parts.inkB = mk('path', ink('', 1.2), g);
      return { g, parts };
    }
    const c1 = person(actors), c2 = person(actors);
    // pose: x,y = pés; walk = fase; lean; arm angles
    function pose(P, x, y, o) {
      const S = 1.25, p = P.parts, hip = [x, y - 46 * S], sh = [x + (o.lean || 0), y - 84 * S], head = [sh[0] + (o.lean || 0) * .3, sh[1] - 16 * S];
      const lw = Math.sin(o.walk || 0) * (o.stride ?? 14);
      const foot = (s) => [x + s, y], knee = (s) => [x + s * .55 + 3, y - 24 * S];
      const legD = s => `M${hip[0]} ${hip[1]}L${knee(s)[0]} ${knee(s)[1]}L${foot(s)[0]} ${foot(s)[1]}l7 0`;
      const arm = (a1, a2) => { const e = [sh[0] + Math.cos(a1) * 25, sh[1] + Math.sin(a1) * 25], h = [e[0] + Math.cos(a2) * 22, e[1] + Math.sin(a2) * 22]; return { d: `M${sh[0]} ${sh[1]}L${e[0].toFixed(1)} ${e[1].toFixed(1)}L${h[0].toFixed(1)} ${h[1].toFixed(1)}`, h }; };
      const aF = arm(o.aF1 ?? 1.9, o.aF2 ?? 1.7), aB = arm(o.aB1 ?? 1.4, o.aB2 ?? 1.6);
      const set = (k, d, c, w) => { p[k].setAttribute('d', d); p[k].setAttribute('stroke', c); p[k].setAttribute('stroke-width', w); };
      set('legB', legD(-lw), '#26447a', 12); set('legF', legD(lw), '#2f5fa8', 12);
      set('body', `M${hip[0]} ${hip[1]}L${sh[0]} ${sh[1]}`, '#2f5fa8', 21);
      set('stripe', `M${lerp(hip[0], sh[0], .45) - 10} ${lerp(hip[1], sh[1], .45)}l20 0M${lerp(hip[0], sh[0], .7) - 10} ${lerp(hip[1], sh[1], .7)}l20 0`, '#f5d000', 4);
      set('armB', aB.d, '#26447a', 10); set('armF', aF.d, '#2f5fa8', 10);
      p.head.setAttribute('cx', head[0]); p.head.setAttribute('cy', head[1]);
      p.cap.setAttribute('d', `M${head[0] - 13} ${head[1] - 2}a13 13 0 0 1 26 0l7 1l0 3l-33 0z`);
      p.inkB.setAttribute('d', `M${hip[0] - 11} ${hip[1] + 2}L${sh[0] - 11} ${sh[1]}M${hip[0] + 11} ${hip[1] + 2}L${sh[0] + 11} ${sh[1]}`);
      return aF.h;
    }
    let boil = 0, lastBoil = 0, t0 = performance.now(), run = false, raf = 0, cyc = 0;
    const T = 6800;
    function frame(now) {
      if (!run) return;
      if (now - lastBoil > 150) { boil = (boil + 1) % VAR; lastBoil = now; vars.forEach((v, i) => v.forEach(g => g.style.display = i === boil ? '' : 'none')); }
      const el = now - t0, c = Math.floor(el / T), t = (el % T) / T;
      // avanço do caminhão: cenário anda para a esquerda
      const adv = sm(seg(t, 0, .2));
      const off = ((c + adv) * 190) % TILE;
      world.setAttribute('transform', `translate(${(-off).toFixed(1)} 0)`);
      const spin = (c + adv) * 190 / 30 * 57.3;
      const shake = t > .76 && t < .93 ? Math.sin(now / 40) * .8 : 0;
      truckWrap.setAttribute('transform', `translate(0 ${shake.toFixed(2)})`);
      wheels.forEach(w => w.g.setAttribute('transform', `translate(${w.x} 418) rotate(${spin.toFixed(1)})`));
      // pá compactadora
      const pa = Math.sin(Math.PI * seg(t, .76, .94)) * 58;
      plate.setAttribute('transform', `translate(710 318) rotate(${pa.toFixed(1)})`); plateInk.setAttribute('transform', `translate(710 318) rotate(${pa.toFixed(1)})`);
      // coletor 1: anda até o saco, pega, volta e arremessa
      const bx = 878 + 190 * (1 - adv), by = 505;
      const go = sm(seg(t, .22, .42)), back = sm(seg(t, .5, .66));
      let x1 = lerp(778, 850, go); x1 = lerp(x1, 778, back);
      const walking = (t > .22 && t < .42) || (t > .5 && t < .66);
      const bend = Math.sin(Math.PI * seg(t, .42, .5));
      const throwK = seg(t, .66, .74);
      const y1 = lerp(482, 510, go * (1 - back));
      const hand = pose(c1, x1, y1, { walk: walking ? now / 90 : 0, stride: walking ? 13 : 0, lean: -bend * 14 - throwK * 10, aF1: lerp(1.6, .9, bend) - throwK * 3.4, aF2: lerp(1.6, 1.2, bend) - throwK * 3, aB1: 1.5 + Math.sin(now / 90) * (walking ? .35 : 0), aB2: 1.7 });
      // saco
      let sx = bx, sy = by, ss = 1, sop = 1;
      if (t >= .46 && t < .66) { sx = hand[0]; sy = hand[1] + 12; }
      else if (t >= .66 && t < .74) { const k = sm(throwK); sx = lerp(hand[0], 690, k); sy = lerp(hand[1] + 12, 352, k) - Math.sin(Math.PI * k) * 60; ss = 1 - k * .35; }
      else if (t >= .74) { sx = 690; sy = 360; ss = .6; sop = 1 - seg(t, .74, .8); }
      const r = 19 * ss;
      bagPath.setAttribute('d', `M${-r} ${r * .3}Q${-r * 1.05} ${-r * .9} 0 ${-r * .95}Q${r * 1.05} ${-r * .9} ${r} ${r * .3}Q${r * .7} ${r * .95} 0 ${r}Q${-r * .7} ${r * .95} ${-r} ${r * .3}Z`);
      bagTie.setAttribute('d', `M${-r * .25} ${-r * .95}l-4 -9M${r * .2} ${-r * .95}l5 -8`);
      bag.setAttribute('transform', `translate(${sx.toFixed(1)} ${(sy - r).toFixed(1)}) rotate(${(t > .66 && t < .74 ? throwK * 300 : 0).toFixed(0)})`);
      bag.setAttribute('opacity', sop.toFixed(2));
      // coletor 2: na alavanca durante a compactação
      const pull = Math.sin(Math.PI * seg(t, .74, .94));
      pose(c2, 728, 452, { walk: 0, stride: 0, lean: -3, aF1: lerp(1.2, -.6, pull), aF2: lerp(1.0, -.9, pull), aB1: 1.6, aB2: 1.8 });
      // linhas de movimento na compactação
      motion.setAttribute('d', pull > .2 ? `M730 300 q8 -10 16 0 M734 286 q8 -10 16 0 M650 296 q-8 -10 -16 0` : '');
      raf = requestAnimationFrame(frame);
    }
    return {
      start() { if (run) return; run = true; t0 = performance.now() - (this._el || 0); raf = requestAnimationFrame(frame); },
      stop() { if (!run) return; run = false; this._el = performance.now() - t0; cancelAnimationFrame(raf); },
      still() { run = true; frame(t0 + T * .7); run = false; }
    };
  };

  // ---------------- mapa do roteiro ----------------
  window.RotaMap = function (svg, onCount) {
    svg.setAttribute('viewBox', '0 0 720 440');
    const pen = new Pen(91);
    mk('rect', { width: 720, height: 440, fill: '#f4f0e6' }, svg);
    const G = mk('g', {}, svg);
    // quarteirões
    const cols = [60, 190, 320, 450, 580], rows = [70, 190, 310], bw = 100, bh = 90;
    for (const x of cols) for (const y of rows) {
      const pts = [[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]];
      mk('path', { d: pen.wash(pts, { ox: 2, oy: 2 }), fill: (x + y) % 3 ? '#e8dcc6' : '#dfe6d2', opacity: .9 }, G);
      mk('path', ink(pen.poly(pts), 1.3), G);
      for (let k = 0; k < 3; k++) { const hx = x + 12 + k * 30, hy = y + 12; mk('path', ink(pen.rect(hx, hy, 20, 16), .9, 'rgba(30,42,70,.6)'), G); }
    }
    // garagem e aterro
    mk('path', { d: pen.wash([[8, 186], [48, 186], [48, 236], [8, 236]]), fill: '#cfd8e8' }, G);
    mk('path', ink(pen.rect(8, 186, 40, 50), 1.4), G);
    // roteiro: zigue-zague pelas ruas
    const pts = [[28, 236], [28, 290], [690, 290], [690, 170], [40, 170], [40, 50], [690, 50], [690, 170], [690, 410], [40, 410], [40, 290]];
    const path = mk('path', { d: 'M' + pts.map(p => p.join(' ')).join('L'), fill: 'none', stroke: 'rgba(226,35,26,.25)', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, G);
    const done = mk('path', { d: 'M' + pts.map(p => p.join(' ')).join('L'), fill: 'none', stroke: RED, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '1', pathLength: 1, 'stroke-dashoffset': 1 }, G);
    const L = path.getTotalLength();
    // pontos de coleta ao longo das ruas
    const P = [];
    for (let i = 1; i < 44; i++) {
      const s = i / 44 * L, p = path.getPointAtLength(s);
      const q = path.getPointAtLength(Math.min(L, s + 2)), horiz = Math.abs(q.y - p.y) < Math.abs(q.x - p.x);
      const ox = horiz ? 0 : 14, oy = horiz ? -14 : 0;
      const g = mk('g', { transform: `translate(${(p.x + ox).toFixed(1)} ${(p.y + oy).toFixed(1)})` }, G);
      const dot = mk('circle', { r: 5.5, fill: '#2b2f36', stroke: INK, 'stroke-width': 1 }, g);
      const ok = mk('path', { d: 'M-4 0l3 3l5 -6', fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0 }, g);
      P.push({ s, dot, ok, on: false });
    }
    // caminhão
    const tk = mk('g', {}, G);
    mk('rect', { x: -15, y: -9, width: 30, height: 18, rx: 4, fill: '#3f9a63', stroke: INK, 'stroke-width': 1.6 }, tk);
    mk('rect', { x: 9, y: -8, width: 9, height: 16, rx: 2, fill: '#f7f4ee', stroke: INK, 'stroke-width': 1.4 }, tk);
    const lbl = (x, y, s) => { const t = mk('text', { x, y, 'font-family': 'Caveat, Archivo, sans-serif', 'font-size': 22, 'font-weight': 700, fill: INK }, svg); t.textContent = s; };
    lbl(6, 262, 'garagem');
    let t0 = performance.now(), run = false, raf = 0; const T = 16000;
    function frame(now) {
      if (!run) return;
      const k = ((now - t0) % (T + 1800)) / T, kk = clamp(k), s = kk * L;
      const p = path.getPointAtLength(s), q = path.getPointAtLength(Math.min(L, s + 3));
      const a = Math.atan2(q.y - p.y, q.x - p.x) * 57.3;
      tk.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(0)})`);
      done.setAttribute('stroke-dashoffset', (1 - kk).toFixed(4));
      let n = 0;
      for (const pt of P) { const on = s >= pt.s; if (on) n++; if (on !== pt.on) { pt.on = on; pt.dot.setAttribute('fill', on ? '#2e9d5b' : '#2b2f36'); pt.ok.setAttribute('opacity', on ? 1 : 0); } }
      if (onCount) onCount(n, P.length);
      raf = requestAnimationFrame(frame);
    }
    return { start() { if (!run) { run = true; raf = requestAnimationFrame(frame); } }, stop() { run = false; cancelAnimationFrame(raf); } };
  };
})();
